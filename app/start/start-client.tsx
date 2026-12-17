"use client";

import { useSearchParams } from "next/navigation";
import { ExamApp } from "../exam-app";
import { isSupportedExam } from "../exam-registry";

export function StartClient() {
  const params = useSearchParams();
  const examId = params.get("exam") ?? "102";
  const initialLevel = params.get("level") === "1" ? "TOPIK I" : "TOPIK II";
  const initialSection = params.get("section") === "listening" ? "듣기" : "읽기";

  if (!isSupportedExam(examId)) return null;

  return (
    <ExamApp
      examId={examId}
      initialScreen="intro"
      initialLevel={initialLevel}
      initialSection={initialSection}
    />
  );
}
