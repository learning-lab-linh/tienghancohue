"use client";
import { useEffect, useState } from "react";
import { attemptStorageKey, describeScoreProgress, ensureAttemptId, previousMatchingAttempt, type ExamAttempt } from "./exam-progress";

export function ExamProgressPanel({ examId, level, section, score, correct, wrong, unanswered }: Omit<ExamAttempt, "id" | "at">) {
  const [progress, setProgress] = useState<ReturnType<typeof describeScoreProgress>>();
  useEffect(() => {
    const key = "topik-exam-attempts";
    const history = JSON.parse(localStorage.getItem(key) ?? "[]") as ExamAttempt[];
    const record: ExamAttempt = { id: ensureAttemptId(attemptStorageKey(examId, level, section), window.sessionStorage), examId, level, section, score, correct, wrong, unanswered, at: Date.now() };
    setProgress(describeScoreProgress(previousMatchingAttempt(history, record)?.score, score));
    localStorage.setItem(key, JSON.stringify([...history.filter((item) => item.id !== record.id), record]));
  }, [correct, examId, level, score, section, unanswered, wrong]);
  if (!progress) return null;
  return <aside className={`exam-progress is-${progress.trend}`} aria-live="polite"><small>TIẾN BỘ CỦA BẠN</small><p>{progress.message}</p></aside>;
}
