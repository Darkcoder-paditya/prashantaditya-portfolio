import assert from "node:assert/strict";
import { test } from "node:test";
import { Breaker } from "../src/lib/breaker.ts";

const setup = () => {
  const clock = { t: 0 };
  return { clock, breaker: new Breaker({ limit: 3, cooldown: 400, now: () => clock.t }) };
};
const trip = (b: Breaker) => { for (let i = 0; i < 3; i++) { b.allow(); b.failure(); } };

test("opens after three failures in a row", () => {
  const { breaker } = setup();
  breaker.failure(); breaker.failure();
  assert.equal(breaker.allow(), true);
  breaker.failure();
  assert.equal(breaker.open, true);
  assert.equal(breaker.allow(), false);
});

test("a success in between starts the count again", () => {
  const { breaker } = setup();
  breaker.failure(); breaker.failure(); breaker.success(); breaker.failure(); breaker.failure();
  assert.equal(breaker.open, false);
});

test("after the cooldown, lets exactly one trial through", () => {
  const { breaker, clock } = setup();
  trip(breaker);
  clock.t = 399; assert.equal(breaker.allow(), false);
  clock.t = 400; assert.equal(breaker.allow(), true);
  assert.equal(breaker.allow(), false);
});

test("a good trial closes it, a bad one starts a new cooldown", () => {
  const { breaker, clock } = setup();
  trip(breaker);
  clock.t = 400; breaker.allow(); breaker.failure();
  clock.t = 799; assert.equal(breaker.allow(), false);
  clock.t = 800; assert.equal(breaker.allow(), true);
  breaker.success();
  assert.equal(breaker.open, false);
  assert.equal(breaker.allow(), true);
});
