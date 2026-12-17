import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { examScoreOutOf100 } from "./exam-state";
import {
  describeScoreProgress,
  ensureAttemptId,
  examLoginNotice,
  previousMatchingAttempt,
  type ExamAttempt,
} from "./exam-progress";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

const attempt = (
  overrides: Partial<ExamAttempt> & Pick<ExamAttempt, "id" | "score" | "at">,
): ExamAttempt => ({
  examId: "102",
  level: "TOPIK II",
  section: "읽기",
  correct: 40,
  wrong: 8,
  unanswered: 2,
  ...overrides,
});

describe("exam login and progress", () => {
  it("asks the user to log in so scores can be saved", () => {
    expect(examLoginNotice).toBe(
      "Bạn vui lòng đăng nhập để ghi lại điểm và xem mình có tiến bộ hơn không",
    );
  });

  it("scores TOPIK II as two points per correct answer and TOPIK I from question points", () => {
    expect(examScoreOutOf100("TOPIK II", { 1: 2, 2: 2, 3: 1 }, [2, 3, 1], [2, 2, 2])).toBe(4);
    expect(examScoreOutOf100("TOPIK I", { 1: 2, 2: 2, 3: 1 }, [2, 3, 1], [4, 3, 3])).toBe(7);
  });

  it("reuses one attempt id for the same result page and creates a new id afterwards", () => {
    const storage = new Map<string, string>();
    const memory = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
    };
    const first = ensureAttemptId("attempt", memory, () => "id-1");
    const again = ensureAttemptId("attempt", memory, () => "id-2");
    expect(first).toBe("id-1");
    expect(again).toBe("id-1");
  });

  it("compares the current score with the latest matching attempt", () => {
    const history = [
      attempt({ id: "a", score: 64, at: 1 }),
      attempt({ id: "b", score: 72, at: 2 }),
      attempt({ id: "c", examId: "96", score: 90, at: 3 }),
    ];
    const previous = previousMatchingAttempt(history, {
      id: "now",
      examId: "102",
      level: "TOPIK II",
      section: "읽기",
    });
    expect(previous?.score).toBe(72);
    expect(describeScoreProgress(undefined, 80).trend).toBe("first");
    expect(describeScoreProgress(72, 80)).toEqual({
      trend: "up",
      message: "Bạn đã tiến bộ hơn lần trước: 72 → 80 điểm (+8).",
    });
    expect(describeScoreProgress(80, 76).trend).toBe("down");
    expect(describeScoreProgress(80, 80).trend).toBe("same");
  });

  it("gates the exam start and result screens behind login and progress tracking", () => {
    const examApp = projectFile("app/exam-app.tsx");
    expect(examApp).toContain("examLoginNotice");
    expect(examApp).toContain("<LoginGate");
    expect(examApp).toContain("<ExamProgressPanel");
    expect(projectFile("app/exam-progress-panel.tsx")).toContain("saveExamAttempt");
    expect(projectFile("lib/exam-attempts.ts")).toContain("firebase/firestore");
    expect(projectFile("lib/exam-attempts.ts")).not.toContain("firebase/database");
  });

  it("lets the user leave the result screen to pick another exam", () => {
    const examApp = projectFile("app/exam-app.tsx");
    expect(examApp).toContain('className="catalog-home-button"');
    expect(examApp).toContain("Làm đề khác");
    expect(examApp).toContain('href="/"');
  });
});
