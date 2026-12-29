// BM25 over the facts in content.ts. No model and no external service.
import { facts, type Fact } from "./content.ts";

export type Hit = Fact & { score: number };

const K1 = 1.4;
const B = 0.6;
const FIELD_WEIGHT = { title: 3, keywords: 2, text: 1 } as const;

const STOP = new Set(
  "a about an and are as at be been by can could did do does for from give had has have he her him his how i in is it its me more my of on or prashant prashants aditya she show tell than that the their them they this to us was were what when where which whom why will with would you your".split(" "),
);

const SYNONYMS = new Map<string, string[]>(Object.entries({
  ml: ["ai", "llm"], ai: ["llm"], genai: ["llm", "rag"], fast: ["faster", "latency"], quick: ["faster", "latency"],
  db: ["postgresql", "mongodb"], database: ["postgresql", "mongodb", "redis"], k8s: ["kubernetes"], js: ["javascript"], ts: ["typescript"],
  phone: ["contact"], call: ["contact"], work: ["job", "company"], role: ["position", "job"], based: ["location"],
  iit: ["bhu"], bhu: ["iit"], cgpa: ["gpa"], hiring: ["hire"], frontend: ["react", "typescript"],
}));

const stem = (w: string) =>
  w.length > 4 ? w.replace(/(ings?|ers?|ed|es|s|e)$/, "") : w;

const words = (s: string) => s.toLowerCase().replace(/(\d),(\d)/g, "$1$2").match(/[a-z0-9][a-z0-9+#%]*/g) ?? [];
const terms = (s: string) => words(s).filter((w) => w.length > 1 && !STOP.has(w));

const docs = facts.map((fact) => {
  const tf = new Map<string, number>();
  let length = 0;
  for (const field of ["title", "keywords", "text"] as const) {
    for (const t of terms(fact[field] ?? "").map(stem)) {
      tf.set(t, (tf.get(t) ?? 0) + FIELD_WEIGHT[field]);
      length += FIELD_WEIGHT[field];
    }
  }
  return { fact, tf, length };
});
const avgLength = docs.reduce((n, d) => n + d.length, 0) / docs.length;
const df = new Map<string, number>();
for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);

export function search(query: string, limit = 3): Hit[] {
  // The words asked for count fully; synonyms count for less.
  const weights = new Map<string, number>();
  for (const w of terms(query)) {
    for (const s of SYNONYMS.get(w) ?? []) if (!weights.has(stem(s))) weights.set(stem(s), 0.5);
    weights.set(stem(w), 1);
  }

  const hits: Hit[] = [];
  for (const { fact, tf, length } of docs) {
    let score = 0;
    for (const [t, weight] of weights) {
      const f = tf.get(t);
      if (!f) continue;
      const n = df.get(t)!;
      const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
      score += weight * idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * length) / avgLength)));
    }
    if (score > 0) hits.push({ ...fact, score });
  }
  hits.sort((a, b) => b.score - a.score);
  const best = hits[0]?.score ?? 0;
  return hits.filter((h) => h.score >= best * 0.4).slice(0, limit);
}
