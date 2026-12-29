import assert from "node:assert/strict";
import { test } from "node:test";
import { Breaker } from "../src/lib/breaker.ts";

const setup = () => {
  const clock = { t: 0 };
  return { clock, breaker: new Breaker({ limit: 3, cooldown: 400, now: () => clock.t }) };
};
/** Asks to go through, and fails the test if the breaker refuses. */
const enter = (b: Breaker) => {
  const ticket = b.allow();
  assert.notEqual(ticket, null);
  return ticket as number;
};
const fail = (b: Breaker, times: number) => { for (let i = 0; i < times; i++) b.failure(enter(b)); };

test("opens after three failures in a row", () => {
  const { breaker } = setup();
  fail(breaker, 2);
  assert.equal(breaker.open, false);
  fail(breaker, 1);
  assert.equal(breaker.open, true);
  assert.equal(breaker.allow(), null);
});

test("a success in between starts the count again", () => {
  const { breaker } = setup();
  fail(breaker, 2);
  breaker.success(enter(breaker));
  fail(breaker, 2);
  assert.equal(breaker.open, false);
});

test("after the cooldown, lets exactly one trial through", () => {
  const { breaker, clock } = setup();
  fail(breaker, 3);
  clock.t = 399; assert.equal(breaker.allow(), null);
  clock.t = 400; enter(breaker);
  assert.equal(breaker.allow(), null);
});

test("a good trial closes it, a bad one starts a new cooldown", () => {
  const { breaker, clock } = setup();
  fail(breaker, 3);
  clock.t = 400; fail(breaker, 1);
  clock.t = 799; assert.equal(breaker.allow(), null);
  clock.t = 800; breaker.success(enter(breaker));
  assert.equal(breaker.open, false);
  enter(breaker);
});

test("a call that started before it opened can't change it afterwards", () => {
  const { breaker, clock } = setup();
  const early = [enter(breaker), enter(breaker), enter(breaker)];
  fail(breaker, 3);
  clock.t = 300; breaker.failure(early[0]);
  breaker.success(early[1]);
  assert.equal(breaker.open, true, "a late success doesn't close it");
  clock.t = 400; const trial = enter(breaker); // the late failure didn't restart the cooldown
  breaker.failure(early[2]);
  breaker.success(trial);
  assert.equal(breaker.open, false, "a late failure doesn't end the trial");
});
