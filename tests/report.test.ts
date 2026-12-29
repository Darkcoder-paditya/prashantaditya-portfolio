import assert from "node:assert/strict";
import { test } from "node:test";
import type { Call, Outcome } from "../src/lib/burst.ts";
import { report } from "../src/lib/report.ts";

const lane = (name: Call["lane"], ...calls: [Outcome, number][]): Call[] => calls.map(([outcome, ms], n) => ({ lane: name, n, outcome, ms, open: false }));

test("an outage", () => {
  const calls = [...lane("plain", ["ok", 60], ["failed", 40], ["failed", 40]), ...lane("guarded", ["ok", 60], ["backup", 66], ["skipped", 25])];
  assert.equal(report(calls), "Without protection, 2 of 3 requests failed. With it, none did: a backup answered until the service recovered.");
});

test("a slow service", () => {
  const calls = [...lane("plain", ["ok", 60], ["late", 903]), ...lane("guarded", ["ok", 60], ["backup", 178])];
  assert.equal(
    report(calls),
    "Without protection, 1 of 2 requests got stuck for up to 903 ms. With it, none waited more than 178 ms: a backup answered until the service recovered.",
  );
});

test("nothing wrong", () => {
  const calls = [...lane("plain", ["ok", 60], ["ok", 60]), ...lane("guarded", ["ok", 60], ["ok", 60])];
  assert.equal(report(calls), "Nothing went wrong, so both rings answered all 2 requests.");
});
