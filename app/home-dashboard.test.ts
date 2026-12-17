import { describe, expect, it } from "vitest";
import { consecutiveActivityDays, dailyGoalPercent, dailyPictureLesson } from "./home-dashboard";
import type { PublicPictureLesson } from "./study/pictures/model";

const lessons = [{ id: "a" }, { id: "b" }, { id: "c" }] as PublicPictureLesson[];

describe("home dashboard helpers", () => {
  it("selects one deterministic daily picture for the same date", () => {
    const date = new Date(2026, 11, 1);
    expect(dailyPictureLesson(lessons, date)).toEqual(dailyPictureLesson(lessons, date));
    expect(dailyPictureLesson([], date)).toBeUndefined();
  });

  it("clamps daily goal progress to a safe percentage", () => {
    expect(dailyGoalPercent(15, 30)).toBe(50);
    expect(dailyGoalPercent(60, 30)).toBe(100);
    expect(dailyGoalPercent(15, 0)).toBe(0);
  });

  it("counts only consecutive days ending today", () => {
    const today = new Date(2026, 11, 1, 10).getTime();
    const yesterday = new Date(2026, 10, 30, 10).getTime();
    const older = new Date(2026, 10, 28, 10).getTime();
    expect(consecutiveActivityDays([today, yesterday, older], new Date(2026, 11, 1, 12))).toBe(2);
  });
});
