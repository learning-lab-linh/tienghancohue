import { ArrowLeft, ArrowRight, Headphones, Sparkles } from "lucide-react";
import Link from "next/link";
import { CatalogFooter, CatalogHeader } from "../../catalog-shell";
import { studyHref, studyPracticePlayHref } from "../../exam-route";
import { listQuestionTypes } from "../../statistics/exam-analysis";
import { loadExamTextRecords } from "../../statistics/statistics-data";
import type { ExamLevel, ExamSection } from "../../statistics/statistics";
import { questionTypeGuide } from "../types/question-type-guide";

export const metadata = {
  title: "Luyện theo dạng TOPIK",
  description: "Làm ngẫu nhiên mọi câu của một dạng, lấy từ tất cả các đề. Hiện đáp án và giải thích ngay.",
};

const tracks: { level: ExamLevel; section: ExamSection; korean: string; label: string }[] = [
  { level: "TOPIK I", section: "reading", korean: "읽기", label: "Đọc" },
  { level: "TOPIK II", section: "reading", korean: "읽기", label: "Đọc" },
];

export default async function StudyPracticePage() {
  const records = await loadExamTextRecords();
  const groups = (["TOPIK I", "TOPIK II"] as const).map((level) => ({
    level,
    tracks: tracks
      .filter((track) => track.level === level)
      .map((track) => ({
        ...track,
        types: listQuestionTypes(records, track.level, track.section),
      })),
  }));
  const totals = groups.map((group) => {
    const types = group.tracks[0]?.types ?? [];
    return {
      level: group.level,
      types: types.length,
      questions: types.reduce((sum, type) => sum + type.questionCount, 0),
    };
  });

  return (
    <main className="catalog-page analysis-page">
      <CatalogHeader
        active="study"
        compact
        subtitle="Làm câu theo dạng, lấy từ mọi đề"
        title="Học tập theo đề TOPIK"
      />
      <section className="catalog-content analysis-studio practice-studio">
        <Link className="exam-analysis-back" href={studyHref()}>
          <ArrowLeft aria-hidden="true" /> Danh sách học tập
        </Link>
        <section className="analysis-intro" aria-labelledby="practice-title">
          <div>
            <p className="exam-analysis-kicker">
              <Sparkles aria-hidden="true" /> SÂN LUYỆN
            </p>
            <h2 id="practice-title">Luyện theo dạng</h2>
            <p>
              Chọn một dạng đọc để làm toàn bộ câu hỏi của dạng đó trên tất cả các kỳ thi. Thứ tự được xáo ngẫu nhiên; đáp án và giải thích hiện ngay sau khi chọn.
            </p>
            <ul>
              {totals.map((item) => (
                <li key={item.level}>
                  <b>{item.types}</b>
                  <span>{item.level}</span>
                </li>
              ))}
              <li>
                <b>읽기</b>
                <span>chỉ phần đọc</span>
              </li>
            </ul>
          </div>
          <div className="analysis-seal" aria-hidden="true">
            <small>유형</small>
            <strong>연습</strong>
            <i>DRILL</i>
          </div>
        </section>
        <p className="practice-listen-note">
          <Headphones aria-hidden="true" />
          <span>Phần nghe chưa luyện theo dạng được: hiện chỉ có một file audio cho cả đề, chưa cắt từng câu. Nghe vẫn làm trong đề thi.</span>
        </p>
        <nav className="practice-level-switch" aria-label="Chọn trình độ">
          <a href="#topik-i">TOPIK I · Đọc</a>
          <a href="#topik-ii">TOPIK II · Đọc</a>
        </nav>
        {groups.map((group) => {
          const track = group.tracks[0];
          if (!track) return null;
          const summary = totals.find((item) => item.level === group.level);
          return (
            <section className="practice-level" id={group.level === "TOPIK I" ? "topik-i" : "topik-ii"} key={group.level}>
              <header>
                <p>{group.level} · {track.korean}</p>
                <h3>{group.level} {track.label}</h3>
                <span>{summary?.types ?? 0} dạng · {summary?.questions ?? 0} câu từ mọi đề</span>
              </header>
              {track.types.length ? (
                <ol className="practice-type-list">
                  {track.types.map((type) => {
                    const guide = questionTypeGuide(type.title);
                    return (
                      <li key={type.index}>
                        <b>{String(type.index).padStart(2, "0")}</b>
                        <div>
                          <span>Dạng {type.index}</span>
                          <strong>{guide.name}</strong>
                          <em lang="ko">{type.title}</em>
                          <small>
                            {type.questionCount} câu · {type.examCount} đề
                          </small>
                        </div>
                        <Link
                          className="practice-type-start"
                          href={studyPracticePlayHref(track.level, track.korean, type.index)}
                        >
                          Luyện <ArrowRight aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p>Chưa tách được dạng cho phần thi này.</p>
              )}
            </section>
          );
        })}
      </section>
      <CatalogFooter
        title="Luyện theo dạng TOPIK"
        description="Luyện dạng đọc từ mọi đề. Nghe làm trong đề thi vì audio chưa tách từng câu."
      />
    </main>
  );
}
