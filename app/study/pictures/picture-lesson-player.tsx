"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Check, ChevronRight, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { getFirebaseAuth } from "@/lib/firebase";
import { createRememberedTermEvent, enqueueRememberedTermEvent, flushRememberedTermEvents } from "@/lib/remembered-term-event";
import type { PublicPictureLesson, PublicPictureExercise, PictureProgress } from "./model";
import { createPictureProgress, readPictureProgress, writePictureProgress } from "./picture-progress";

type Feedback = { correct: boolean; explanation?: string; requiresReview?: boolean };
type Summary = { korean: string; vietnamese: string };

export function PictureLessonPlayer({ lesson }: { lesson: PublicPictureLesson }) {
  const [progress, setProgress] = useState<PictureProgress>(() => createPictureProgress(lesson.id));
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback>();
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<Summary>();
  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);
  const stage = lesson.stages[progress.currentStage];
  const exercise = stage?.exercise;
  const completed = progress.status === "COMPLETED";

  const syncProgress = useCallback(async (value: PictureProgress) => {
    const user = getFirebaseAuth()?.currentUser;
    if (!user) return;
    try { const token = await user.getIdToken(); await fetch(`/api/pictures/${lesson.id}/progress`, { method: "PUT", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify(value) }); } catch { /* local progress remains the fallback */ }
  }, [lesson.id]);

  useEffect(() => { const saved = readPictureProgress(lesson.id); if (saved) setProgress(saved); }, [lesson.id]);
  useEffect(() => { writePictureProgress(progress); void syncProgress(progress); }, [progress, syncProgress]);
  useEffect(() => { setAnswer(""); setFeedback(undefined); setSelectedTokens([]); }, [progress.currentStage]);

  async function submit() {
    if (!exercise || !answer.trim() || busy) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/pictures/${lesson.id}/answer`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ stepId: stage.id, answer }) });
      const result = await response.json() as Feedback & { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Không chấm được câu trả lời.");
      setFeedback(result);
      setProgress((current) => ({ ...current, attemptedStageIds: [...new Set([...current.attemptedStageIds, stage.id])], updatedAt: Date.now() }));
    } catch (error) { setFeedback({ correct: false, explanation: error instanceof Error ? error.message : "Không chấm được câu trả lời." }); }
    finally { setBusy(false); }
  }

  function next() {
    if (!feedback) return;
    const nextStage = progress.currentStage + 1;
    if (nextStage >= lesson.stages.length) { setProgress((current) => ({ ...current, status: "COMPLETED", completedStageIds: lesson.stages.map((item) => item.id), currentStage: lesson.stages.length - 1, completedAt: Date.now(), updatedAt: Date.now() })); void revealSummary(); return; }
    setProgress((current) => ({ ...current, currentStage: nextStage, completedStageIds: [...new Set([...current.completedStageIds, stage.id])], updatedAt: Date.now() }));
  }

  async function revealSummary() {
    try { const response = await fetch(`/api/pictures/${lesson.id}/summary`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ completedStageIds: lesson.stages.map((item) => item.id) }) }); if (response.ok) setSummary(await response.json() as Summary); } catch { /* summary is a bonus; progress is already saved */ }
  }

  function toggleToken(token: string) {
    setSelectedTokens((current) => {
      const next = current.includes(token) ? current.filter((item) => item !== token) : [...current, token];
      setAnswer(next.join(" "));
      return next;
    });
  }
  function saveVocabulary() { const storage = window.localStorage; lesson.vocabulary.forEach((item) => { const event = createRememberedTermEvent("flashcards-vocabulary", item.term); if (event) enqueueRememberedTermEvent(event, storage); }); const user = getFirebaseAuth()?.currentUser; if (user) void flushRememberedTermEvents(user.uid, storage); }

  const stageNumber = progress.currentStage + 1;
  const canAdvance = Boolean(feedback?.correct || feedback?.requiresReview);
  return <section className="picture-player catalog-content">
    <div className="picture-player-top"><Link href="/study/pictures" className="picture-back">← Tất cả bài học</Link><span className={completed ? "is-complete" : ""}>{completed ? "Đã hoàn thành" : `Bước ${stageNumber} / ${lesson.stages.length}`}</span></div>
    <div className="picture-progress-bar" aria-label={`Tiến độ ${stageNumber} trên ${lesson.stages.length}`}><span style={{ width: `${completed ? 100 : (stageNumber / lesson.stages.length) * 100}%` }} /></div>
    {!completed ? <StageRail stages={lesson.stages} currentStage={progress.currentStage} completedStageIds={progress.completedStageIds} /> : null}
    <div className="picture-player-layout"><div className="picture-scene"><img src={lesson.image} alt={lesson.imageAlt} /><div className="picture-scene-caption"><span>{lesson.category} · TOPIK {lesson.level}</span><strong>{lesson.title}</strong><small>{lesson.subtitle}</small></div></div>
      <div className="picture-exercise">{completed ? <SummaryView lesson={lesson} summary={summary} onSave={saveVocabulary} /> : <><div className="picture-exercise-heading"><p className="picture-eyebrow">{stage.title}</p><span>{stageNumber} / {lesson.stages.length}</span></div><h2>{stage.instruction}</h2><p className="picture-prompt">{exercise.prompt}</p><ExerciseInput exercise={exercise} answer={answer} setAnswer={setAnswer} selectedTokens={selectedTokens} toggleToken={toggleToken} /><div className="picture-actions"><button className="button button-primary" disabled={busy || !answer.trim() || Boolean(feedback)} onClick={submit} type="button">{busy ? "Đang chấm…" : <><span>Nộp câu trả lời</span><ChevronRight aria-hidden="true" /></>}</button>{feedback && canAdvance ? <button className="button button-secondary" onClick={next} type="button">{stageNumber === lesson.stages.length ? "Xem tổng kết" : "Bước tiếp theo"} <ChevronRight aria-hidden="true" /></button> : null}{feedback && !canAdvance ? <button className="button button-secondary" onClick={() => { setFeedback(undefined); setAnswer(""); setSelectedTokens([]); }} type="button"><RotateCcw aria-hidden="true" /> Thử lại</button> : null}</div>{feedback ? <div className={`picture-feedback ${feedback.correct ? "is-correct" : "is-wrong"}`} role="status"><strong>{feedback.requiresReview ? "Đã ghi nhận bài viết" : feedback.correct ? <><Check aria-hidden="true" /> Chính xác</> : "Chưa đúng"}</strong><p>{feedback.explanation}</p></div> : null}</>}</div>
    </div>
  </section>;
}

function StageRail({ stages, currentStage, completedStageIds }: { stages: PublicPictureLesson["stages"]; currentStage: number; completedStageIds: string[] }) {
  return <nav className="picture-stage-rail" aria-label="Các bước trong bài học">{stages.map((item, index) => <span className={`${index === currentStage ? "is-current " : ""}${completedStageIds.includes(item.id) ? "is-done" : ""}`} aria-current={index === currentStage ? "step" : undefined} key={item.id}><b>{completedStageIds.includes(item.id) ? <Check aria-hidden="true" /> : index + 1}</b><small>{item.title}</small></span>)}</nav>;
}

function ExerciseInput({ exercise, answer, setAnswer, selectedTokens, toggleToken }: { exercise: PublicPictureExercise; answer: string; setAnswer: (value: string) => void; selectedTokens: string[]; toggleToken: (token: string) => void }) {
  if (exercise.type === "multiple-choice") return <div className="picture-options">{exercise.options?.map((option) => <button aria-pressed={answer === option} className={answer === option ? "is-selected" : ""} key={option} onClick={() => setAnswer(option)} type="button"><span>{option}</span>{answer === option ? <Check aria-hidden="true" /> : null}</button>)}</div>;
  if (exercise.type === "sentence-order") return <><div className="picture-token-bank">{exercise.tokens?.map((token) => <button className={selectedTokens.includes(token) ? "is-used" : ""} key={token} onClick={() => toggleToken(token)} type="button">{token}</button>)}</div><div className="picture-answer-preview" aria-live="polite">{selectedTokens.join(" ") || "Chọn các từ theo thứ tự tự nhiên"}</div></>;
  return <textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder={exercise.hint ?? "Viết câu trả lời bằng tiếng Hàn…"} rows={4} />;
}

function SummaryView({ lesson, summary, onSave }: { lesson: PublicPictureLesson; summary?: Summary; onSave: () => void }) {
  return <div className="picture-summary"><p className="picture-eyebrow">HOÀN THÀNH</p><h2>Bạn vừa kể được một bức ảnh bằng tiếng Hàn.</h2><p>Hãy lưu các từ mới vào flashcard để gặp lại chúng sau.</p><button className="button button-primary" onClick={onSave} type="button"><Check aria-hidden="true" /> Lưu {lesson.vocabulary.length} từ vào flashcard</button>{summary ? <div className="picture-model"><strong>Ví dụ tham khảo</strong><p>{summary.korean}</p><small>{summary.vietnamese}</small></div> : <p className="picture-loading">Đang chuẩn bị ví dụ tham khảo…</p>}</div>;
}
