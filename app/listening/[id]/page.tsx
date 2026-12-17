import type { Metadata } from "next";
import { getExam } from "@/lib/content/repository";
import { notFound } from "next/navigation";
import { ExamApp } from "../../exam-app";
import { examRouteParams, type RouteSearchParams } from "../../exam-route";
import { hasExamSection } from "@/lib/content/entities-reader";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ListeningExamPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: RouteSearchParams }) {
  const { id } = await params;
  const { level } = await examRouteParams(searchParams);
  if (!await hasExamSection(id, level, "듣기")) notFound();
  return <ExamApp content={await getExam(id, level, "듣기")} examId={id} initialScreen="exam" initialLevel={level} initialSection="듣기" />;
}
