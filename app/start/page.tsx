import { notFound } from "next/navigation";
import { isSupportedExam } from "../exam-registry";
import { ExamApp } from "../exam-app";
import { examRouteParams, type RouteSearchParams } from "../exam-route";

export default async function StartPage({ searchParams }: { searchParams: RouteSearchParams }) {
  const { examId, level, section } = await examRouteParams(searchParams);
  if (!isSupportedExam(examId)) notFound();
  return <ExamApp examId={examId} initialScreen="intro" initialLevel={level} initialSection={section} />;
}
