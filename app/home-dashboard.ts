import type { PublicPictureLesson } from "./study/pictures/model";

export const dashboardGoalKey = "topik:dashboard-goal:v1";
export const dashboardDailyGoalKey = "topik:dashboard-daily-goal:v1";

export function dailyPictureIndex(lessons: readonly PublicPictureLesson[], date = new Date()) {
  if (!lessons.length) return -1;
  const day = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  const hash = [...day].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return hash % lessons.length;
}

export function dailyPictureLesson(lessons: readonly PublicPictureLesson[], date = new Date()) {
  const index = dailyPictureIndex(lessons, date);
  return index < 0 ? undefined : lessons[index];
}

export function dailyGoalPercent(minutes: number, goalMinutes: number) {
  if (!Number.isFinite(minutes) || !Number.isFinite(goalMinutes) || goalMinutes <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((minutes / goalMinutes) * 100)));
}

export function consecutiveActivityDays(timestamps: readonly number[], now = new Date()) {
  const activeDays = new Set(timestamps.filter((timestamp) => Number.isFinite(timestamp)).map((timestamp) => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  }));
  let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let streak = 0;
  while (activeDays.has(`${cursor.getFullYear()}-${cursor.getMonth() + 1}-${cursor.getDate()}`)) {
    streak += 1;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  return streak;
}
