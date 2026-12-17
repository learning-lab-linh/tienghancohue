import { getVocabularyLookup } from "@/lib/content/dictionaries";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  ChartColumn,
  Headphones,
  Repeat2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogFooter, CatalogHeader } from "../../catalog-shell";
import { getExamCatalog, hasExamSection } from "@/lib/content/entities-reader";
import { examHasSection } from "@/lib/content/entities-model";
import {
  examRouteParams,
  flowHref,
  statisticsHref,
  studyAnalyzeHref,
  studyHref,
  studyTypesHref,
  type RouteSearchParams,
} from "../../exam-route";
import { analyzeExamSection } from "../../statistics/exam-analysis";
import { loadExamTextRecords } from "../../statistics/statistics-data";
import type { ExamLevel, ExamSection, StatisticItem } from "../../statistics/statistics";

export const metadata = {
  title: "Phân tích đề TOPIK",
  description: "Xem số câu, từ vựng và ngữ pháp trước khi học hoặc làm đề.",
};

const skills = [
  { level: "1", section: "listening", short: "I · Nghe", ko: "듣기", Icon: Headphones },
  { level: "1", section: "reading", short: "I · Đọc", ko: "읽기", Icon: BookOpenText },
  { level: "2", section: "listening", short: "II · Nghe", ko: "듣기", Icon: Headphones },
  { level: "2", section: "reading", short: "II · Đọc", ko: "읽기", Icon: BookOpenText },
] as const;

function ChipList({ items, limit }: { items: StatisticItem[]; limit: number }) {
  return (
    <div className="exam-analysis-chips">
      {items.slice(0, limit).map((item) => (
        <span className="exam-analysis-chip" key={item.term}>
          <b lang="ko">{item.term}</b>
          {item.meaning ? <i>{item.meaning}</i> : null}
        </span>
      ))}
    </div>
  );
}

async function AnalyzeExamPicker() {
  const exams = await getExamCatalog();
  return (
    <main className="catalog-page analysis-page">
      <CatalogHeader
        active="study"
        compact
        subtitle="Chọn đúng đề trước khi xem dữ liệu"
        title="Phân tích đề TOPIK"
      />
      <section className="catalog-content analysis-studio analysis-picker">
        <Link className="exam-analysis-back" href={studyHref()}>
          <ArrowLeft aria-hidden="true" /> Danh sách học tập
        </Link>
        <section className="analysis-intro" aria-labelledby="analysis-picker-title">
          <div>
            <p className="exam-analysis-kicker">
              <Sparkles aria-hidden="true" /> KHO ĐỀ THI
            </p>
            <h2 id="analysis-picker-title">Chọn đề muốn phân tích</h2>
            <p>Xem cấu trúc câu hỏi, từ vựng và ngữ pháp của từng phần thi.</p>
            <ul>
              <li  >
                <b>{exams.length}</b>
                <span>kỳ thi</span>
              </li>
              <li>
                <b>4</b>
                <span>kỹ năng</span>
              </li>
              <li>
                <b>100%</b>
                <span>đề thật</span>
              </li>
            </ul>
          </div>
          <div className="analysis-seal" aria-hidden="true">
            <small>수험표</small>
            <strong>분석</strong>
            <i>BRIEFING</i>
          </div>
        </section>
        <ol className="analysis-exam-list">
          {exams.map((exam, index) => (
            <li className={index === 0 ? "is-latest" : undefined} key={exam.id}>
              <div>
                <span>제{exam.id}회</span>
                <strong>TOPIK {exam.id}</strong>
                <small>{exam.year}</small>
                {index === 0 ? <em>Mới nhất</em> : null}
              </div>
              <nav aria-label={`Chọn phần thi TOPIK ${exam.id}`}>
                {skills.filter(skill => examHasSection(exam, skill.level, skill.section)).map((skill) => (
                  <Link href={studyAnalyzeHref(exam.id, skill.level, skill.section)} key={skill.short}>
                    <skill.Icon aria-hidden="true" />
                    {skill.short}
                  </Link>
                ))}
              </nav>
            </li>
          ))}
        </ol>
      </section>
      <CatalogFooter
        title="Phân tích đề thi TOPIK"
        description="Chọn kỳ thi, trình độ và kỹ năng muốn xem."
      />
    </main>
  );
}

