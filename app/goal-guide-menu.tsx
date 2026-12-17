"use client";

import Link from "next/link";
import { ArrowRight, BookOpenText, ChartNoAxesColumnIncreasing, Headphones, PenLine, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getTopikGoal, topikGoals, type TopikSkillTarget } from "./goal-guide";

const skillIcons = { listening: Headphones, reading: BookOpenText, writing: PenLine } as const;

function SkillTarget({ skill }: { skill: TopikSkillTarget }) {
  const Icon = skillIcons[skill.key];
  const unavailable = skill.scoreRange === "Không thi";
  return (
    <article className={`goal-skill-card is-${skill.key}${unavailable ? " is-unavailable" : ""}`}>
      <span><Icon aria-hidden="true" /></span>
      <div>
        <small>{skill.label}</small>
        <strong>{skill.scoreRange}</strong>
        <em>{skill.target}</em>
        <p>{skill.note}</p>
      </div>
    </article>
  );
}

export function GoalGuideMenu({
  onBeforeOpen,
  showLabel = false,
}: {
  onBeforeOpen?: () => void;
  showLabel?: boolean;
} = {}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);
  const [activeLevel, setActiveLevel] = useState(3);
  const goal = getTopikGoal(activeLevel);
  const band = goal.exam === "TOPIK I" ? "one" : "two";

  useEffect(() => setMounted(true), []);

  return (
    <>
      <button
        className="catalog-header-icon goal-guide-trigger"
        type="button"
        aria-label="Mở định hướng mục tiêu TOPIK"
        aria-haspopup="dialog"
        onClick={() => {
          onBeforeOpen?.();
          dialogRef.current?.showModal();
        }}
      >
        <ChartNoAxesColumnIncreasing aria-hidden="true" />
        {showLabel && <span>Mục tiêu TOPIK</span>}
      </button>
      {mounted && createPortal(
        <dialog
          className="goal-guide-dialog"
          ref={dialogRef}
          aria-labelledby="goal-guide-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className={`goal-guide-panel is-${band}`}>
            <header>
              <div>
                <small>LỘ TRÌNH THEO CẤP ĐỘ</small>
                <h2 id="goal-guide-title">Bạn đang hướng tới TOPIK mấy?</h2>
              </div>
              <form method="dialog">
                <button autoFocus type="submit" aria-label="Đóng định hướng mục tiêu">
                  <X aria-hidden="true" />
                </button>
              </form>
            </header>

            <div className="goal-ascent" aria-label="Chọn cấp TOPIK">
              <fieldset className="goal-ascent-group">
                <legend>TOPIK I</legend>
                <div className="goal-ascent-steps">
                  {topikGoals.filter((item) => item.exam === "TOPIK I").map((item) => (
                    <button
                      type="button"
                      key={item.level}
                      aria-pressed={goal.level === item.level}
                      className={goal.level === item.level ? "active" : undefined}
                      onClick={() => setActiveLevel(item.level)}
                    >
                      <b>{item.level}</b>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="goal-ascent-group">
                <legend>TOPIK II</legend>
                <div className="goal-ascent-steps">
                  {topikGoals.filter((item) => item.exam === "TOPIK II").map((item) => (
                    <button
                      type="button"
                      key={item.level}
                      aria-pressed={goal.level === item.level}
                      className={goal.level === item.level ? "active" : undefined}
                      onClick={() => setActiveLevel(item.level)}
                    >
                      <b>{item.level}</b>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <section className="goal-ticket" aria-live="polite">
              <div className="goal-ticket-stamp" aria-hidden="true">
                <span>급</span>
                <b>{goal.level}</b>
              </div>
              <div className="goal-ticket-copy">
                <span>{goal.exam}</span>
                <h3>Mục tiêu cấp {goal.level}</h3>
                <p>{goal.focus}</p>
              </div>
              <dl>
                <div>
                  <dt>{goal.passScore}</dt>
                  <dd>Điểm đạt</dd>
                </div>
                <div>
                  <dt>{goal.safeScore}</dt>
                  <dd>Mục tiêu an toàn</dd>
                </div>
              </dl>
            </section>

            <div className="goal-skill-track">
              {goal.skills.map((skill) => <SkillTarget key={skill.key} skill={skill} />)}
            </div>

            <p className="goal-guide-note">Số câu là mục tiêu ôn tập ước tính. Kết quả TOPIK được xác định theo tổng điểm, không yêu cầu đậu riêng từng kỹ năng.</p>
            <footer>
              <Link href="/study" onClick={() => dialogRef.current?.close()}>
                Xem lộ trình học <ArrowRight aria-hidden="true" />
              </Link>
            </footer>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
