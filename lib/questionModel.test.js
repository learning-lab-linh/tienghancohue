import test from "node:test";
import assert from "node:assert/strict";
import { groupQuestions, normalizeQuestion, scoreQuestions } from "./questionModel.js";

test("normalizes legacy image questions without changing source content", () => {
  const question = normalizeQuestion({ id: "7", type: "[1~2] 안내", content: "/old-image.png", options: ["A", "B"] });
  assert.equal(question.id, "7");
  assert.equal(question.content, "/old-image.png");
  assert.deepEqual(question.options, ["A", "B"]);
});

test("groups questions that share a passage", () => {
  const questions = [
    normalizeQuestion({ id: 1, groupKey: "p1", passage: "공통 지문" }),
    normalizeQuestion({ id: 2, groupKey: "p1", passage: "공통 지문" }),
    normalizeQuestion({ id: 3, groupTitle: "Nhóm mới" }),
  ];
  assert.deepEqual(groupQuestions(questions).map((group) => group.questions.length), [2, 1]);
});

test("scores only after a server-provided answer key is available", () => {
  const questions = [normalizeQuestion({ id: 1 }), normalizeQuestion({ id: 2 })];
  assert.deepEqual(scoreQuestions(questions, { 1: "1" }), { correct: 0, wrong: 1, unanswered: 1 });
  assert.deepEqual(scoreQuestions(questions, { 1: "1" }, { 1: "1", 2: "2" }), { correct: 1, wrong: 0, unanswered: 1 });
});
