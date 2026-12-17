export type ExamAttempt = {
  id: string;
  examId: string;
  level: string;
  section: string;
  score: number;
  correct: number;
  wrong: number;
  unanswered: number;
  at: number;
};

export const examLoginNotice =
  "Bạn vui lòng đăng nhập để ghi lại điểm và xem mình có tiến bộ hơn không";

export function attemptStorageKey(examId: string, level: string, section: string) {
  return `topik-${examId}:${level}:${section}:attempt-id`;
}

export function ensureAttemptId(
  key: string,
  storage?: Pick<Storage, "getItem" | "setItem">,
  randomId: () => string = () => crypto.randomUUID(),
) {
  const existing = storage?.getItem(key);
  if (existing) return existing;
  const id = randomId();
  storage?.setItem(key, id);
  return id;
}

export function previousMatchingAttempt(
  attempts: readonly ExamAttempt[],
  current: Pick<ExamAttempt, "id" | "examId" | "level" | "section">,
) {
  return [...attempts]
    .filter(
      (item) =>
        item.id !== current.id &&
        item.examId === current.examId &&
        item.level === current.level &&
        item.section === current.section,
    )
    .sort((left, right) => left.at - right.at)
    .at(-1);
}

export function describeScoreProgress(previousScore: number | undefined, currentScore: number) {
  if (previousScore == null) {
    return {
      trend: "first" as const,
      message: "Đây là lần đầu bạn làm bài này. Lần sau sẽ so sánh để xem bạn có tiến bộ hơn không.",
    };
  }
  const delta = currentScore - previousScore;
  if (delta > 0) {
    return {
      trend: "up" as const,
      message: `Bạn đã tiến bộ hơn lần trước: ${previousScore} → ${currentScore} điểm (+${delta}).`,
    };
  }
  if (delta < 0) {
    return {
      trend: "down" as const,
      message: `Lần này thấp hơn lần trước: ${previousScore} → ${currentScore} điểm (${delta}).`,
    };
  }
  return {
    trend: "same" as const,
    message: `Điểm lần này bằng lần trước: ${currentScore} điểm.`,
  };
}
