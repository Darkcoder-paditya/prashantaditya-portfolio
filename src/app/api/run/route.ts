import { FAULTS, runBurst, type Fault } from "@/lib/burst";

export const maxDuration = 10;

/** Streams one burst of requests, one JSON line per finished call. */
export function GET(request: Request) {
  const fault = new URL(request.url).searchParams.get("fault");
  if (!FAULTS.includes(fault as Fault)) {
    return Response.json({ error: `Set fault to one of: ${FAULTS.join(", ")}` }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const stop = new AbortController();
  const signal = AbortSignal.any([request.signal, stop.signal]);
  const body = new ReadableStream({
    async start(controller) {
      try {
        await runBurst(fault as Fault, (call) => controller.enqueue(encoder.encode(`${JSON.stringify(call)}\n`)), signal);
        controller.close();
      } catch (error) {
        if (!signal.aborted) controller.error(error);
      }
    },
    cancel: () => stop.abort(),
  });
  return new Response(body, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform" },
  });
}
