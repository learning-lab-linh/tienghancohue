import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  add: vi.fn(),
  gradeWritingAnswer: vi.fn(),
  quotaData: vi.fn(),
  quotaSet: vi.fn(),
  requireUser: vi.fn(),
}));

vi.mock("@/lib/require-user", () => ({ requireUser: mocks.requireUser }));
vi.mock("@/app/writing/writing-grader", () => ({
  gradeWritingAnswer: mocks.gradeWritingAnswer,
  writingGradingModel: () => "gpt-test",
}));
vi.mock("@/lib/admin/server", async () => {
  const { AdminError } = await import("@/lib/admin/model");
  return {
    adminDb: () => {
      const globalQuotaRef = { path: "serviceLimits/writingGradesDaily" };
      return {
        collection: (name: string) => name === "serviceLimits"
          ? { doc: () => globalQuotaRef }
          : {
              doc: (uid: string) => ({
                collection: (child: string) => child === "writingGrades"
                  ? { add: mocks.add }
                  : { doc: () => ({ path: `users/${uid}/writingGradeLimits/current` }) },
              }),
            },
        runTransaction: async (callback: (transaction: unknown) => Promise<void>) => callback({
          get: async (ref: { path: string }) => ({ data: () => mocks.quotaData(ref.path) }),
          set: mocks.quotaSet,
        }),
      };
    },
    body: (request: Request) => request.json(),
    json: (value: unknown, status = 200) => Response.json(value, { status }),
    failure: (error: unknown) => error instanceof AdminError
      ? Response.json({ error: error.message }, { status: error.status })
      : Response.json({ error: "Lỗi dịch vụ" }, { status: 503 }),
  };
});

import { POST } from "./route";

const grade = {
  totalScore: 24,
  content: { score: 6, maxScore: 7, feedback: "Tốt" },
  organization: { score: 5, maxScore: 7, feedback: "Khá" },
  language: { score: 13, maxScore: 16, feedback: "Khá" },
  summary: "Bài đúng hướng.",
  strengths: ["Đủ số liệu"],
  improvements: ["Sửa tiểu từ"],
  corrections: [],
  revisedAnswer: "자료에 따르면 변화가 나타났다.",
};

function post(body: unknown) {
  return POST(new Request("https://example.test/api/writing/grades", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer token" },
    body: JSON.stringify(body),
  }));
}

describe("POST /api/writing/grades", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
  });

  it("requires a signed-in learner", async () => {
    const { AdminError } = await import("@/lib/admin/model");
    mocks.requireUser.mockRejectedValue(new AdminError(401, "Vui lòng đăng nhập."));
    expect((await post({ examId: "102", answer: "가".repeat(80) })).status).toBe(401);
    expect(mocks.gradeWritingAnswer).not.toHaveBeenCalled();
  });

  it("validates the answer before spending an AI request", async () => {
    mocks.requireUser.mockResolvedValue({ uid: "short-answer" });
    const response = await post({ examId: "102", answer: "너무 짧다" });
    expect(response.status).toBe(400);
    expect(mocks.gradeWritingAnswer).not.toHaveBeenCalled();
  });

  it("rejects a learner after three grades on the same Seoul day", async () => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-11-02T10:00:00.000Z"));
    mocks.requireUser.mockResolvedValue({ uid: "daily-limit" });
    mocks.quotaData.mockImplementation((path: string) => path.startsWith("users/")
      ? { count: 3, dayKey: "2026-11-02" }
      : undefined);

    const response = await post({ examId: "102", answer: "가".repeat(80) });

    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({
      error: "Bạn đã dùng hết 3 lượt chấm miễn phí hôm nay. Hãy quay lại vào ngày mai.",
    });
    expect(mocks.quotaSet).not.toHaveBeenCalled();
    expect(mocks.gradeWritingAnswer).not.toHaveBeenCalled();
  });

  it("rejects grading after the site-wide daily allowance is exhausted", async () => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-11-02T10:00:00.000Z"));
    mocks.requireUser.mockResolvedValue({ uid: "global-limit" });
    mocks.quotaData.mockImplementation((path: string) => path.startsWith("serviceLimits/")
      ? { count: 100, dayKey: "2026-11-02" }
      : undefined);

    const response = await post({ examId: "102", answer: "가".repeat(80) });

    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({
      error: "Hệ thống đã dùng hết lượt chấm miễn phí hôm nay. Vui lòng quay lại vào ngày mai.",
    });
    expect(mocks.quotaSet).not.toHaveBeenCalled();
    expect(mocks.gradeWritingAnswer).not.toHaveBeenCalled();
  });

  it("grades and stores a user-owned writing attempt", async () => {
    mocks.requireUser.mockResolvedValue({ uid: "learner-success" });
    mocks.gradeWritingAnswer.mockResolvedValue(grade);
    mocks.add.mockResolvedValue({ id: "grade-1" });

    const response = await post({ examId: "102", answer: "가".repeat(80) });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ grade });
    expect(mocks.gradeWritingAnswer).toHaveBeenCalledWith(expect.objectContaining({ examId: "102" }), "가".repeat(80));
    expect(mocks.quotaSet).toHaveBeenCalledTimes(2);
    expect(mocks.quotaSet).toHaveBeenCalledWith(
      expect.objectContaining({ path: "users/learner-success/writingGradeLimits/current" }),
      expect.objectContaining({ count: 1 }),
    );
    expect(mocks.quotaSet).toHaveBeenCalledWith(
      expect.objectContaining({ path: "serviceLimits/writingGradesDaily" }),
      expect.objectContaining({ count: 1 }),
    );
    expect(mocks.add).toHaveBeenCalledWith(expect.objectContaining({
      answer: "가".repeat(80),
      examId: "102",
      grade,
      model: "gpt-test",
    }));
  });
});
