"use client";
import { useRef, useState, type FormEvent } from "react";

type Hit = { title: string; text: string; section: string; score: number };
type Answer = { query: string; searched: number; hits: Hit[] };

const EXAMPLES = ["What did you make faster?", "RAG experience", "Where did you study?", "Side projects"];

/** Asks /api/ask, on this same server. Opens with an answer the server already rendered. */
export function Console({ initial, email }: { initial: Answer; email: string }) {
  const [text, setText] = useState(initial.query);
  const [answer, setAnswer] = useState(initial);
  const [state, setState] = useState<"ready" | "busy" | "error">("ready");
  const latest = useRef(0);

  async function ask(question: string) {
    const q = question.trim();
    if (!q) return;
    const id = ++latest.current;
    setText(q);
    setState("busy");
    try {
      const res = await fetch(`/api/ask?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error(String(res.status));
      const next: Answer = await res.json();
      if (id !== latest.current) return;
      setAnswer(next);
      setState("ready");
    } catch {
      if (id === latest.current) setState("error");
    }
  }

  const top = answer.hits[0]?.score ?? 1;
  return (
    <div className="panel console">
      <h2>Ask about my work</h2>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); ask(text); }}>
        <label htmlFor="question" className="hidden">Your question</label>
        <input id="question" value={text} onChange={(e) => setText(e.target.value)} maxLength={200} autoComplete="off" enterKeyHint="search" placeholder="Ask about a skill, a project or a job" />
        <button className="button solid">Ask</button>
      </form>
      <div className="chips">
        {EXAMPLES.map((q) => <button type="button" key={q} onClick={() => ask(q)}>{q}</button>)}
      </div>
      <div aria-live="polite" aria-busy={state === "busy"} className="answers">
        {state === "error" ? (
          <p>The server didn&apos;t answer. Try again, or email <a href={`mailto:${email}`}>{email}</a>.</p>
        ) : answer.hits.length === 0 ? (
          <p>Nothing on this site covers “{answer.query}”. Email me at <a href={`mailto:${email}`}>{email}</a> and I&apos;ll answer.</p>
        ) : (
          <ol>
            {answer.hits.map((h) => (
              <li key={h.title}>
                <a href={`#${h.section}`}>{h.title}</a>
                <p>{h.text}</p>
                <i style={{ transform: `scaleX(${h.score / top})` }} aria-hidden="true" />
              </li>
            ))}
          </ol>
        )}
      </div>
      <p className="note">Ranked by BM25 across {answer.searched} facts on this site&apos;s own server. No AI model writes these answers.</p>
    </div>
  );
}
