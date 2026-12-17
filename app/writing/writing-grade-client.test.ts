import { describe, expect, it, vi } from "vitest";
import { requestWritingGrade } from "./writing-grade-client";

const grade = {
  totalScore: 24,
  content: { score: 6, maxScore: 7, feedback: "Đủ dữ liệu chính." },
  organization: { score: 5, maxScore: 7, feedback: "Trình tự hợp lý." },
  language: { score: 13, maxScore: 16, feedback: "Còn lỗi tiểu từ." },
  summary: "Bài đúng hướng.",
  strengths: ["Dùng đúng số liệu"],
  improvements: ["Sửa tiểu từ"],
  corrections: [],
  revisedAnswer: "자료에 따르면 변화가 나타났다.",
};

describe("requestWritingGrade", () => {
  it("authenticates the request and validates the returned grade", async () => {
    const user = { getIdToken: vi.fn().mockResolvedValue("firebase-token") };
    const fetcher = vi.fn().mockResolvedValue(Response.json({ grade }));

    await expect(requestWritingGrade(user, { examId: "102", answer: "가".repeat(80) }, fetcher))
      .resolves.toEqual(grade);

    const [, request] = fetcher.mock.calls[0];
    expect(request.headers).toMatchObject({ authorization: "Bearer firebase-token" });
    expect(JSON.parse(request.body)).toEqual({ examId: "102", answer: "가".repeat(80) });
  });

  it("surfaces the safe API error message", async () => {
    const user = { getIdToken: vi.fn().mockResolvedValue("firebase-token") };
    const fetcher = vi.fn().mockResolvedValue(Response.json(
      { error: "Bạn đã chấm nhiều bài liên tiếp." },
      { status: 429 },
    ));

    await expect(requestWritingGrade(user, { examId: "102", answer: "가".repeat(80) }, fetcher))
      .rejects.toThrow("Bạn đã chấm nhiều bài liên tiếp.");
  });
});
