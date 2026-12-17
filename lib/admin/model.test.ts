import { describe, expect, it } from "vitest";
import { analyticsAudience, csv, dateRange, pageEngagement, previousRange, summarizeAttempts, validateContent } from "./model";

describe("report boundaries", () => {
  it("uses inclusive Korean calendar dates and an exclusive end instant", () => {
    expect(dateRange("2026-01-01", "2026-01-02")).toMatchObject({
      from: Date.parse("2025-12-31T15:00:00Z"), to: Date.parse("2026-01-02T15:00:00Z"), days: 2,
    });
    expect(previousRange(dateRange("2026-01-01", "2026-01-02"))).toEqual({ start: "2025-12-30", end: "2025-12-31" });
  });
  it("rejects impossible, reversed and expensive ranges", () => {
    for (const [start, end] of [["2026-02-30", "2026-03-01"], ["2026-02-02", "2026-02-01"], ["2024-01-01", "2026-01-01"]]) {
      expect(() => dateRange(start, end)).toThrow();
    }
  });
  it("counts repeat attempts separately from learners and excludes invalid scores", () => {
    const summary = summarizeAttempts([
      { uid: "a", examId: "102", level: "TOPIK I", section: "읽기", score: 40, at: 1 },
      { uid: "a", examId: "102", level: "TOPIK I", section: "읽기", score: 80, at: 2 },
      { uid: "b", examId: "96", level: "TOPIK II", section: "듣기", score: 100, at: 3 },
      { uid: "c", score: NaN },
    ]);
    expect(summary).toMatchObject({ count: 3, learners: 2, average: 73.3, invalid: 1 });
    expect(summary.distribution.map((v) => v.count)).toEqual([0, 0, 1, 0, 2]);
  });
  it("escapes formulas, newlines and quotes in CSV", () => {
    expect(csv([[" =HYPERLINK(1)", 'a"b', "a\nb", -4]])).toBe('\ufeff"\' =HYPERLINK(1)","a""b","a\nb","\'-4"');
  });
});

describe("analytics visitor behavior", () => {
  it("separates new and returning GA4 users", () => {
    expect(analyticsAudience([
      { name: "new", views: 12, users: 8, sessions: 9 },
      { name: "returning", views: 19, users: 5, sessions: 7 },
      { name: "(not set)", views: 1, users: 1, sessions: 1 },
    ])).toEqual({ newUsers: 8, returningUsers: 5 });
  });

  it("calculates repeat views and views per visitor for a page", () => {
    expect(pageEngagement({ name: "/start", views: 7, users: 3, sessions: 4 }))
      .toEqual({ repeatViews: 4, viewsPerUser: 2.3 });
    expect(pageEngagement({ name: "/empty", views: 0, users: 0, sessions: 0 }))
      .toEqual({ repeatViews: 0, viewsPerUser: 0 });
  });
});

describe("content validation", () => {
  const item = { title: "Bài học", kind: "vocabulary", body: "학교: trường học", url: "", status: "draft" };
  it("rejects executable URLs, oversized data and unknown kinds", () => {
    expect(() => validateContent({ ...item, url: "javascript:alert(1)" })).toThrow();
    expect(() => validateContent({ ...item, kind: "admin" })).toThrow();
    expect(() => validateContent({ ...item, body: "a".repeat(300001) })).toThrow();
  });
  it("returns only allowed data", () => {
    expect(validateContent({ ...item, actor: "forged", title: " Bài học " })).toEqual(item);
  });
});
