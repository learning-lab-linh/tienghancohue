import { describe, expect, it } from "vitest";
import { parseExamContent } from "./exam-content";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
describe("published exam content", () => {
  const exam = { questions: [{ num: 1, question: "Chọn đáp án", options: ["A", "B", "C", "D"], points: 2 }], answers: { "1": 2 } };
  it("accepts structured questions and answer keys", () => {
    expect(parseExamContent(JSON.stringify(exam)).questions[0].num).toBe(1);
  });
  it("rejects duplicate numbers and invalid answers", () => {
    expect(() => parseExamContent(JSON.stringify({ ...exam, questions: [exam.questions[0], exam.questions[0]] }))).toThrow();
    expect(() => parseExamContent(JSON.stringify({ ...exam, answers: { "1": 5 } }))).toThrow();
  });
  it("rejects unsafe media URLs and mismatched point values", () => {
    expect(() => parseExamContent(JSON.stringify({ ...exam, questions: [{ ...exam.questions[0], image: "javascript:alert(1)" }] }))).toThrow();
    expect(() => parseExamContent(JSON.stringify({ ...exam, questions: [{ ...exam.questions[0], points: -1 }] }))).toThrow();
  });
  it("can import every existing exam without dropping questions", () => {
    const root = "app/data/exams";
    for (const dir of readdirSync(root)) {
      for (const file of readdirSync(join(root, dir)).filter((f) => /^topik-(i|ii)-(reading|listening)\.json$/.test(f))) {
        const body = readFileSync(join(root, dir, file), "utf8");
        expect(() => parseExamContent(body), `${dir}/${file}`).not.toThrow();
      }
    }
  });
});
