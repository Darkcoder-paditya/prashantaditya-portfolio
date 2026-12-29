import assert from "node:assert/strict";
import { test } from "node:test";
import { facts, sections } from "../src/lib/content.ts";
import { search } from "../src/lib/search.ts";

// What a recruiter might type, and what the first answer should be about.
const expected: [string, RegExp][] = [
  ["What did you make faster?", /faster/i],
  ["RAG experience", /RAG platform/],
  ["Where did you study?", /IIT/],
  ["education", /IIT/],
  ["Which college did he go to?", /IIT/],
  ["current job", /Software Engineer, Apr 2026/],
  ["Where do you work?", /Software Engineer/],
  ["How do I contact you?", /Contact/],
  ["email", /Contact/],
  ["where are you based", /Gurugram/],
  ["leetcode rating", /LeetCode/],
  ["awards", /Star of the Quarter/],
  ["Do you know Kubernetes?", /data and cloud/],
  ["side projects", /Sift|AquaGeo/],
  ["agents", /agents/i],
  ["testing", /compliance/i],
  ["Who are you?", /About/],
];

for (const [question, answer] of expected) {
  test(`"${question}"`, () => {
    const hits = search(question);
    assert.match(hits[0]?.title ?? "(nothing)", answer);
  });
}

test("a question the facts don't cover returns nothing", () => {
  assert.deepEqual(search("favourite pizza topping"), []);
  assert.deepEqual(search("???"), []);
  assert.deepEqual(search("b x 7"), []);
  assert.deepEqual(search("constructor __proto__ toString"), []);
});

test("every fact points at a real section", () => {
  const ids = new Set(sections.map((s) => s.id));
  for (const fact of facts) assert.ok(ids.has(fact.section), fact.title);
});
