import { describe, expect, it } from "vitest";
import {
  parseWritingGrade,
  validateWritingGradeRequest,
  type WritingGradeModelOutput,
} from "./writing-grade";

const validOutput: WritingGradeModelOutput = {
  content: { score: 6, feedback: "Bài dùng gần đủ dữ liệu được cung cấp." },
  organization: { score: 5, feedback: "Trình tự nhìn chung rõ ràng." },
  language: { score: 13, feedback: "Từ vựng phù hợp, còn một số lỗi tiểu từ." },
  summary: "Bài đúng hướng và cần sửa vài lỗi ngữ pháp.",
  strengths: ["Dùng số liệu chính xác", "Giữ văn phong viết"],
  improvements: ["Bổ sung nguyên nhân thứ hai", "Kiểm tra tiểu từ"],
  corrections: [
    {
      original: "인구가 증가했다 때문에",
      corrected: "인구가 증가했기 때문에",
      explanation: "Dùng -기 때문에 sau động từ.",
    },
  ],
  revisedAnswer: "자료에 따르면 캠핑 인구가 증가하였다.",
};

describe("validateWritingGradeRequest", () => {
  it("accepts a known prompt and a substantive Korean answer", () => {
    const answer = "자료에 따르면 캠핑 인구가 증가하였다. ".repeat(6);
    expect(validateWritingGradeRequest({ examId: "102", answer }, ["102", "101"]))
      .toEqual({ examId: "102", answer: answer.trim() });
  });

  it("rejects unknown prompts and answers that are too short", () => {
    expect(() => validateWritingGradeRequest({ examId: "999", answer: "가".repeat(80) }, ["102"]))
      .toThrow("Đề viết không hợp lệ");
    expect(() => validateWritingGradeRequest({ examId: "102", answer: "너무 짧다" }, ["102"]))
      .toThrow("ít nhất 50");
  });

  it("rejects oversized payload fields", () => {
    expect(() => validateWritingGradeRequest({ examId: "102", answer: "가".repeat(301) }, ["102"]))
      .toThrow("tối đa 300");
  });
});

describe("parseWritingGrade", () => {
  it("derives the total from the three official rubric scores", () => {
    expect(parseWritingGrade(validOutput)).toMatchObject({
      totalScore: 24,
      content: { score: 6, maxScore: 7 },
      organization: { score: 5, maxScore: 7 },
      language: { score: 13, maxScore: 16 },
    });
  });

  it("rejects out-of-range scores and malformed model output", () => {
    expect(() => parseWritingGrade({
      ...validOutput,
      language: { score: 17, feedback: "Quá thang điểm" },
    })).toThrow("Kết quả chấm không hợp lệ");
    expect(() => parseWritingGrade({ ...validOutput, corrections: "none" })).toThrow("Kết quả chấm không hợp lệ");
  });
});
