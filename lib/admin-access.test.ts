import { describe, expect, it } from "vitest";
import { defaultAdminEmails, isAdminAccount } from "./admin-access";
import { filterSupportInbox, parseSupportReport } from "./support-reports";

describe("admin access", () => {
  it("only accepts a verified admin email", () => {
    expect(isAdminAccount({ email: defaultAdminEmails[0], emailVerified: true })).toBe(true);
    expect(isAdminAccount({ email: defaultAdminEmails[0]?.toUpperCase(), emailVerified: true })).toBe(true);
    expect(isAdminAccount({ email: defaultAdminEmails[0], emailVerified: false })).toBe(false);
    expect(isAdminAccount({ email: "student@example.com", emailVerified: true })).toBe(false);
    expect(isAdminAccount(null)).toBe(false);
  });
});

describe("support inbox data", () => {
  it("parses a Firestore report and ignores broken documents", () => {
    const report = parseSupportReport("msg-1", {
      uid: "user-1",
      email: "hoc@example.com",
      displayName: "Học viên",
      category: "bug",
      message: "Ảnh câu 53 không hiện.",
      pagePath: "/study/flashcards",
      status: "new",
      createdAt: { toMillis: () => 1_700_000_000_000 },
    });

    expect(report).toEqual({
      id: "msg-1",
      uid: "user-1",
      email: "hoc@example.com",
      displayName: "Học viên",
      category: "bug",
      message: "Ảnh câu 53 không hiện.",
      pagePath: "/study/flashcards",
      status: "new",
      createdAt: 1_700_000_000_000,
    });
    expect(parseSupportReport("bad", { category: "bug" })).toBeUndefined();
  });

  it("filters the inbox by category and status", () => {
    const items = [
      parseSupportReport("1", {
        uid: "a", email: "a@x.com", displayName: "A", category: "bug", message: "Lỗi ảnh.", pagePath: "/", status: "new", createdAt: 2,
      })!,
      parseSupportReport("2", {
        uid: "b", email: "b@x.com", displayName: "B", category: "support", message: "Cần giúp.", pagePath: "/", status: "reviewed", createdAt: 1,
      })!,
    ];

    expect(filterSupportInbox(items, "bug", "all").map((item) => item.id)).toEqual(["1"]);
    expect(filterSupportInbox(items, "all", "reviewed").map((item) => item.id)).toEqual(["2"]);
  });
});

