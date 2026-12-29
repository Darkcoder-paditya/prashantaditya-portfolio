import assert from "node:assert/strict";
import { test } from "node:test";
import { CALLS, runBurst, type Call, type Fault } from "../src/lib/burst.ts";

async function run(fault: Fault) {
  const calls: Call[] = [];
  await runBurst(fault, (c) => calls.push(c));
  const lane = (name: Call["lane"]) => calls.filter((c) => c.lane === name);
  return { plain: lane("plain"), guarded: lane("guarded") };
}
const count = (calls: Call[], ...outcomes: Call["outcome"][]) => calls.filter((c) => outcomes.includes(c.outcome)).length;

// The breaker runs on real timers, so its exact counts can vary. The five faulty requests can't.
test("bursts", { concurrency: true }, async (t) => {
  await Promise.all([
    t.test("down: the plain lane fails, the guarded lane answers everything", async () => {
      const { plain, guarded } = await run("down");
      assert.equal(plain.length, CALLS);
      assert.equal(guarded.length, CALLS);
      assert.equal(count(plain, "failed"), 5);
      assert.equal(count(guarded, "failed", "late"), 0);
      assert.ok(count(guarded, "backup") >= 3);
      assert.ok(count(guarded, "skipped") >= 1, "the breaker opened");
      assert.equal(guarded.at(-1)?.open, false, "and closed again");
    }),
    t.test("slow: the guarded lane never waits for the slow answer", async () => {
      const { plain, guarded } = await run("slow");
      assert.equal(count(plain, "late"), 5);
      assert.equal(count(guarded, "failed", "late"), 0);
      assert.ok(Math.max(...guarded.map((c) => c.ms)) < Math.max(...plain.map((c) => c.ms)) / 2);
    }),
    t.test("none: both lanes are fine", async () => {
      const { plain, guarded } = await run("none");
      assert.equal(count([...plain, ...guarded], "ok"), CALLS * 2);
    }),
    t.test("stops when the visitor leaves", async () => {
      const stop = new AbortController();
      setTimeout(() => stop.abort(), 200);
      const started = performance.now();
      await assert.rejects(runBurst("down", () => {}, stop.signal));
      assert.ok(performance.now() - started < 600);
    }),
  ]);
});
