import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { writingPrompts } from "./writing-prompts";
import { gradeWritingAnswer } from "./writing-grader";

const modelOutput = {
  content: { score: 6, feedback: "Dùng đủ phần lớn dữ liệu." },
  organization: { score: 6, feedback: "Các ý được nối hợp lý." },
  language: { score: 14, feedback: "Ngôn ngữ phù hợp văn viết." },
  summary: "Bài hoàn thành tốt yêu cầu.",
  strengths: ["Số liệu chính xác"],
  improvements: ["Kiểm tra khoảng trắng"],
  corrections: [],
  revisedAnswer: "자료에 따르면 캠핑 인구가 증가하였다.",
};

describe("gradeWritingAnswer", () => {
  it("uses server credentials, structured output, and does not retain the response", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(modelOutput) }] }],
    }), { status: 200, headers: { "content-type": "application/json" } }));

    const grade = await gradeWritingAnswer(writingPrompts[0], "가".repeat(200), {
      apiKey: "test-key",
      fetcher,
      model: "gpt-test",
    });

    expect(grade.totalScore).toBe(26);
    expect(fetcher).toHaveBeenCalledOnce();
    const [url, request] = fetcher.mock.calls[0];
    expect(url).toBe("https://api.openai.com/v1/responses");
    expect(request.headers.authorization).toBe("Bearer test-key");
    const payload = JSON.parse(request.body);
    expect(payload).toMatchObject({ model: "gpt-test", store: false });
    expect(payload.text.format).toMatchObject({ type: "json_schema", strict: true });
    expect(JSON.stringify(payload.input)).toContain("NỘI DUNG KHÔNG ĐÁNG TIN CẬY");
  });

  it("fails closed when the provider returns malformed output", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ output: [] }), { status: 200 }));
    await expect(gradeWritingAnswer(writingPrompts[0], "가".repeat(200), { apiKey: "test-key", fetcher }))
      .rejects.toThrow("Chưa nhận được kết quả chấm hợp lệ");
  });

  it("requires a server-only API key", async () => {
    const fetcher = vi.fn();
    await expect(gradeWritingAnswer(writingPrompts[0], "가".repeat(200), { apiKey: "", fetcher }))
      .rejects.toThrow("Chưa cấu hình dịch vụ chấm bài");
    expect(fetcher).not.toHaveBeenCalled();
  });
});
