import { describe, expect, it } from "vitest";
import { authEmailMessage, canSubmitEmailAuth, isValidLoginEmail } from "./auth-email";

describe("email login", () => {
  it("accepts a complete email and matching passwords before submit", () => {
    expect(isValidLoginEmail("linh@example.com")).toBe(true);
    expect(isValidLoginEmail("linh")).toBe(false);
    expect(canSubmitEmailAuth("linh@example.com", "secret1")).toBe(true);
    expect(canSubmitEmailAuth("linh@example.com", "123")).toBe(false);
    expect(canSubmitEmailAuth("linh@example.com", "secret1", "secret2", true)).toBe(false);
    expect(canSubmitEmailAuth("linh@example.com", "secret1", "secret1", true)).toBe(true);
  });

  it("maps Firebase email errors into short Vietnamese copy", () => {
    expect(authEmailMessage("auth/invalid-credential")).toBe("Email hoặc mật khẩu chưa đúng.");
    expect(authEmailMessage("auth/email-already-in-use")).toBe("Email này đã có tài khoản. Đăng nhập nhé.");
    expect(authEmailMessage("auth/weak-password")).toBe("Mật khẩu cần ít nhất 6 ký tự.");
  });
});
