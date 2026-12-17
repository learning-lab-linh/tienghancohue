export const writingGradeUserDailyLimit = 3;
export const writingGradeGlobalDailyLimit = 100;

export type WritingGradeQuota = {
  count: number;
  dayKey: string;
  updatedAt: number;
};

export class WritingGradeQuotaError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

const seoulDayFormatter = new Intl.DateTimeFormat("en", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "Asia/Seoul",
  year: "numeric",
});

function writingGradeDayKey(now: number) {
  const parts = Object.fromEntries(
    seoulDayFormatter.formatToParts(now).map(part => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function advanceDailyQuota(
  value: unknown,
  limit: number,
  exhaustedMessage: string,
  now: number,
): WritingGradeQuota {
  const dayKey = writingGradeDayKey(now);
  const isCurrent = isRecord(value)
    && Number.isInteger(value.count)
    && Number(value.count) >= 0
    && value.dayKey === dayKey;

  if (!isCurrent) return { count: 1, dayKey, updatedAt: now };
  if (Number(value.count) >= limit) throw new WritingGradeQuotaError(exhaustedMessage);
  return {
    count: Number(value.count) + 1,
    dayKey,
    updatedAt: now,
  };
}

export function advanceUserWritingGradeQuota(value: unknown, now = Date.now()) {
  return advanceDailyQuota(
    value,
    writingGradeUserDailyLimit,
    "Bạn đã dùng hết 3 lượt chấm miễn phí hôm nay. Hãy quay lại vào ngày mai.",
    now,
  );
}

export function advanceGlobalWritingGradeQuota(value: unknown, now = Date.now()) {
  return advanceDailyQuota(
    value,
    writingGradeGlobalDailyLimit,
    "Hệ thống đã dùng hết lượt chấm miễn phí hôm nay. Vui lòng quay lại vào ngày mai.",
    now,
  );
}
