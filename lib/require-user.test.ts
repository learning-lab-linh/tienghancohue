import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const verify = vi.hoisted(() => vi.fn());
vi.mock("firebase-admin/app", () => ({ getApps: () => [{ name: "topik-admin" }], initializeApp: vi.fn(), cert: vi.fn(), applicationDefault: vi.fn() }));
vi.mock("firebase-admin/auth", () => ({ getAuth: () => ({ verifyIdToken: verify }) }));

import { requireUser } from "./require-user";

describe("requireUser", () => {
  beforeEach(() => verify.mockReset());
  it("rejects missing and revoked tokens", async () => {
    await expect(requireUser(new Request("https://example.test"))).rejects.toMatchObject({ status: 401 });
    expect(verify).not.toHaveBeenCalled();
    verify.mockRejectedValueOnce(new Error("revoked"));
    await expect(requireUser(new Request("https://example.test", { headers: { authorization: "Bearer stale" } }))).rejects.toMatchObject({ status: 401 });
  });
  it("accepts any verified Firebase user", async () => {
    verify.mockResolvedValueOnce({ uid: "student-1", email: "a@example.test", email_verified: false });
    await expect(requireUser(new Request("https://example.test", { headers: { authorization: "Bearer ok" } }))).resolves.toMatchObject({ uid: "student-1" });
    expect(verify).toHaveBeenCalledWith("ok", true);
  });
});
