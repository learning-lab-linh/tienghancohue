"use client";
/* eslint-disable @next/next/no-img-element */

import type { ExamContent } from "@/lib/content/repository";
import { ListeningGuide } from "./listening-guide";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import confetti from "canvas-confetti";
import { CatalogExamGrid, CatalogFooter, CatalogHeader } from "./catalog-shell";
import { LoginGate } from "@/components/login-gate";
import { ExamProgressPanel } from "./exam-progress-panel";
import { TopikLevelForecastPanel } from "./topik-level-forecast-panel";
import { attemptStorageKey, examLoginNotice } from "./exam-progress";
import { buildReadingGuidance } from "./exam-explanations";
import { flowHref } from "./exam-route";
import type { ExamCatalogEntry } from "@/lib/content/entities-model";
import { playbackMediaPath } from "@/lib/media";
import { signedUrl, useSignedMedia } from "@/lib/signed-media";
import { bindMediaRecovery, playHtmlMedia, prefersManualMediaStart } from "@/lib/media-playback";
import {
  answerStorageKey,
  examScoreOutOf100,
  remainingSeconds,
  reviewChoiceClass,
  scoreExam,
  timerStorageKey,
} from "./exam-state";

function examQuestionCount(level: string, section: string) {
  if (level === "TOPIK I") return section === "듣기" ? 30 : 40;
  return 50;
}

function examDurationSeconds(level: string, section: string) {
  if (level === "TOPIK I") return section === "듣기" ? 40 * 60 : 60 * 60;
  return section === "읽기" ? 70 * 60 : 60 * 60;
}

function listeningAudioPath(examId: string, level: string) {
  return level === "TOPIK I"
    ? `/exams/${examId}/topik-i/listening/topik-i-${examId}-listening.mp3`
    : `/exams/${examId}/listening/topik-${examId}-listening.mp3`;
}

function optionLayoutClass(options: string[]) {
  const totalLength = options.reduce((total, option) => total + option.length, 0);
  if (options.every((option) => option.length <= 8) && totalLength <= 24)
    return "compact";
  if (options.every((option) => option.length <= 22) && totalLength <= 64)
    return "balanced";
  return "";
}

const choiceSymbols = ["①", "②", "③", "④"];

function Catalog({
  exams,
  onStart,
}: {
  exams: ExamCatalogEntry[];
  onStart: (examId: string, level: string, section: string) => void;
}) {
  return (
    <main className="catalog-page analysis-page mascot-home">
      <CatalogHeader
        active="exams"
        title="Luyện thi TOPIK I · II — đề thi thật 기출문제"
        subtitle="Nghe, đọc miễn phí với giải thích tiếng Việt"
      />
      <section className="catalog-content analysis-studio">
        {/* <section className="mascot-home-welcome" aria-labelledby="home-welcome-title">
          <div className="mascot-home-welcome-copy">
            <span className="mascot-home-eyebrow">LUYỆN ĐÚNG · HỌC CHẮC · ĐẬU TOPIK</span>
            <h2 id="home-welcome-title">Hôm nay bạn muốn bắt đầu từ đâu?</h2>
            <p>Làm đề thật để kiểm tra năng lực, hoặc học từng kỹ năng cùng linh vật TOPIK.</p>
          </div>
          <nav className="mascot-home-shortcuts" aria-label="Bắt đầu học TOPIK">
            <a className="mascot-home-shortcut is-primary" href="#exam-library">
              <Headphones aria-hidden="true" />
              <span><b>Luyện đề ngay</b><small>Mô phỏng đề thi thật</small></span>
              <ArrowRight aria-hidden="true" />
            </a>
            <Link className="mascot-home-shortcut" href="/study">
              <BookOpenText aria-hidden="true" />
              <span><b>Học theo dạng</b><small>Rèn từng nhóm câu hỏi</small></span>
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link className="mascot-home-shortcut" href="/statistics?kind=vocabulary">
              <ChartNoAxesCombined aria-hidden="true" />
              <span><b>Kho kiến thức</b><small>Từ vựng và ngữ pháp</small></span>
              <ArrowRight aria-hidden="true" />
            </Link>
          </nav>
        </section> */}
        <header className="analysis-intro" aria-labelledby="exam-library-title" data-tour="exams" id="exam-library">
          <div>
            <p className="exam-analysis-kicker">
              <Sparkles aria-hidden="true" /> LUYỆN THI TOPIK · 기출문제
            </p>
            <h2 id="exam-library-title">Chọn đề thi TOPIK I · II để bắt đầu</h2>
            <p>Luyện đề thi năng lực tiếng Hàn thật (nghe 듣기, đọc 읽기) với giải thích tiếng Việt.</p>
            <ul>
              <li>
                <b>{exams.length}</b>
                <span>kỳ thi</span>
              </li>
              <li>
                <b>4</b>
                <span>kỹ năng</span>
              </li>
              <li>
                <b>{exams.length ? Math.min(...exams.map((exam) => exam.year)) : "—"}–{exams.length ? Math.max(...exams.map((exam) => exam.year)) : "—"}</b>
                <span>đề thật</span>
              </li>
            </ul>
          </div>
          <div className="analysis-seal" aria-hidden="true">
            <small>기출</small>
            <strong>문제</strong>
            <i>ARCHIVE</i>
          </div>
        </header>
        <CatalogExamGrid exams={exams} actionLabel="문제 풀기" onSelect={onStart} />
      </section>
      <CatalogFooter />
    </main>
  );
}

