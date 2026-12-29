import type { Call, Fault } from "./burst.ts";

/** Says what a finished run did, from its real outcomes. */
export function report(fault: Fault, calls: Call[]) {
  const count = (outcome: Call["outcome"]) => calls.filter((c) => c.outcome === outcome).length;
  const longest = (lane: Call["lane"]) => Math.max(0, ...calls.filter((c) => c.lane === lane).map((c) => c.ms));
  const total = calls.filter((c) => c.lane === "guarded").length;
  const failed = count("failed");
  const late = count("late");
  const backup = count("backup");
  const skipped = count("skipped");

  const plain = failed
    ? `Without protection, ${failed} of ${total} requests failed.`
    : late
      ? `Without protection, ${late} of ${total} requests got stuck, for up to ${longest("plain")} ms.`
      : `Without protection, all ${total} requests were answered.`;
  if (!backup && !skipped) return `${plain} With it, all ${total} were answered too.`;

  const fellBack = `${backup} fell back after a ${fault === "slow" ? "timeout" : "failure"}`;
  const cutOff = skipped ? `, and ${skipped} skipped the ${fault === "slow" ? "slow" : "dead"} service because the breaker was open` : "";
  return `${plain} With it, all ${total} were answered${late ? `, each within ${longest("guarded")} ms` : ""}: ${fellBack}${cutOff}.`;
}
