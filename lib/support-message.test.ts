import { describe, expect, it } from "vitest";
import { supportMessageError } from "./support-message";

describe("support message validation", () => {
  it("requires a useful message", () => {
    expect(supportMessageError("   ")).toBe("Hãy nhập nội dung cần hỗ trợ.");
    expect(supportMessageError("Quá ngắn")).toBe("Nội dung cần ít nhất 10 ký tự.");
  });

  it("limits messages saved to Firebase", () => {
    expect(supportMessageError("a".repeat(2001))).toBe("Nội dung không được vượt quá 2.000 ký tự.");
  });

  it("accepts a concise support request", () => {
    expect(supportMessageError("Mình không mở được bài viết câu 53.")).toBeNull();
  });
});
