import { notFound } from "next/navigation";
import { CatalogFooter, CatalogHeader } from "../../../catalog-shell";
import {
  examRouteParams,
  type RouteSearchParams,
} from "../../../exam-route";
import { collectPracticeQuestions, listQuestionTypes } from "../../../statistics/exam-analysis";
import { loadExamQuestionBanks, loadExamTextRecords } from "../../../statistics/statistics-data";
import type { ExamLevel, ExamSection } from "../../../statistics/statistics";
import { PracticeSession } from "../practice-session";

export const metadata = {
  title: "Luyện dạng TOPIK",
  description: "Làm ngẫu nhiên các câu cùng dạng từ tất cả đề thi.",
};

export default async function StudyPracticePlayPage({
  searchParams,
}: {
  searchParams: RouteSearchParams;
}) {
  const params = await searchParams;
  const { level, section } = await examRouteParams(searchParams);
  const rawType = Array.isArray(params.type) ? params.type[0] : params.type;
  const typeIndex = Number(rawType);
  if (!Number.isInteger(typeIndex) || typeIndex < 1) notFound();

  const examSection: ExamSection = section === "듣기" ? "listening" : "reading";
  if (examSection === "listening") notFound();
  const [records, banks] = await Promise.all([
    loadExamTextRecords(),
    loadExamQuestionBanks(),
  ]);
  const type = listQuestionTypes(records, level as ExamLevel, examSection).find(
    (item) => item.index === typeIndex,
  );
  const questions = collectPracticeQuestions(
    banks,
    level as ExamLevel,
    examSection,
    typeIndex,
  );
  if (!type || !questions.length) notFound();

  return (
    <main className="catalog-page">
      <CatalogHeader
        active="study"
        compact
        subtitle="Làm câu theo dạng, lấy từ mọi đề"
        title="Học tập theo đề TOPIK"
      />
      <PracticeSession
        level={level}
        sectionLabel={section === "듣기" ? "Nghe" : "Đọc"}
        typeIndex={type.index}
        title={type.title}
        questions={questions}
      />
      <CatalogFooter
        title="Luyện theo dạng TOPIK"
        description="Đáp án và giải thích hiện ngay sau mỗi câu."
      />
    </main>
  );
}
