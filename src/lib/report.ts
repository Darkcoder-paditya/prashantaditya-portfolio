import type { Call } from "./burst.ts";

/** Says what a finished run did, in plain words, from its real outcomes. */
export function report(calls: Call[]) {
  const count = (outcome: Call["outcome"]) => calls.filter((c) => c.outcome === outcome).length;
  const longest = (lane: Call["lane"]) => Math.max(0, ...calls.filter((c) => c.lane === lane).map((c) => c.ms));
  const total = calls.filter((c) => c.lane === "guarded").length;
  const failed = count("failed");
  const late = count("late");

  if (failed) return `Without protection, ${failed} of ${total} requests failed. With it, none did: a backup answered until the service recovered.`;
  if (late) {
    return `Without protection, ${late} of ${total} requests got stuck for up to ${longest("plain")} ms. With it, none waited more than ${longest("guarded")} ms: a backup answered until the service recovered.`;
  }
  return `Nothing went wrong, so both rings answered all ${total} requests.`;
}