function IntroScreen({
  examId,
  level,
  section,
  onBegin,
}: {
  examId: string;
  level: string;
  section: string;
  onBegin: () => void;
}) {
  return (
    <main className="exam-intro">
      <div className="intro-orbit intro-orbit-left" aria-hidden="true" />
      <div className="intro-orbit intro-orbit-right" aria-hidden="true" />
      <header className="intro-top">
        <img
          className="intro-logo-image"
          src="/brand/tienghancohue-logo.jpg"
          alt="Tiếng Hàn Thu Huế"
          width="64"
          height="64"
        />
      </header>
      <section className="intro-center">
        <div className="intro-title">
          <strong>제{examId}회</strong>
          <h1>한국어능력시험</h1>
        </div>
        <p>The {examId}th Test of Proficiency in Korean</p>
        <div className="intro-meta">
          <b>{level}</b>
          <i />
          <b>B</b>
          <i />
          <b>{section}</b>
        </div>
        <div className="intro-time">
          ⌛ 제한 시간 <strong>{examDurationSeconds(level, section) / 60}</strong>분
        </div>
        <button autoFocus onClick={onBegin}>
          시험 시작하기 <span>→</span>
        </button>
      </section>
      <footer className="intro-footer">
        <img
          className="intro-footer-logo"
          src="/exams/102/shared/logo_pop_footer.png"
          alt="교육부 국립국제교육원"
          width="111"
          height="30"
        />
      </footer>
    </main>
  );
}

export type ExamScreen = "catalog" | "intro" | "exam" | "result" | "review";

function examRoute(examId: string, level: string, section: string) {
  const route = section === "읽기" ? "reading" : "listening";
  const levelParam = level === "TOPIK I" ? "1" : "2";
  return `/${route}/${examId}?level=${levelParam}`;
}

function requireExamLogin(children: ReactNode) {
  return (
    <div className="exam-login-shell">
      <LoginGate notice={examLoginNotice} detail="Đăng nhập bằng Google hoặc email để lưu điểm mỗi lần làm bài.">
        {children}
      </LoginGate>
    </div>
  );
}


