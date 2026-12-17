import { describe, expect, it } from "vitest";
import { buildSupportReport } from "./support-reports";

describe("support report payload", () => {
  it("clamps fields so Firestore rules can accept the write", () => {
    const report = buildSupportReport(
      {
        uid: "user-1",
        email: `${"a".repeat(400)}@mail.com`,
        displayName: "A".repeat(200),
      },
      "bug",
      "  Ảnh câu 53 không hiện trên đề 102.  ",
      `/${"x".repeat(600)}`,
    );

    expect(report.uid).toBe("user-1");
    expect(report.email).toHaveLength(320);
    expect(report.displayName).toHaveLength(120);
    expect(report.message).toBe("Ảnh câu 53 không hiện trên đề 102.");
    expect(report.pagePath).toHaveLength(500);
    expect(report.status).toBe("new");
    expect(report.category).toBe("bug");
  });
});
