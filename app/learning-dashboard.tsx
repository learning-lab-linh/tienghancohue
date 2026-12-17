"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { BookOpenText, Check, ChevronRight, ClipboardList, Clock3, Flame, Layers3, MessageCircle, Settings2, Sparkles } from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useMemo, useState } from "react";
import { getFirebaseAuth } from "@/lib/firebase";
import { loadExamAttempts } from "@/lib/exam-attempts";
import { readPictureProgress } from "./study/pictures/picture-progress";
import { consecutiveActivityDays, dailyGoalPercent, dailyPictureLesson, dashboardDailyGoalKey, dashboardGoalKey } from "./home-dashboard";
import type { ExamCatalogEntry } from "@/lib/content/entities-model";
import type { ExamAttempt } from "./exam-progress";
import type { PictureProgress, PublicPictureLesson } from "./study/pictures/model";

type UserState = "loading" | "guest" | "signed-in";
type GoalLevel = 1 | 2 | 3 | 4 | 5 | 6;

export function LearningDashboard({ pictureLessons }: { exams: ExamCatalogEntry[]; pictureLessons: PublicPictureLesson[] }) {
  const [userState, setUserState] = useState<UserState>("loading");
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [goalLevel, setGoalLevel] = useState<GoalLevel | null>(null);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [todayMinutes] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftGoal, setDraftGoal] = useState<GoalLevel | "">("");
  const [draftDailyGoal, setDraftDailyGoal] = useState(30);
  const todayPicture = useMemo(() => dailyPictureLesson(pictureLessons), [pictureLessons]);
  const [pictureProgress, setPictureProgress] = useState<{ lesson: PublicPictureLesson; progress: PictureProgress }>();
  const activeDays = consecutiveActivityDays(attempts.map((attempt) => attempt.at));
  const percent = dailyGoalPercent(todayMinutes, dailyGoal);

  useEffect(() => {
    const active = pictureLessons.map((lesson) => ({ lesson, progress: readPictureProgress(lesson.id) })).find((item): item is { lesson: PublicPictureLesson; progress: PictureProgress } => item.progress?.status === "IN_PROGRESS");
    setPictureProgress(active);
  }, [pictureLessons]);

  useEffect(() => {
    const storedGoal = Number(window.localStorage.getItem(dashboardGoalKey));
    const storedDailyGoal = Number(window.localStorage.getItem(dashboardDailyGoalKey));
    if ([1, 2, 3, 4, 5, 6].includes(storedGoal)) setGoalLevel(storedGoal as GoalLevel);
    if ([15, 30, 45, 60].includes(storedDailyGoal)) setDailyGoal(storedDailyGoal);
    const auth = getFirebaseAuth();
    if (!auth) { setUserState("guest"); return; }
    return onAuthStateChanged(auth, (nextUser) => {
      setUserState(nextUser ? "signed-in" : "guest");
      if (!nextUser) { setAttempts([]); return; }
      void loadExamAttempts(nextUser.uid).then(setAttempts).catch(() => setAttempts([]));
    });
  }, []);

  function openSettings() { setDraftGoal(goalLevel ?? ""); setDraftDailyGoal(dailyGoal); setSettingsOpen(true); }
  function saveSettings() { if (draftGoal) { setGoalLevel(draftGoal); window.localStorage.setItem(dashboardGoalKey, String(draftGoal)); } else { setGoalLevel(null); window.localStorage.removeItem(dashboardGoalKey); } setDailyGoal(draftDailyGoal); window.localStorage.setItem(dashboardDailyGoalKey, String(draftDailyGoal)); setSettingsOpen(false); }

  return <>
    <section className="home-dashboard catalog-content" data-user-state={userState}>
      <section className="dashboard-overview" aria-labelledby="dashboard-title">
        <div className="dashboard-overview-heading"><p className="dashboard-kicker"><Sparkles aria-hidden="true" /> TOPIK LEARN</p><h1 id="dashboard-title">오늘도 한국어 공부!</h1><p>Hôm nay cùng học tiếng Hàn nhé!</p></div>
        <button aria-label="Đặt mục tiêu học tập" className="dashboard-settings" onClick={openSettings} type="button"><Settings2 aria-hidden="true" /> <span>Đặt mục tiêu</span></button>
        <div className="dashboard-stats" aria-label="Tổng quan học tập">
          <Stat icon={<ClipboardList aria-hidden="true" />} label="Mục tiêu" value={goalLevel ? `TOPIK ${goalLevel}` : "Chưa đặt"} tone="blue" />
          <Stat icon={<Flame aria-hidden="true" />} label="Chuỗi học" value={`${activeDays} ngày`} tone="orange" />
          <Stat icon={<Clock3 aria-hidden="true" />} label="Hôm nay" value={`${todayMinutes}/${dailyGoal} phút`} tone="green" />
        </div>
        <div className="dashboard-goal-progress" aria-label={`Đã hoàn thành ${percent}% mục tiêu hôm nay`}><div><span>Mục tiêu hôm nay</span><b>{percent}%</b></div><progress max="100" value={percent}>{percent}%</progress>{todayMinutes === 0 ? <small>Chưa ghi nhận thời gian học hôm nay.</small> : null}</div>
        {userState === "guest" ? <p className="dashboard-guest-note">Đăng nhập để lưu điểm, chuỗi học và tiến độ trên mọi thiết bị.</p> : null}
        {userState === "loading" ? <div className="dashboard-loading" aria-live="polite">Đang tải dữ liệu học tập…</div> : null}
      </section>

      <section className="dashboard-continue" aria-labelledby="continue-title">
        <div className="dashboard-section-heading"><div><p className="dashboard-kicker">TIẾP TỤC HỌC</p><h2 id="continue-title">Tiếp tục học</h2></div><span>{pictureProgress ? "Bạn có một bài đang làm dở" : "Chọn một hoạt động nhỏ để bắt đầu"}</span></div>
        {pictureProgress ? <Link className="dashboard-continue-card" href={`/study/pictures/${pictureProgress.lesson.id}`}><span className="dashboard-continue-icon"><MessageCircle aria-hidden="true" /></span><span className="dashboard-continue-copy"><strong>{pictureProgress.lesson.title}</strong><small>Học qua hình ảnh · Đã hoàn thành {pictureProgress.progress?.completedStageIds.length ?? 0}/5 bước</small><span className="dashboard-inline-progress"><i style={{ width: `${((pictureProgress.progress?.completedStageIds.length ?? 0) / 5) * 100}%` }} /></span></span><ChevronRight aria-hidden="true" /></Link> : <Link className="dashboard-continue-card is-recommended" href={todayPicture ? `/study/pictures/${todayPicture.id}` : "/study/practice"}><span className="dashboard-continue-icon"><Sparkles aria-hidden="true" /></span><span className="dashboard-continue-copy"><strong>{todayPicture ? `Đề xuất: ${todayPicture.title}` : "Luyện câu theo dạng"}</strong><small>{todayPicture ? "Bài học hình ảnh · 7–10 phút" : "Bắt đầu bằng một nhóm câu hỏi ngắn"}</small><span className="dashboard-recommendation">Phù hợp để bắt đầu hôm nay</span></span><ChevronRight aria-hidden="true" /></Link>}
      </section>

      <section className="dashboard-categories" aria-labelledby="categories-title"><div className="dashboard-section-heading"><div><p className="dashboard-kicker">KHÁM PHÁ</p><h2 id="categories-title">Bạn muốn học gì hôm nay?</h2></div></div><div className="dashboard-category-grid"><CategoryCard href="#topik-exams" icon={<ClipboardList aria-hidden="true" />} tone="blue" title="Luyện thi TOPIK" subtitle="Nâng cao điểm số" description="Đề thật, IBT, luyện theo dạng và chiến thuật làm bài." /><CategoryCard href="/study/pictures" icon={<MessageCircle aria-hidden="true" />} tone="green" title="Tiếng Hàn thực tế" subtitle="Học qua tình huống" description="Hình ảnh, truyện song ngữ và shadowing qua phim Hàn." /><CategoryCard href="/statistics?kind=vocabulary" icon={<BookOpenText aria-hidden="true" />} tone="purple" title="Học kiến thức" subtitle="Từ vựng và ngữ pháp" description="Học từ trong ngữ cảnh, Hán–Hàn và mẫu ngữ pháp." /><CategoryCard href="/study/flashcards" icon={<Layers3 aria-hidden="true" />} tone="orange" title="Ôn tập" subtitle="Củng cố kiến thức" description="Flashcard, game từ vựng và game ngữ pháp." /></div></section>

      {todayPicture ? <section className="dashboard-picture" aria-labelledby="today-picture-title"><div className="dashboard-section-heading"><div><p className="dashboard-kicker">오늘의 그림</p><h2 id="today-picture-title">Hình ảnh hôm nay</h2></div><span>Một bài học ngắn từ thư viện đã xuất bản</span></div><Link className="dashboard-picture-card" href={`/study/pictures/${todayPicture.id}`}><img src={todayPicture.image} alt={todayPicture.imageAlt} /><span className="dashboard-picture-content"><span className="dashboard-picture-meta"><b>TOPIK {todayPicture.level}</b><b>{todayPicture.estimatedMinutes} phút</b><b>{todayPicture.category}</b></span><strong>{todayPicture.stages[0].exercise.prompt}</strong><small>{todayPicture.title}</small><span className="dashboard-picture-action">Bắt đầu bài học <ChevronRight aria-hidden="true" /></span></span></Link></section> : null}
    </section>
    <GoalSettings open={settingsOpen} draftGoal={draftGoal} draftDailyGoal={draftDailyGoal} onGoalChange={setDraftGoal} onDailyGoalChange={setDraftDailyGoal} onClose={() => setSettingsOpen(false)} onSave={saveSettings} />
  </>;
}

