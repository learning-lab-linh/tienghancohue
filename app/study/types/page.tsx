import { ArrowLeft, ArrowRight, BookOpenText, Headphones, Sparkles } from "lucide-react";
import Link from "next/link";
import { CatalogFooter, CatalogHeader } from "../../catalog-shell";
import { mascotAssets } from "../../mascot-assets";
import {
  examRouteParams,
  studyHref,
  studyTypeHref,
  studyTypesHref,
  type RouteSearchParams,
} from "../../exam-route";
import { listQuestionTypes } from "../../statistics/exam-analysis";
import { loadExamTextRecords } from "../../statistics/statistics-data";
import type { ExamLevel, ExamSection } from "../../statistics/statistics";
import { questionTypeGuide } from "./question-type-guide";

export const metadata = {
  title: "Học theo dạng TOPIK",
  description: "Gom câu hỏi, từ vựng và ngữ pháp theo từng dạng trên tất cả các đề.",
};

const skills = [
  { level: "1", section: "listening", short: "I · Nghe", Icon: Headphones },
  { level: "1", section: "reading", short: "I · Đọc", Icon: BookOpenText },
  { level: "2", section: "listening", short: "II · Nghe", Icon: Headphones },
  { level: "2", section: "reading", short: "II · Đọc", Icon: BookOpenText },
] as const;

export default async function StudyTypesPage({
  searchParams,
}: {
  searchParams: RouteSearchParams;
}) {
  const { level, section } = await examRouteParams(searchParams);
  const examSection: ExamSection = section === "듣기" ? "listening" : "reading";
  const types = listQuestionTypes(
    await loadExamTextRecords(),
    level as ExamLevel,
    examSection,
  );
  const sectionLabel = section === "듣기" ? "Nghe" : "Đọc";
  const levelKey = level === "TOPIK I" ? "1" : "2";
  const questionTotal = types.reduce((sum, type) => sum + type.questionCount, 0);

  return (
    <main className="catalog-page analysis-page">
      <CatalogHeader
        active="study"
        compact
        subtitle="Học đúng những gì ra trong đề"
        title="Học tập theo đề TOPIK"
        heroAsset={examSection === "listening" ? mascotAssets.listeningHero : undefined}
      />
      <section className="catalog-content analysis-studio types-studio">
        <Link className="exam-analysis-back" href={studyHref()}>
          <ArrowLeft aria-hidden="true" /> Danh sách học tập
        </Link>
        <section className="analysis-intro" aria-labelledby="types-title">
          <div>
            <p className="exam-analysis-kicker">
              <Sparkles aria-hidden="true" /> DẠNG CÂU
            </p>
            <h2 id="types-title">Học theo dạng</h2>
            <p>
              Mỗi dạng gom câu hỏi, từ vựng và ngữ pháp từ tất cả các đề {level} {sectionLabel.toLowerCase()}.
            </p>
            <ul>
              <li>
                <b>{types.length}</b>
                <span>dạng</span>
              </li>
              <li>
                <b>{questionTotal}</b>
                <span>câu</span>
              </li>
              <li>
                <b>{level}</b>
                <span>{sectionLabel}</span>
              </li>
            </ul>
          </div>
          <div className="analysis-seal" aria-hidden="true">
            <small>유형</small>
            <strong>학습</strong>
            <i>GUIDE</i>
          </div>
        </section>
        <nav className="analysis-skill-switch" aria-label="Đổi trình độ và kỹ năng">
          {skills.map((skill) => {
            const current = skill.level === levelKey && skill.section === examSection;
            return (
              <Link
                aria-current={current ? "page" : undefined}
                href={studyTypesHref(skill.level, skill.section)}
                key={skill.short}
              >
                <skill.Icon aria-hidden="true" />
                {skill.short}
              </Link>
            );
          })}
        </nav>
        {types.length ? (
          <ol className="type-index-list">
            {types.map((type) => {
              const guide = questionTypeGuide(type.title);
              return (
                <li key={type.index}>
                  <Link href={studyTypeHref(level, section, type.index)}>
                    <b>{String(type.index).padStart(2, "0")}</b>
                    <div>
                      <span>Dạng {type.index}</span>
                      <strong>{guide.name}</strong>
                      <em lang="ko">{type.title}</em>
                      <small>
                        {type.questionCount} câu · {type.examCount} đề
                      </small>
                    </div>
                    <i>
                      Xem dạng <ArrowRight aria-hidden="true" />
                    </i>
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="types-empty">Chưa tách được dạng câu cho phần thi này.</p>
        )}
      </section>
      <CatalogFooter
        title="Học theo dạng TOPIK"
        description="Chọn một dạng để học toàn bộ câu hỏi, từ vựng và ngữ pháp của dạng đó."
      />
    </main>
  );
}
