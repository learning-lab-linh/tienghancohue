import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasExamSection } from "@/lib/content/entities-reader";
import { getExam } from "@/lib/content/repository";
import { ExamApp } from "../exam-app";
import { examRouteParams, type RouteSearchParams } from "../exam-route";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ResultPage({ searchParams }: { searchParams: RouteSearchParams }) {
  const { examId, level, section } = await examRouteParams(searchParams);
  if (!await hasExamSection(examId, level, section)) notFound();
  return <ExamApp content={await getExam(examId, level, section)} examId={examId} initialScreen="result" initialLevel={level} initialSection={section} />;
}
