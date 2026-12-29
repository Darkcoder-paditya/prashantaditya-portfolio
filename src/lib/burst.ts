import { setTimeout as sleep } from "node:timers/promises";
import { Breaker } from "./breaker.ts";

export const FAULTS = ["down", "slow", "none"] as const;
export type Fault = (typeof FAULTS)[number];

/** ok: answered normally. failed: an error. late: answered after a long wait. backup: failed, then rescued. skipped: sent straight to the backup. */
export type Outcome = "ok" | "failed" | "late" | "backup" | "skipped";
export type Call = { lane: "plain" | "guarded"; n: number; outcome: Outcome; ms: number; open: boolean };

export const CALLS = 12;
const EVERY = 160; // a new request this often, in ms
const FAULTY = { first: 3, last: 7 }; // the requests the fault hits: fixed, so a busy machine can't move it
const DEADLINE = 150;

/**
 * Sends the same requests down two lanes while a simulated dependency has a fault.
 * One lane calls it directly. The other has a deadline, a backup and a circuit breaker.
 * Everything lives inside this one call, so visitors can't affect each other.
 */
export async function runBurst(fault: Fault, emit: (call: Call) => void, signal?: AbortSignal) {
  const breaker = new Breaker();

  async function dependency(n: number, stop?: AbortSignal) {
    const faulty = fault !== "none" && n >= FAULTY.first && n <= FAULTY.last;
    if (faulty && fault === "down") {
      await sleep(40, undefined, { signal: stop });
      throw new Error("dependency is down");
    }
    await sleep(faulty ? 900 : 60, undefined, { signal: stop });
    return faulty;
  }
  const backup = () => sleep(25, undefined, { signal });

  async function plain(n: number): Promise<Outcome> {
    try {
      return (await dependency(n, signal)) ? "late" : "ok";
    } catch {
      return "failed";
    }
  }

  async function guarded(n: number): Promise<Outcome> {
    const ticket = breaker.allow();
    if (ticket === null) {
      await backup();
      return "skipped";
    }
    const deadline = AbortSignal.timeout(DEADLINE);
    try {
      await dependency(n, signal ? AbortSignal.any([signal, deadline]) : deadline);
      breaker.success(ticket);
      return "ok";
    } catch {
      breaker.failure(ticket);
      await backup();
      return "backup";
    }
  }

  const send = async (lane: Call["lane"], n: number, handle: (n: number) => Promise<Outcome>) => {
    await sleep(n * EVERY, undefined, { signal });
    const from = performance.now();
    const outcome = await handle(n);
    signal?.throwIfAborted();
    emit({ lane, n, outcome, ms: Math.round(performance.now() - from), open: breaker.open });
  };

  await Promise.all(Array.from({ length: CALLS }, (_, n) => [send("plain", n, plain), send("guarded", n, guarded)]).flat());
}
