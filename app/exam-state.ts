export type ExamAnswers = Record<number, number>;

export function answerStorageKey(
  examId: string,
  level: string,
  section: string,
) {
  return `topik-${examId}:${level}:${section}:answers`;
}

export function timerStorageKey(
  examId: string,
  level: string,
  section: string,
) {
  return `topik-${examId}:${level}:${section}:deadline`;
}

export function remainingSeconds(deadline: number, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function reviewChoiceClass(
  selectedChoice: number | undefined,
  correctChoice: number | undefined,
  choice: number,
) {
  if (!correctChoice) return selectedChoice === choice ? "chosen" : "";
  if (choice === correctChoice) {
    return selectedChoice == null ? "review-unanswered" : "review-correct";
  }
  if (choice === selectedChoice) return "review-wrong";
  return "";
}

export function scoreExam(answers: ExamAnswers, answerKey: readonly number[]) {
  const answered = answerKey.filter((_, index) => answers[index + 1] != null);
  const correct = answerKey.filter(
    (answer, index) => answers[index + 1] === answer,
  ).length;
  return {
    correct,
    wrong: answered.length - correct,
    unanswered: answerKey.length - answered.length,
  };
}

export function examScoreOutOf100(
  level: string,
  answers: ExamAnswers,
  answerKey: readonly number[],
  points: readonly number[],
) {
  if (level === "TOPIK II") return scoreExam(answers, answerKey).correct * 2;
  return answerKey.reduce(
    (total, answer, index) => total + (answers[index + 1] === answer ? (points[index] ?? 0) : 0),
    0,
  );
}
