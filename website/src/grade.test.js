import test from "node:test";
import assert from "node:assert/strict";
import { calculateGrade } from "./grade.js";

const none = { stars: 0, prs: 0, commits: 0, issues: 0, reviews: 0, followers: 0 };

test("no activity gets the lowest grade", () => {
  assert.deepEqual(calculateGrade(none), { grade: "C", score: 0 });
});

test("typical activity in every area lands in the middle", () => {
  const typical = { stars: 50, prs: 50, commits: 250, issues: 25, reviews: 2, followers: 10 };
  assert.deepEqual(calculateGrade(typical), { grade: "B+", score: 50 });
});

test("matches a known result", () => {
  const { grade, score } = calculateGrade({ ...none, stars: 12, commits: 260, followers: 28 });
  assert.equal(grade, "C+");
  assert.equal(score.toFixed(1), "21.2");
});

test("very high activity gets the top grade", () => {
  const huge = { stars: 200000, prs: 5000, commits: 5000, issues: 5000, reviews: 5000, followers: 200000 };
  assert.equal(calculateGrade(huge).grade, "S");
});

test("more pull requests never lower the score", () => {
  assert.ok(calculateGrade({ ...none, prs: 10 }).score > calculateGrade(none).score);
});
