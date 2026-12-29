import { facts } from "@/lib/content";
import { search } from "@/lib/search";

const MAX_LENGTH = 200;

export function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (!query) return Response.json({ error: "Add a question, for example ?q=RAG" }, { status: 400 });
  if (query.length > MAX_LENGTH) return Response.json({ error: `Keep the question under ${MAX_LENGTH} characters.` }, { status: 400 });

  const hits = search(query).map(({ title, text, section, score }) => ({ title, text, section, score: Number(score.toFixed(2)) }));
  return Response.json({ query, searched: facts.length, hits });
}
