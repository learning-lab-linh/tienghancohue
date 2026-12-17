"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { buildReadingGuidance } from "../../exam-explanations";
import { studyPracticeHref } from "../../exam-route";
import { mascotAssets } from "../../mascot-assets";
import { shuffled, type PracticeItem } from "../../statistics/exam-analysis";
import {
  buildIncorrectFeedback,
  grammarForPracticeQuestion,
  type IncorrectPracticeFeedback,
} from "./practice-feedback";

const choiceSymbols = ["①", "②", "③", "④"];

function cleanExamText(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replace(/<[^>]+>/g, "");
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

function optionLayoutClass(options: string[]) {
  const totalLength = options.reduce((total, option) => total + option.length, 0);
  if (options.every((option) => option.length <= 8) && totalLength <= 24) return "compact";
  if (options.every((option) => option.length <= 22) && totalLength <= 64) return "balanced";
  return "";
}

function reviewChoiceClass(selected: number | undefined, correct: number, choice: number, revealed: boolean) {
  if (!revealed) return selected === choice ? "chosen" : "";
  if (choice === correct) return "review-correct";
  if (choice === selected) return "review-wrong";
  return "";
}

export function PracticeSession({
  level,
  sectionLabel,
  typeIndex,
  title,
  questions,
}: {
  level: string;
  sectionLabel: string;
  typeIndex: number;
  title: string;
  questions: PracticeItem[];
}) {
  const [queue, setQueue] = useState<PracticeItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectFeedback, setIncorrectFeedback] = useState<IncorrectPracticeFeedback | null>(null);
  const feedbackDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setQueue(shuffled(questions));
    setIndex(0);
    setChoice(undefined);
    setCorrectCount(0);
    setIncorrectFeedback(null);
  }, [questions]);

  useEffect(() => {
    if (incorrectFeedback && !feedbackDialogRef.current?.open) {
      feedbackDialogRef.current?.showModal();
    }
  }, [incorrectFeedback]);

  if (!queue) {
    return (
      <section className="catalog-content exam-analysis" aria-busy="true">
        <Link className="exam-analysis-back" href={studyPracticeHref()}>
          ← Danh sách dạng
        </Link>
        <p className="exam-analysis-kicker">
          {level} → {sectionLabel} → Dạng {typeIndex}
        </p>
        <h2>Dạng {typeIndex}</h2>
        <p className="exam-analysis-lead" lang="ko">{title}</p>
        <p className="practice-progress">Đang chuẩn bị câu hỏi…</p>
      </section>
    );
  }

  const current = queue[index];
  const finished = !current;
  const revealed = choice != null;

  function pick(next: number) {
    if (revealed || !current) return;
    setChoice(next);
    if (next === current.answer) {
      setCorrectCount((count) => count + 1);
      return;
    }
    setIncorrectFeedback(buildIncorrectFeedback(current, next));
  }

  function restart() {
    setQueue(shuffled(questions));
    setIndex(0);
    setChoice(undefined);
    setCorrectCount(0);
    setIncorrectFeedback(null);
  }

  if (finished) {
    return (
      <section className="catalog-content exam-analysis">
        <Link className="exam-analysis-back" href={studyPracticeHref()}>
          ← Danh sách dạng
        </Link>
        <p className="exam-analysis-kicker">
          {level} → {sectionLabel} → Dạng {typeIndex}
        </p>
        <h2>Hoàn thành</h2>
        <p className="exam-analysis-lead">
          Đúng {correctCount}/{questions.length} câu.
        </p>
        <div className="practice-finish">
          <button className="exam-analysis-start" type="button" onClick={restart}>
            Luyện lại (xáo mới)
          </button>
          <Link className="practice-type-start" href={studyPracticeHref()}>
            Chọn dạng khác
          </Link>
        </div>
      </section>
    );
  }

  const imageChoices = current.type === "image_choice";
  const longPassage = Array.isArray(current.context)
    ? current.context.join(" ").length >= 180
    : (current.context?.length ?? 0) >= 180;
  const correctText = imageChoices
    ? "hình phù hợp với nội dung"
    : current.options[current.answer - 1] ?? "";
  const guidance = !current.transcript
    ? buildReadingGuidance({
        question: current.question,
        type: current.type,
        context: current.context,
        insertSentence: current.insert_sentence,
        correctText,
      })
    : undefined;
  const explanation = current.transcript
    ? `Đối chiếu với nội dung hội thoại: “${current.transcript.replaceAll("|", " ")}”.`
    : guidance?.explanation;
  const questionGrammar = grammarForPracticeQuestion(current);

  return (
    <section className="catalog-content exam-analysis">
      {incorrectFeedback && (
        <dialog
          aria-describedby="practice-feedback-description"
          aria-labelledby="practice-feedback-title"
          className="practice-feedback-dialog"
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
          onClose={() => setIncorrectFeedback(null)}
          ref={feedbackDialogRef}
        >
          <div className="practice-feedback-card">
            <div className="practice-feedback-mascot" aria-hidden="true">
              <img
                alt=""
                height={mascotAssets.thinking.height}
                src={mascotAssets.thinking.src}
                width={mascotAssets.thinking.width}
              />
            </div>
            <div className="practice-feedback-copy">
              <p className="practice-feedback-kicker">Chưa đúng rồi</p>
              <h2 id="practice-feedback-title">Mình cùng xem lại nhé!</h2>
              <p className="practice-feedback-answer">
                Đáp án đúng là <strong>{incorrectFeedback.correctSymbol} {incorrectFeedback.correctText}</strong>
              </p>
              <div id="practice-feedback-description" className="practice-feedback-reason">
                <span>Vì sao?</span>
                <p>{incorrectFeedback.explanation}</p>
              </div>
              {incorrectFeedback.tip && (
                <div className="practice-feedback-tip">
                  <span>Mẹo ghi nhớ</span>
                  <p>{incorrectFeedback.tip}</p>
                </div>
              )}
              <form method="dialog">
                <button className="exam-analysis-start" type="submit">Đã hiểu, xem lại câu</button>
              </form>
            </div>
          </div>
        </dialog>
      )}
      <Link className="exam-analysis-back" href={studyPracticeHref()}>
        ← Danh sách dạng
      </Link>
      <p className="exam-analysis-kicker">
        {level} → {sectionLabel} → Dạng {typeIndex}
      </p>
      <h2>Dạng {typeIndex}</h2>
      <p className="exam-analysis-lead" lang="ko">{title}</p>
      <p className="practice-progress">
        Câu {index + 1}/{queue.length} · Đề {current.examId} · câu {current.num}
      </p>
      <section className="reading-ocr-section generic-exam-paper">
        <fieldset className={imageChoices ? "visual-question" : "ocr-question"}>
          {current.insert_sentence && (
            <p className="generic-insert-sentence"><FormattedExamText value={current.insert_sentence} /></p>
          )}
          {current.context && (
            <div className={`ocr-question-text ${longPassage ? "is-long" : ""}`}>
              {Array.isArray(current.context)
                ? current.context.map((line) => <p key={line}><FormattedExamText value={line} /></p>)
                : <p><FormattedExamText value={current.context} /></p>}
            </div>
          )}
          {current.question && (
            <p className="ocr-question-prompt"><FormattedExamText value={current.question} /></p>
          )}
          {current.image && (
            <img className="generic-question-image" src={current.image} alt={`Đề ${current.examId} câu ${current.num}`} />
          )}
          {revealed && current.transcript && (
            <details className="generic-transcript" open>
              <summary>듣기 대본</summary>
              {current.transcript.split("|").map((line) => <p key={line}>{line}</p>)}
            </details>
          )}
          <div className={imageChoices ? "visual-answer-row" : `ocr-answer-list ${optionLayoutClass(current.options)}`}>
            {current.options.map((option, optionIndex) => {
              const value = optionIndex + 1;
              return (
                <label
                  className={reviewChoiceClass(choice, current.answer, value, revealed)}
                  key={`${current.id}-${value}`}
                >
                  <input
                    type="radio"
                    name={current.id}
                    checked={choice === value}
                    disabled={revealed}
                    onChange={() => pick(value)}
                  />
                  <span>{choiceSymbols[optionIndex]}</span>
                  {imageChoices
                    ? <img src={option} alt={`Lựa chọn ${value}`} />
                    : <u><FormattedExamText value={option} /></u>}
                </label>
              );
            })}
          </div>
          {revealed && (
            <div className="inline-review-explanation">
              <b>Đáp án đúng: {choiceSymbols[current.answer - 1]} {correctText}</b>
              <p>
                <strong>Giải thích:</strong>{" "}
                {explanation ?? `“${correctText}” phù hợp nhất với yêu cầu và nội dung của câu hỏi.`}
              </p>
              {guidance?.tip && (
                <p className="review-tip">
                  <strong>Mẹo làm nhanh:</strong> {guidance.tip}
                </p>
              )}
            </div>
          )}
        </fieldset>
      </section>
      {revealed && (
        <button className="exam-analysis-start" type="button" onClick={() => {
          setIndex((value) => value + 1);
          setChoice(undefined);
          setIncorrectFeedback(null);
        }}>
          {index + 1 === queue.length ? "Xem kết quả" : "Câu tiếp theo"} →
        </button>
      )}
      <div className="practice-learning-tools" aria-label="Công cụ hỗ trợ câu hỏi">
        <details className="practice-learning-tool is-grammar">
          <summary>문법 · Ngữ pháp trong câu</summary>
          {questionGrammar.length ? (
            <ul>
              {questionGrammar.map((item) => (
                <li key={item.term}>
                  <strong lang="ko">{item.term}</strong>
                  <span>{item.meaning ?? "Xem ngữ cảnh để hiểu cách dùng."}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Chưa nhận diện được mẫu ngữ pháp nổi bật trong câu này. Bạn vẫn có thể mở Kho ngữ pháp để học theo chủ đề.</p>
          )}
          <Link href="/statistics?kind=grammar">Mở kho ngữ pháp →</Link>
        </details>
      </div>
    </section>
  );
}
