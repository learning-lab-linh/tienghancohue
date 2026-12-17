"use client";

import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  LogIn,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getFirebaseAuth, signInWithGoogle } from "@/lib/firebase";
import {
  requestWritingGrade,
  WritingGradeClientError,
} from "./writing-grade-client";
import type { WritingGradeResult } from "./writing-grade";

type WritingGradePanelProps = {
  answer: string;
  characterCount: number;
  examId: string;
};

export function WritingGradeResultView({ grade }: { grade: WritingGradeResult }) {
  const criteria = [
    ["Nội dung & yêu cầu", grade.content],
    ["Cấu trúc triển khai", grade.organization],
    ["Sử dụng ngôn ngữ", grade.language],
  ] as const;

  return (
    <section className="writing-grade-result" aria-labelledby="writing-grade-result-title">
      <header>
        <div className="writing-grade-score" aria-label={`${grade.totalScore} trên 30 điểm`}>
          <strong>{grade.totalScore}</strong>
          <span>/ 30 điểm</span>
        </div>
        <div>
          <p><Sparkles aria-hidden="true" /> Điểm AI ước tính</p>
          <h3 id="writing-grade-result-title">Nhận xét bài viết</h3>
          <span>{grade.summary}</span>
        </div>
      </header>

      <dl className="writing-grade-rubric">
        {criteria.map(([label, criterion]) => (
          <div key={label}>
            <dt><span>{label}</span><b>{criterion.score}/{criterion.maxScore}</b></dt>
            <dd>{criterion.feedback}</dd>
          </div>
        ))}
      </dl>

      <div className="writing-grade-feedback">
        <section>
          <h4><CheckCircle2 aria-hidden="true" /> Điểm làm tốt</h4>
          <ul>{grade.strengths.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section>
          <h4><Lightbulb aria-hidden="true" /> Cần cải thiện</h4>
          <ul>{grade.improvements.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      </div>

      {grade.corrections.length > 0 && (
        <section className="writing-grade-corrections" aria-labelledby="writing-grade-corrections-title">
          <h4 id="writing-grade-corrections-title">Sửa lỗi quan trọng</h4>
          <ol>
            {grade.corrections.map((correction, index) => (
              <li key={`${correction.original}-${index}`}>
                <div><del lang="ko">{correction.original}</del><ArrowRight aria-hidden="true" /><ins lang="ko">{correction.corrected}</ins></div>
                <p>{correction.explanation}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <details className="writing-grade-revision">
        <summary>Xem bài gợi ý sau khi sửa</summary>
        <p lang="ko">{grade.revisedAnswer}</p>
      </details>
      <p className="writing-grade-disclaimer"><ShieldCheck aria-hidden="true" />Điểm AI ước tính để luyện tập, không phải điểm chính thức của kỳ thi TOPIK.</p>
    </section>
  );
}

export function WritingGradePanel({ answer, characterCount, examId }: WritingGradePanelProps) {
  const [grade, setGrade] = useState<WritingGradeResult>();
  const [gradedAnswer, setGradedAnswer] = useState("");
  const [gradedExamId, setGradedExamId] = useState("");
  const [isSignedIn, setIsSignedIn] = useState(() => Boolean(getFirebaseAuth()?.currentUser));
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isStale = Boolean(grade && (gradedAnswer !== answer || gradedExamId !== examId));
  const canGrade = characterCount >= 50 && !submitting;

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    return onAuthStateChanged(auth, (user) => setIsSignedIn(Boolean(user)));
  }, []);

  async function handleGrade() {
    if (!canGrade) return;
    setSubmitting(true);
    setNotice("");
    try {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase unavailable");
      let user = auth.currentUser;
      if (!user) {
        user = (await signInWithGoogle()).user;
        setIsSignedIn(true);
      }
      const nextGrade = await requestWritingGrade(user, { examId, answer });
      setGrade(nextGrade);
      setGradedAnswer(answer);
      setGradedExamId(examId);
    } catch (error) {
      setNotice(
        error instanceof WritingGradeClientError
          ? error.message
          : "Chưa thể đăng nhập hoặc chấm bài. Hãy mở trang bằng Safari/Chrome rồi thử lại.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="writing-grade" aria-labelledby="writing-grade-title">
      <div className="writing-grade-callout">
        <div>
          <p><Sparkles aria-hidden="true" /> CHẤM BÀI CÂU 53</p>
          <h3 id="writing-grade-title">Nhận điểm và góp ý ngay</h3>
          <span>AI đối chiếu dữ liệu đề và chấm theo ba tiêu chí chính thức trên thang 30 điểm.</span>
        </div>
        <button disabled={!canGrade} onClick={() => void handleGrade()} type="button">
          {submitting || isSignedIn ? <Sparkles aria-hidden="true" /> : <LogIn aria-hidden="true" />}
          {submitting ? "Đang chấm bài…" : grade ? "Chấm lại bài này" : isSignedIn ? "Chấm bài bằng AI" : "Đăng nhập & chấm bài"}
        </button>
      </div>
      {characterCount < 50 && <p className="writing-grade-helper">Viết thêm ít nhất {50 - characterCount} ô để gửi chấm.</p>}
      {notice && <p className="writing-grade-error" role="alert"><AlertCircle aria-hidden="true" />{notice}</p>}
      {isStale && <p className="writing-grade-stale" role="status">Bạn đã sửa bài sau lần chấm này. Hãy chấm lại để cập nhật điểm.</p>}
      <div aria-live="polite">{grade && <WritingGradeResultView grade={grade} />}</div>
    </section>
  );
}
