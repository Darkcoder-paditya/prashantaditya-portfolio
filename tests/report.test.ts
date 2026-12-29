import assert from "node:assert/strict";
import { test } from "node:test";
import type { Call, Outcome } from "../src/lib/burst.ts";
import { report } from "../src/lib/report.ts";

const lane = (name: Call["lane"], ...calls: [Outcome, number][]): Call[] => calls.map(([outcome, ms], n) => ({ lane: name, n, outcome, ms, open: false }));

test("an outage", () => {
  const calls = [...lane("plain", ["ok", 60], ["failed", 40], ["failed", 40]), ...lane("guarded", ["ok", 60], ["backup", 66], ["skipped", 25])];
  assert.equal(
    report("down", calls),
    "Without protection, 2 of 3 requests failed. With it, all 3 were answered: 1 fell back after a failure, and 1 skipped the dead service because the breaker was open.",
  );
});

test("a slow service that never trips the breaker", () => {
  const calls = [...lane("plain", ["ok", 60], ["late", 903]), ...lane("guarded", ["ok", 60], ["backup", 178])];
  assert.equal(
    report("slow", calls),
    "Without protection, 1 of 2 requests got stuck, for up to 903 ms. With it, all 2 were answered, each within 178 ms: 1 fell back after a timeout.",
  );
});

test("nothing wrong", () => {
  const calls = [...lane("plain", ["ok", 60]), ...lane("guarded", ["ok", 60])];
  assert.equal(report("none", calls), "Without protection, all 1 requests were answered. With it, all 1 were answered too.");
});
