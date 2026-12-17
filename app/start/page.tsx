import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isSupportedExam } from "../exam-registry";
import { ExamApp } from "../exam-app";
import { examRouteParams, type RouteSearchParams } from "../exam-route";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function StartPage({ searchParams }: { searchParams: RouteSearchParams }) {
  const { examId, level, section } = await examRouteParams(searchParams);
  if (!isSupportedExam(examId)) notFound();
  return <ExamApp examId={examId} initialScreen="intro" initialLevel={level} initialSection={section} />;
}