function Stat({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: string }) { return <div className={`dashboard-stat is-${tone}`}><span>{icon}</span><small>{label}</small><strong>{value}</strong></div>; }
function CategoryCard({ href, icon, tone, title, subtitle, description }: { href: string; icon: React.ReactNode; tone: string; title: string; subtitle: string; description: string }) { return <Link className={`dashboard-category-card is-${tone}`} href={href}><span className="dashboard-category-icon">{icon}</span><span><strong>{title}</strong><small>{subtitle}</small><p>{description}</p></span><ChevronRight aria-hidden="true" /></Link>; }
function GoalSettings({ open, draftGoal, draftDailyGoal, onGoalChange, onDailyGoalChange, onClose, onSave }: { open: boolean; draftGoal: GoalLevel | ""; draftDailyGoal: number; onGoalChange: (value: GoalLevel | "") => void; onDailyGoalChange: (value: number) => void; onClose: () => void; onSave: () => void }) { if (!open) return null; return <div className="dashboard-dialog-backdrop" role="presentation"><section className="dashboard-goal-dialog" role="dialog" aria-modal="true" aria-labelledby="dashboard-goal-title"><header><div><p className="dashboard-kicker">CẤU HÌNH CÁ NHÂN</p><h2 id="dashboard-goal-title">Đặt mục tiêu học</h2></div><button aria-label="Đóng cài đặt mục tiêu" onClick={onClose} type="button">×</button></header><label>Mục tiêu TOPIK<select value={draftGoal} onChange={(event) => onGoalChange(event.target.value ? Number(event.target.value) as GoalLevel : "")}><option value="">Chưa đặt</option>{[1, 2, 3, 4, 5, 6].map((level) => <option key={level} value={level}>TOPIK {level}</option>)}</select></label><label>Mục tiêu mỗi ngày<select value={draftDailyGoal} onChange={(event) => onDailyGoalChange(Number(event.target.value))}>{[15, 30, 45, 60].map((minutes) => <option key={minutes} value={minutes}>{minutes} phút</option>)}</select></label><footer><button className="dashboard-dialog-cancel" onClick={onClose} type="button">Để sau</button><button className="dashboard-dialog-save" onClick={onSave} type="button"><Check aria-hidden="true" /> Lưu mục tiêu</button></footer></section></div>; }
