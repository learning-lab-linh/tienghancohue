import { getVocabularyLookup } from "@/lib/content/dictionaries";
import { ArrowLeft, Layers3 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogFooter, CatalogHeader } from "../../../catalog-shell";
import { getExamCatalog } from "@/lib/content/entities-reader";
import {
  examRouteParams,
  studyAnalyzeHref,
  studyTypesHref,
  type RouteSearchParams,
} from "../../../exam-route";
import { analyzeQuestionType } from "../../../statistics/exam-analysis";
import { loadExamTextRecords } from "../../../statistics/statistics-data";
import type { ExamLevel, ExamSection } from "../../../statistics/statistics";
import { questionTypeGuide } from "../question-type-guide";

export const metadata = {
  title: "Học dạng TOPIK",
  description: "Từ vựng, ngữ pháp và câu hỏi của một dạng trên tất cả các đề.",
};


function groupedQuestions(questions: { examId: string; questionNumber: number }[]) {
  const groups: { examId: string; numbers: number[] }[] = [];
  for (const question of questions) {
    const last = groups.at(-1);
    if (last?.examId === question.examId) last.numbers.push(question.questionNumber);
    else groups.push({ examId: question.examId, numbers: [question.questionNumber] });
  }
  return groups;
}

export default async function StudyTypePage({
  params,
  searchParams,
}: {
  params: Promise<{ index: string }>;
  searchParams: RouteSearchParams;
}) {
  const exams = await getExamCatalog();
  const examYear = (id: string) => exams.find(exam => exam.id === id)?.year;
  const typeIndex = Number((await params).index);
  if (!Number.isInteger(typeIndex) || typeIndex < 1) notFound();

  const { level, section } = await examRouteParams(searchParams);
  const examSection: ExamSection = section === "듣기" ? "listening" : "reading";
  const analysis = analyzeQuestionType(
    await loadExamTextRecords(),
    level as ExamLevel,
    examSection,
    typeIndex,
    { vocabularyLookup: await getVocabularyLookup() },
  );
  if (!analysis) notFound();

  const sectionLabel = section === "듣기" ? "Nghe" : "Đọc";
  const guide = questionTypeGuide(analysis.title);

  return (
    <main className="catalog-page analysis-page">
      <CatalogHeader
        active="study"
        compact
        subtitle="Học đúng những gì ra trong đề"
        title="Học tập theo đề TOPIK"
      />
      <section className="catalog-content analysis-studio types-studio exam-analysis is-briefing">
        <Link className="exam-analysis-back" href={studyTypesHref(level, section)}>
          <ArrowLeft aria-hidden="true" /> Danh sách dạng
        </Link>
        <header className="briefing-hero">
          <div>
            <p className="exam-analysis-kicker">
              <Layers3 aria-hidden="true" /> {level} → {sectionLabel}
            </p>
            <h2>
              <em>Dạng {analysis.index}</em>
              {guide.name}
            </h2>
            <p className="exam-analysis-lead" lang="ko">
              {analysis.title}
            </p>
          </div>
          <dl className="briefing-meta">
            <div>
              <dt>Câu hỏi</dt>
              <dd>{analysis.questionCount} câu</dd>
            </div>
            <div>
              <dt>Kỳ thi</dt>
              <dd>{analysis.examCount} đề</dd>
            </div>
          </dl>
        </header>
        <section className="question-type-guide" aria-labelledby="question-type-guide-title">
          <div>
            <span>MỤC TIÊU</span>
            <h3 id="question-type-guide-title">Cách xử lý dạng {analysis.index}</h3>
            <p>{guide.goal}</p>
          </div>
          <aside>
            <strong>Dấu hiệu cần chú ý</strong>
            <p>{guide.clue}</p>
          </aside>
          <ol aria-label="Ba bước giải nhanh">
            {guide.steps.map((step, index) => <li key={step}><b>0{index + 1}</b><span>{step}</span></li>)}
          </ol>
        </section>
        <nav className="exam-analysis-stats" aria-label="Tóm tắt dạng">
          <div>
            <strong>{analysis.questionCount}</strong>
            <span>câu trên mọi đề</span>
          </div>
          <div>
            <strong>{analysis.examCount}</strong>
            <span>đề có dạng này</span>
          </div>
          <div>
            <strong>{analysis.vocabulary.length}</strong>
            <span>từ vựng quan trọng</span>
          </div>
          <div>
            <strong>{analysis.grammar.length}</strong>
            <span>ngữ pháp</span>
          </div>
        </nav>

        {analysis.vocabulary.length > 0 && (
          <section className="exam-analysis-panel">
            <header>
              <h3>Từ vựng bổ trợ</h3>
            </header>
            <div className="exam-analysis-chips">
              {analysis.vocabulary.slice(0, 18).map((item) => (
                <span key={item.term} lang="ko">
                  {item.term}
                </span>
              ))}
            </div>
            <table className="exam-analysis-table">
              <thead>
                <tr>
                  <th>Từ</th>
                  <th>Nghĩa</th>
                  <th>Số lần</th>
                </tr>
              </thead>
              <tbody>
                {analysis.vocabulary.slice(0, 40).map((item) => (
                  <tr key={item.term}>
                    <td lang="ko"><strong>{item.term}</strong></td>
                    <td>{item.meaning ?? "—"}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {analysis.grammar.length > 0 && (
          <section className="exam-analysis-panel">
            <header>
              <h3>Ngữ pháp bổ trợ</h3>
            </header>
            <div className="exam-analysis-chips">
              {analysis.grammar.slice(0, 10).map((item) => (
                <span key={item.term} lang="ko">
                  {item.term}
                </span>
              ))}
            </div>
            <table className="exam-analysis-table">
              <thead>
                <tr>
                  <th>Mẫu</th>
                  <th>Nghĩa</th>
                  <th>Số lần</th>
                </tr>
              </thead>
              <tbody>
                {analysis.grammar.map((item) => (
                  <tr key={item.term}>
                    <td lang="ko"><strong>{item.term}</strong></td>
                    <td>{item.meaning ?? "—"}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <section className="exam-analysis-panel">
          <header>
            <h3>Câu hỏi trên tất cả các đề</h3>
          </header>
          <ul className="type-question-list">
            {groupedQuestions(analysis.questions).map((group) => (
              <li key={group.examId}>
                <Link href={studyAnalyzeHref(group.examId, level, section)}>
                  제{group.examId}회
                  {examYear(group.examId) ? ` (${examYear(group.examId)})` : ""}
                </Link>
                <span>câu {group.numbers.join(", ")}</span>
              </li>
            ))}
          </ul>
        </section>
      </section>
      <CatalogFooter
        title="Học theo dạng TOPIK"
        description="Từ vựng, ngữ pháp và câu hỏi được gom từ tất cả các đề cùng dạng."
      />
    </main>
  );
}