export default async function StudyAnalyzePage({
  searchParams,
}: {
  searchParams: RouteSearchParams;
}) {
  const params = await searchParams;
  const requestedExam = Array.isArray(params.exam) ? params.exam[0] : params.exam;
  if (!requestedExam) return <AnalyzeExamPicker />;

  const { examId, level, section } = await examRouteParams(Promise.resolve(params));
  if (!await hasExamSection(examId, level, section)) notFound();
  const exams = await getExamCatalog();

  const examSection: ExamSection = section === "듣기" ? "listening" : "reading";
  const analysis = analyzeExamSection(
    await loadExamTextRecords(),
    examId,
    level as ExamLevel,
    examSection,
    { vocabularyLookup: await getVocabularyLookup() },
  );
  const year = exams.find((exam) => exam.id === examId)?.year;
  const sectionLabel = section === "듣기" ? "Nghe" : "Đọc";
  const vocabHref = statisticsHref("vocabulary", examId, level, section);
  const grammarHref = statisticsHref("grammar", examId, level, section);
  const typesHref = studyTypesHref(level, examSection);
  const startHref = flowHref("start", examId, level, section);
  const bothPanels = analysis.recurringVocabulary.length > 0 && analysis.grammar.length > 0;
  const levelKey = level === "TOPIK I" ? "1" : "2";

  return (
    <main className="catalog-page analysis-page">
      <CatalogHeader
        active="study"
        compact
        subtitle="Học đúng những gì ra trong đề"
        title="Học tập theo đề TOPIK"
      />
      <section className="catalog-content analysis-studio exam-analysis is-briefing">
        <Link className="exam-analysis-back" href="/study/analyze">
          <ArrowLeft aria-hidden="true" /> Chọn đề muốn phân tích
        </Link>
        <header className="briefing-hero">
          <div>
            <p className="exam-analysis-kicker">
              <ChartColumn aria-hidden="true" /> TOPIK {examId} → {sectionLabel}
            </p>
            <h2>
              <em>제{examId}회</em>
              한국어능력시험
            </h2>
          </div>
          <dl className="briefing-meta">
            <div>
              <dt>Trình độ</dt>
              <dd>{level}</dd>
            </div>
            <div>
              <dt>Phần thi</dt>
              <dd>
                {section} · {sectionLabel}
              </dd>
            </div>
            {year ? (
              <div>
                <dt>Năm</dt>
                <dd>{year}년도</dd>
              </div>
            ) : null}
          </dl>
        </header>
        <nav className="analysis-skill-switch" aria-label="Đổi phần thi cùng đề">
          {skills.filter(skill => examHasSection(exams.find(exam => exam.id === examId)!, skill.level, skill.section)).map((skill) => {
            const current = skill.level === levelKey && skill.section === examSection;
            return (
              <Link
                aria-current={current ? "page" : undefined}
                href={studyAnalyzeHref(examId, skill.level, skill.section)}
                key={skill.short}
              >
                <skill.Icon aria-hidden="true" />
                {skill.short}
              </Link>
            );
          })}
        </nav>
        <nav className="exam-analysis-stats" aria-label="Tóm tắt đề">
          <Link href={startHref}>
            <strong>{analysis.questionCount}</strong>
            <span>câu</span>
            <b>Làm đề →</b>
          </Link>
          <Link href={vocabHref}>
            <strong>{analysis.vocabulary.length}</strong>
            <span>từ vựng quan trọng</span>
            <b>Xem từ →</b>
          </Link>
          <Link href={grammarHref}>
            <strong>{analysis.grammar.length}</strong>
            <span>ngữ pháp</span>
            <b>Xem ngữ pháp →</b>
          </Link>
          <Link href={vocabHref}>
            <strong>{analysis.recurringVocabulary.length}</strong>
            <span>lặp ≥ 3 lần ở đề cũ</span>
            <b>Xem từ →</b>
          </Link>
        </nav>

        {analysis.questionTypes.length > 0 ? (
          <section className="analysis-type-track" aria-labelledby="analysis-type-title">
            <header>
              <h3 id="analysis-type-title">
                Cấu trúc dạng câu
                <span>{analysis.questionTypes.length}</span>
              </h3>
              <Link href={typesHref}>
                Học các dạng <ArrowRight aria-hidden="true" />
              </Link>
            </header>
            <ol>
              {analysis.questionTypes.map((type, index) => (
                <li key={`${type.title}-${type.start}`}>
                  <b>{String(index + 1).padStart(2, "0")}</b>
                  <strong lang="ko">{type.title}</strong>
                  <small>
                    {type.start === type.end ? `Câu ${type.start}` : `Câu ${type.start}–${type.end}`} · {type.count} câu
                  </small>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {analysis.recurringVocabulary.length > 0 || analysis.grammar.length > 0 ? (
          <div className={`briefing-panels${bothPanels ? "" : " is-single"}`}>
            {analysis.recurringVocabulary.length > 0 && (
              <section className="exam-analysis-panel">
                <header>
                  <h3>
                    <Repeat2 aria-hidden="true" />
                    Từ hay gặp ở đề cũ
                    <span>{analysis.recurringVocabulary.length}</span>
                  </h3>
                  <Link href={vocabHref}>Xem tất cả →</Link>
                </header>
                <ChipList items={analysis.recurringVocabulary} limit={12} />
              </section>
            )}
            {analysis.grammar.length > 0 && (
              <section className="exam-analysis-panel">
                <header>
                  <h3>
                    Mẫu ngữ pháp trong đề
                    <span>{analysis.grammar.length}</span>
                  </h3>
                  <Link href={grammarHref}>Xem tất cả →</Link>
                </header>
                <ChipList items={analysis.grammar} limit={8} />
              </section>
            )}
          </div>
        ) : null}

        <Link className="exam-analysis-start" href={startHref}>
          <span>Bắt đầu</span>
          <strong>
            제{examId}회 {section} →
          </strong>
        </Link>
      </section>
      <CatalogFooter
        title="Phân tích đề thi TOPIK"
        description="Học từ vựng và ngữ pháp trước khi làm đề."
      />
    </main>
  );
}
