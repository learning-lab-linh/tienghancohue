import { describe, expect, it } from "vitest";
import {
  advanceGlobalWritingGradeQuota,
  advanceUserWritingGradeQuota,
  writingGradeGlobalDailyLimit,
  writingGradeUserDailyLimit,
} from "./writing-grade-quota";

const beforeMidnightInSeoul = Date.parse("2026-11-02T14:59:00.000Z");
const afterMidnightInSeoul = Date.parse("2026-11-02T15:01:00.000Z");

describe("daily writing grade quota", () => {
  it("starts and increments a learner's daily allowance", () => {
    expect(advanceUserWritingGradeQuota(undefined, beforeMidnightInSeoul)).toEqual({
      count: 1,
      dayKey: "2026-11-02",
      updatedAt: beforeMidnightInSeoul,
    });
    expect(advanceUserWritingGradeQuota(
      { count: 1, dayKey: "2026-11-02" },
      beforeMidnightInSeoul,
    )).toEqual({
      count: 2,
      dayKey: "2026-11-02",
      updatedAt: beforeMidnightInSeoul,
    });
  });

  it("resets the learner allowance at midnight in Seoul", () => {
    expect(advanceUserWritingGradeQuota(
      { count: writingGradeUserDailyLimit, dayKey: "2026-11-02" },
      afterMidnightInSeoul,
    )).toEqual({
      count: 1,
      dayKey: "2026-11-03",
      updatedAt: afterMidnightInSeoul,
    });
  });

  it("rejects a learner's fourth grade on the same day", () => {
    expect(() => advanceUserWritingGradeQuota(
      { count: writingGradeUserDailyLimit, dayKey: "2026-11-02" },
      beforeMidnightInSeoul,
    )).toThrow("3 lượt chấm miễn phí hôm nay");
  });

  it("rejects the site-wide 101st grade on the same day", () => {
    expect(() => advanceGlobalWritingGradeQuota(
      { count: writingGradeGlobalDailyLimit, dayKey: "2026-11-02" },
      beforeMidnightInSeoul,
    )).toThrow("đã dùng hết lượt chấm miễn phí hôm nay");
  });

  it("resets malformed legacy quota records safely", () => {
    expect(advanceUserWritingGradeQuota(
      { count: 4, windowStartedAt: 1_000 },
      beforeMidnightInSeoul,
    )).toEqual({
      count: 1,
      dayKey: "2026-11-02",
      updatedAt: beforeMidnightInSeoul,
    });
  });
});