export function ExamApp({
  initialScreen = "catalog",
  initialLevel = "TOPIK II",
  initialSection = "읽기",
  examId = "102",
  content,
  examCatalog = [],
}: {
  initialScreen?: ExamScreen;
  initialLevel?: string;
  initialSection?: string;
  examId?: string;
  content?: ExamContent;
  examCatalog?: ExamCatalogEntry[];
}) {
  const [started] = useState(initialScreen !== "catalog");
  const [intro] = useState(initialScreen === "intro");
  const [level, setLevel] = useState(initialLevel);
  const [section, setSection] = useState(initialSection);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [answersLoaded, setAnswersLoaded] = useState(
    initialScreen === "catalog" || initialScreen === "intro",
  );
  const [seconds, setSeconds] = useState(() =>
    initialScreen === "exam"
      ? examDurationSeconds(initialLevel, initialSection)
      : 3993,
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [submitted] = useState(
    initialScreen === "result" || initialScreen === "review",
  );
  const [reviewing] = useState(initialScreen === "review");
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [audioGuideOpen, setAudioGuideOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const confettiPlayedRef = useRef(false);
  const listeningPath = section === "듣기" ? content?.audio ? playbackMediaPath(content.audio) : listeningAudioPath(examId, level) : undefined;
  const { urls: listeningUrls, error: listeningMediaError } = useSignedMedia([listeningPath]);
  const listeningSrc = signedUrl(listeningUrls, listeningPath);

  useEffect(() => {
    if (initialScreen !== "result" || !answersLoaded || confettiPlayedRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    confettiPlayedRef.current = true;

    const colors = ["#FF5B6B", "#12345b", "#aad0e7", "#f2c94c"];
    confetti({
      particleCount: 90,
      spread: 72,
      startVelocity: 42,
      origin: { x: 0.25, y: 0.65 },
      colors,
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: 90,
      spread: 72,
      startVelocity: 42,
      origin: { x: 0.75, y: 0.65 },
      colors,
      disableForReducedMotion: true,
    });
  }, [answersLoaded, initialScreen]);

  useEffect(() => {
    if (initialScreen === "catalog" || initialScreen === "intro") return;
    const savedAnswers = window.sessionStorage.getItem(
      answerStorageKey(examId, initialLevel, initialSection),
    );
    if (savedAnswers) {
      try {
        setAnswers(JSON.parse(savedAnswers) as Record<number, number>);
      } catch {
        window.sessionStorage.removeItem(
          answerStorageKey(examId, initialLevel, initialSection),
        );
      }
    }
    setAnswersLoaded(true);
  }, [examId, initialLevel, initialScreen, initialSection]);

  useEffect(() => {
    if (initialScreen !== "exam" || !answersLoaded) return;
    window.sessionStorage.setItem(
      answerStorageKey(examId, level, section),
      JSON.stringify(answers),
    );
  }, [answers, answersLoaded, examId, initialScreen, level, section]);

  useEffect(() => {
    if (section !== "듣기") {
      audioRef.current = null;
      return;
    }
    if (!listeningSrc) {
      setAudioError(listeningMediaError || "Chưa có tệp âm thanh local cho đề này.");
      audioRef.current = null;
      return;
    }
    const audio = new Audio(listeningSrc);
    audio.preload = "metadata";
    setAudioError("");
    let active = true;
    const showAudioError = (error?: unknown) => {
      if (!active) return;
      setAudioPlaying(false);
      setAudioError(error instanceof DOMException && error.name === "NotAllowedError"
        ? "Trình duyệt chưa cho phép phát tự động. Hãy nhấn Phát / thử lại âm thanh."
        : "Chưa phát được bài nghe. Hãy kiểm tra mạng rồi nhấn Phát / thử lại âm thanh.");
      if (initialScreen === "exam") setAudioGuideOpen(true);
    };
    audio.onplay = () => { setAudioPlaying(true); setAudioError(""); };
    audio.onerror = () => showAudioError();
    audio.onpause = () => setAudioPlaying(false);
    audio.onended = () => setAudioPlaying(false);
    audioRef.current = audio;
    const unbindRecovery = bindMediaRecovery(audio, () => {
      if (!active || audioRef.current !== audio) return;
      setAudioPlaying(false);
    });
    if (initialScreen === "exam" && section === "듣기") {
      if (prefersManualMediaStart()) setAudioGuideOpen(true);
      else void playHtmlMedia(audio).catch(showAudioError);
    }
    return () => {
      active = false;
      unbindRecovery();
      audio.onplay = audio.onpause = audio.onended = audio.onerror = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
  }, [examId, initialScreen, level, listeningMediaError, listeningSrc, section]);

  useEffect(() => {
    if (initialScreen !== "exam") return;
    const key = timerStorageKey(examId, level, section);
    const storedDeadline = Number(window.sessionStorage.getItem(key));
    const deadline =
      Number.isFinite(storedDeadline) && storedDeadline > 0
        ? storedDeadline
        : Date.now() + examDurationSeconds(level, section) * 1000;
    window.sessionStorage.setItem(key, String(deadline));
    setSeconds(remainingSeconds(deadline));
  }, [examId, initialScreen, level, section]);

  useEffect(() => {
    if (!started || intro || submitted) return;
    const timer = window.setInterval(
      () => setSeconds((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [started, intro, submitted]);

  useEffect(() => {
    if (submitted) audioRef.current?.pause();
  }, [submitted]);

  useEffect(() => {
    if (initialScreen !== "exam" || !answersLoaded || seconds !== 0) return;
    window.sessionStorage.setItem(
      answerStorageKey(examId, level, section),
      JSON.stringify(answers),
    );
    window.sessionStorage.removeItem(timerStorageKey(examId, level, section));
    window.location.replace(flowHref("result", examId, level, section));
  }, [answers, answersLoaded, examId, initialScreen, level, section, seconds]);

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const genericData = content;
  const sectionAnswerKey = genericData
    ? Object.values(genericData.answers)
    : [];
  const sectionPoints = genericData
    ? genericData.questions.map((question) => question.points)
    : [];
  const scoreSummary = scoreExam(answers, sectionAnswerKey);
  const correctAnswers = scoreSummary.correct;
  const score = examScoreOutOf100(level, answers, sectionAnswerKey, sectionPoints);
  const questionCount = genericData?.questions.length ?? examQuestionCount(level, section);
  const questionNumberOffset = level === "TOPIK I" && section === "읽기" ? 30 : 0;


  function closeAudioGuide() {
    setAudioGuideOpen(false);
  }

  function playListeningAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    void playHtmlMedia(audio).then(() => {
      if (audioRef.current === audio) setAudioError("");
    }).catch((error: unknown) => {
      if (audioRef.current !== audio) return;
      setAudioError(error instanceof DOMException && error.name === "NotAllowedError"
        ? "Trình duyệt chưa cho phép phát. Hãy nhấn thử lại âm thanh."
        : "Chưa phát được bài nghe. Hãy kiểm tra mạng rồi nhấn thử lại.");
      setAudioGuideOpen(true);
    });
  }

  function toggleListeningAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      playListeningAudio();
    }
    else audio.pause();
  }

  function submitExam() {
    window.sessionStorage.setItem(
      answerStorageKey(examId, level, section),
      JSON.stringify(answers),
    );
    window.sessionStorage.removeItem(timerStorageKey(examId, level, section));
    window.location.assign(flowHref("result", examId, level, section));
  }

  if (!started)
    return (
      <Catalog exams={examCatalog}
        onStart={(nextExamId, nextLevel, nextSection) => {
          window.sessionStorage.removeItem(
            answerStorageKey(nextExamId, nextLevel, nextSection),
          );
          window.sessionStorage.removeItem(attemptStorageKey(nextExamId, nextLevel, nextSection));
          setLevel(nextLevel);
          setSection(nextSection);
          window.sessionStorage.removeItem(timerStorageKey(nextExamId, nextLevel, nextSection));
          window.location.assign(flowHref("start", nextExamId, nextLevel, nextSection));
        }}
      />
    );
  if (intro)
    return requireExamLogin(
      <IntroScreen
        examId={examId}
        level={level}
        section={section}
        onBegin={() => {
          window.sessionStorage.removeItem(attemptStorageKey(examId, level, section));
          window.location.assign(examRoute(examId, level, section));
        }}
      />,
    );
  if (!answersLoaded)
    return (
      <main className="exam-loading mascot-loading" role="status">
        <img
          src="/brand/tienghancohue-logo.jpg"
          alt="Tiếng Hàn Thu Huế"
          width="96"
          height="96"
        />
        <span>Đang tải bài thi…</span>
      </main>
    );
  if (submitted && reviewing)
    return (
      <AnswerReview
        level={level}
        section={section}
        answers={answers}
        answerKey={sectionAnswerKey}
        genericQuestions={genericData?.questions}
        onBack={() => window.location.assign(flowHref("result", examId, level, section))}
      />
    );
  if (submitted)
    return (
      <main className="result-page">
        <section className="result-card">
          <header className="result-card-header">
            <img
              className="result-logo"
              src="/brand/tienghancohue-logo.jpg"
              alt="Tiếng Hàn Thu Huế"
              width="96"
              height="88"
            />
            <span>Nộp bài thành công</span>
          </header>
          <div className="result-celebration">
            <div className="result-heading">
              <p>Đề {examId} · {level} · {section}</p>
              <h1>Hoàn thành bài thi!</h1>
              <span>Kết quả luyện tập của bạn</span>
            </div>
          </div>
          <div
            className="result-score-ring"
            style={
              {
                "--score": `${score}%`,
              } as CSSProperties
            }
          >
            <div>
              <strong>
                {score}
              </strong>
              <span>/ 100 điểm</span>
            </div>
          </div>
          <div className="result-breakdown">
            <div>
              <span>Đúng</span>
              <b>{correctAnswers}</b>
            </div>
            <div>
              <span>Sai</span>
              <b>{Object.keys(answers).length - correctAnswers}</b>
            </div>
            <div>
              <span>Chưa trả lời</span>
              <b>{questionCount - Object.keys(answers).length}</b>
            </div>
          </div>
          <ExamProgressPanel
            examId={examId}
            level={level}
            section={section}
            score={score}
            correct={correctAnswers}
            wrong={scoreSummary.wrong}
            unanswered={scoreSummary.unanswered}
          />
          {level === "TOPIK II" && (
            <TopikLevelForecastPanel score={score} section={section} />
          )}
          <section className="mt-5 rounded-2xl border border-[#dce7f5] bg-gradient-to-br from-[#f5f9ff] to-[#fff5f7] p-5 text-left" aria-labelledby="result-roadmap-title">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-[10px] font-black tracking-[.14em] text-[#d9284b]">LỘ TRÌNH TIẾP THEO</span>
                <h2 id="result-roadmap-title" className="mt-1 text-xl font-black text-[#153d70]">Tiếp tục tiến bộ từng bước</h2>
              </div>
              <Link className="inline-flex items-center justify-center rounded-full bg-[#153d70] px-4 py-2 text-sm font-bold text-white no-underline" href="/study">Xem lộ trình học →</Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-white/80 p-3"><b className="text-[#d9284b]">01</b><p className="mt-1 text-sm font-bold text-[#153d70]">Xem lại lỗi sai</p></div>
              <div className="rounded-xl bg-white/80 p-3"><b className="text-[#d9284b]">02</b><p className="mt-1 text-sm font-bold text-[#153d70]">Luyện đúng dạng</p></div>
              <div className="rounded-xl bg-white/80 p-3"><b className="text-[#d9284b]">03</b><p className="mt-1 text-sm font-bold text-[#153d70]">Làm đề tiếp theo</p></div>
            </div>
          </section>
          <div className="result-actions">
            <button
              className="review-button"
              onClick={() =>
                window.location.assign(flowHref("review", examId, level, section))
              }
            >
              Xem đáp án và giải thích <span>→</span>
            </button>
            <button
              className="catalog-return-button"
              onClick={() => window.location.assign(examRoute(examId, level, section))}
            >
              Quay lại bài thi
            </button>
            <Link className="catalog-home-button" href="/">
              Làm đề khác <span>→</span>
            </Link>
          </div>
        </section>
      </main>
    );

  return requireExamLogin(
    <main className="paper-page">
      {section === "듣기" && <ListeningGuide open={audioGuideOpen} playing={audioPlaying} error={audioError} onPlay={playListeningAudio} onClose={closeAudioGuide} />}
      <header className="paper-header">
        <h1>
          {level} {section} ({questionNumberOffset + 1}번 ~ {questionNumberOffset + questionCount}번)
        </h1>
        <div className="paper-timer">
          <b>
            남은 시간 : {h}시간 {m}분 {s}초
          </b>
          <span>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              최상단으로 ▲
            </button>
            <button
              onClick={() =>
                window.scrollTo({
                  top: document.body.scrollHeight,
                  behavior: "smooth",
                })
              }
            >
              최하단으로 ▼
            </button>
          </span>
          {section === "듣기" && (
            <>
              <button
                className="paper-audio"
                type="button"
                onClick={toggleListeningAudio}
              >
                듣기 방송 · {audioPlaying ? "■ 일시정지" : "▶ 재생"}
              </button>
              {!audioPlaying && (
                <button className="paper-audio" type="button" onClick={() => setAudioGuideOpen(true)}>
                  Không nghe thấy âm thanh?
                </button>
              )}
              {audioError && (
                <span className="audio-notice" role="status">
                  {audioError}
                </span>
              )}
            </>
          )}
        </div>
      </header>
      <section className="exam-paper">
        {genericData && (
          <GenericExamPaper
            questions={genericData.questions}
            displayOffset={questionNumberOffset}
            answers={answers}
            onAnswer={(no, choice) => setAnswers((current) => ({ ...current, [no]: choice }))}
          />
        )}
      </section>
      <footer className="paper-footer">
        <p>
          <b>{Object.keys(answers).length}</b> / {questionCount}문항 응답
        </p>
        <button onClick={() => setSheetOpen(true)}>답안지 열기</button>
        <button onClick={submitExam}>답안 제출</button>
      </footer>
      <aside
        className={`answer-sheet ${sheetOpen ? "open" : ""}`}
        aria-label="답안지"
      >
        <header>
          <div>
            <b>답안지</b>
            <span>{Object.keys(answers).length} / {questionCount} 응답</span>
          </div>
          <button aria-label="답안지 닫기" onClick={() => setSheetOpen(false)}>
            ×
          </button>
        </header>
        <div className="answer-list">
          {Array.from({ length: questionCount }, (_, index) => {
            const no = index + 1;
            return (
              <fieldset key={no}>
                <legend>{no + questionNumberOffset}</legend>
                {[1, 2, 3, 4].map((choice) => (
                  <label
                    className={answers[no] === choice ? "checked" : ""}
                    key={choice}
                  >
                    <input
                      type="radio"
                      name={`answer-${no}`}
                      checked={answers[no] === choice}
                      onChange={() =>
                        setAnswers((current) => ({ ...current, [no]: choice }))
                      }
                    />
                    {choice}
                  </label>
                ))}
              </fieldset>
            );
          })}
        </div>
        <button className="submit-sheet" onClick={submitExam}>
          답안 제출
        </button>
      </aside>
      {sheetOpen && (
        <button
          className="sheet-backdrop"
          aria-label="답안지 닫기"
          onClick={() => setSheetOpen(false)}
        />
      )}
    </main>
  );
}

function AnswerReview({
  level,
  section,
  answers,
  answerKey,
  genericQuestions,
  onBack,
}: {
  level: string;
  section: string;
  answers: Record<number, number>;
  answerKey: readonly number[];
  genericQuestions?: readonly GenericQuestion[];
  onBack: () => void;
}) {
  const correctCount = answerKey.filter(
    (answer, index) => answers[index + 1] === answer,
  ).length;
  const displayOffset = level === "TOPIK I" && section === "읽기" ? 30 : 0;

  return (
    <main className="paper-page answer-review-paper">
      <header className="paper-header review-paper-header">
        <h1>
          {level} {section} 정답 확인 ({displayOffset + 1}번 ~ {displayOffset + answerKey.length}번)
        </h1>
        <div className="review-exit-actions">
          <button type="button" onClick={onBack}>결과로 돌아가기</button>
          <Link href="/">Làm đề khác</Link>
        </div>
      </header>
      <section className="exam-paper">
        {genericQuestions && (
          <GenericExamPaper
            questions={genericQuestions}
            displayOffset={displayOffset}
            answers={answers}
            onAnswer={() => undefined}
            reviewAnswerKey={answerKey}
          />
        )}
      </section>
      <footer className="paper-footer review-footer">
        <span>정답 {correctCount}/{answerKey.length}문항</span>
        <div className="review-exit-actions">
          <button type="button" onClick={onBack}>결과로 돌아가기</button>
          <Link href="/">Làm đề khác</Link>
        </div>
      </footer>
    </main>
  );
}

type GenericQuestion = {
  num: number;
  question?: string;
  type?: string;
  context?: string | string[] | null;
  transcript?: string;
  image?: string;
  insert_sentence?: string;
  options?: string[];
  sequences?: string[];
  groupHeader?: string;
  points: number;
  group?: { title?: string };
};

function cleanExamText(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replace(/<[^>]+>/g, "");
}

function offsetQuestionRange(value: string, offset: number) {
  if (!offset) return value;
  return value.replace(/\[(\d+)~(\d+)\]/g, (_, start, end) =>
    `[${Number(start) + offset}~${Number(end) + offset}]`,
  );
}

function FormattedExamText({ value }: { value: string }) {
  const parts = value.split(/(<span class=['"]underline['"]>.*?<\/span>|\(\s*(?:\.{3,})?\s*\))/g);
  return parts.map((part, index) => {
    if (/^\(\s*(?:\.{3,})?\s*\)$/.test(part)) {
      return <span className="exam-blank" aria-label="빈칸" key={index}>(<i />)</span>;
    }
    const match = part.match(/^<span class=['"]underline['"]>(.*?)<\/span>$/);
    return match ? <u key={index}>{cleanExamText(match[1])}</u> : <span key={index}>{cleanExamText(part)}</span>;
  });
}

function GenericExamPaper({
  questions,
  displayOffset = 0,
  answers,
  onAnswer,
  reviewAnswerKey,
}: {
  questions: readonly GenericQuestion[];
  displayOffset?: number;
  answers: Record<number, number>;
  onAnswer: (no: number, choice: number) => void;
  reviewAnswerKey?: readonly number[];
}) {
  return (
    <section className="reading-ocr-section generic-exam-paper">
      {questions.map((question, questionIndex) => {
        const options = question.options ?? question.sequences ?? [];
        const contextLength = Array.isArray(question.context)
          ? question.context.join(" ").length
          : question.context?.length ?? 0;
        const longPassage = contextLength >= 180;
        const correctChoice = reviewAnswerKey?.[question.num - 1];
        const imageChoices = question.type === "image_choice";
        const activeHeading = [...questions]
          .slice(0, questionIndex + 1)
          .reverse()
          .find((candidate) => candidate.group?.title || candidate.groupHeader);
        const activeHeadingText = cleanExamText(
          activeHeading?.group?.title ?? activeHeading?.groupHeader ?? "",
        );
        const guidance = correctChoice && !question.transcript
          ? buildReadingGuidance({
              question: question.question,
              type: question.type,
              context: question.context,
              insertSentence: question.insert_sentence,
              correctText: imageChoices ? "hình phù hợp với nội dung" : options[correctChoice - 1],
            })
          : undefined;
        return (
          <section className="listening-question-wrap" key={question.num}>
            {(question.group?.title || question.groupHeader) && <h2>{offsetQuestionRange(cleanExamText(question.group?.title ?? question.groupHeader ?? ""), displayOffset)}</h2>}
            <fieldset className={imageChoices ? "visual-question" : "ocr-question"}>
              <legend>{question.num + displayOffset}.</legend>
              {question.insert_sentence && (
                <p className="generic-insert-sentence"><FormattedExamText value={question.insert_sentence} /></p>
              )}
              {question.context && (
                <div className={`ocr-question-text ${longPassage ? "is-long" : ""}`}>
                  {Array.isArray(question.context)
                    ? question.context.map((line) => <p key={line}><FormattedExamText value={line} /></p>)
                    : <p><FormattedExamText value={question.context} /></p>}
                </div>
              )}
              {question.question && !headingCoversQuestion(activeHeadingText, question.question) && (
                <p className="ocr-question-prompt"><FormattedExamText value={question.question} /></p>
              )}
              {question.image && <ZoomableExamImage src={question.image} alt={`${question.num}번 문제 자료`} />}
              {reviewAnswerKey && question.transcript && (
                <details className="generic-transcript">
                  <summary>듣기 대본</summary>
                  {question.transcript.split("|").map((line) => <p key={line}>{line}</p>)}
                </details>
              )}
              <div className={imageChoices ? "visual-answer-row" : `ocr-answer-list ${optionLayoutClass(options)}`}>
                {options.map((option, index) => {
                  const choice = index + 1;
                  return (
                    <label className={reviewChoiceClass(answers[question.num], correctChoice, choice)} key={`${question.num}-${choice}`}>
                      <input
                        type="radio"
                        name={`question-${question.num}`}
                        checked={answers[question.num] === choice}
                        disabled={Boolean(reviewAnswerKey)}
                        onChange={() => onAnswer(question.num, choice)}
                      />
                      <span>{choiceSymbols[index]}</span>
                      {imageChoices ? <img src={option} alt={`${question.num}번 ${choice}번 그림`} /> : <u><FormattedExamText value={option} /></u>}
                    </label>
                  );
                })}
              </div>
              {reviewAnswerKey && correctChoice && (!question.transcript || answers[question.num] !== correctChoice) && (
                <InlineReviewExplanation
                  correctChoice={correctChoice}
                  correctText={imageChoices ? "hình phù hợp với nội dung nghe" : options[correctChoice - 1]}
                  explanation={question.transcript ? `Đối chiếu với nội dung hội thoại: “${question.transcript.replaceAll("|", " ")}”.` : guidance?.explanation}
                  tip={guidance?.tip}
                  listening={Boolean(question.transcript)}
                  unanswered={answers[question.num] == null}
                />
              )}
            </fieldset>
          </section>
        );
      })}
    </section>
  );
}

function ZoomableExamImage({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="exam-image-zoom-trigger"
        onClick={() => setOpen(true)}
        aria-label={`${alt}. Nhấn để phóng to`}
      >
        <img className="generic-question-image" src={src} alt={alt} />
      </button>
      {open && (
        <div className="exam-image-zoom-dialog" role="dialog" aria-modal="true" aria-label="Ảnh đề thi phóng to">
          <button className="exam-image-zoom-backdrop" type="button" aria-label="Đóng ảnh phóng to" onClick={() => setOpen(false)} />
          <div className="exam-image-zoom-content">
            <button className="exam-image-zoom-close" type="button" onClick={() => setOpen(false)}>Đóng</button>
            <img src={src} alt={alt} />
          </div>
        </div>
      )}
    </>
  );
}

function InlineReviewExplanation({
  correctChoice,
  correctText,
  listening = false,
  explanation,
  tip,
  unanswered = false,
}: {
  correctChoice: number;
  correctText: string;
  listening?: boolean;
  explanation?: string;
  tip?: string;
  unanswered?: boolean;
}) {
  return (
    <div className={`inline-review-explanation ${unanswered ? "is-unanswered" : ""}`}>
      <b>
        {unanswered ? "Chưa trả lời · Đáp án đúng" : "Đáp án đúng"}: {choiceSymbols[correctChoice - 1]} {correctText}
      </b>
      <p>
        <strong>Giải thích:</strong>{" "}
        {explanation ??
          (listening
            ? `“${correctText}” khớp với mạch hội thoại và các từ khóa chính trong đoạn âm thanh.`
            : `“${correctText}” phù hợp nhất với yêu cầu và nội dung của câu hỏi.`)}
      </p>
      {tip && (
        <p className="review-tip">
          <strong>Mẹo làm nhanh:</strong> {tip}
        </p>
      )}
    </div>
  );
}

function headingCoversQuestion(heading: string | undefined, question: string) {
  if (!heading || !question) return false;
  const normalize = (value: string) => value.replace(/[※\[\]~\d\s　().각점]/g, "");
  return normalize(heading).includes(normalize(question));
}
