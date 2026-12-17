import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const verify = vi.hoisted(() => vi.fn());
vi.mock("firebase-admin/app", () => ({ getApps: () => [{ name: "topik-admin" }], initializeApp: vi.fn(), cert: vi.fn(), applicationDefault: vi.fn() }));
vi.mock("firebase-admin/auth", () => ({ getAuth: () => ({ verifyIdToken: verify }) }));
import { body, failure, requireAdmin } from "./server";
import { defaultAdminEmails } from "../admin-access";
describe("admin API authorization", () => {
  beforeEach(() => verify.mockReset());
  const request = () => new Request("https://example.test/api/admin", { headers: { authorization: "Bearer test-token" } });
  it("rejects unauthenticated requests before accessing data", async () => {
    await expect(requireAdmin(new Request("https://example.test"))).rejects.toMatchObject({ status: 401 });
    expect(verify).not.toHaveBeenCalled();
  });
  it("rejects revoked tokens and ordinary users", async () => {
    verify.mockRejectedValueOnce(new Error("revoked"));
    await expect(requireAdmin(request())).rejects.toMatchObject({ status: 401 });
    verify.mockResolvedValueOnce({ uid: "student", email: "student@example.test", email_verified: true });
    await expect(requireAdmin(request())).rejects.toMatchObject({ status: 403 });
  });
  it("requires a verified admin and checks token revocation", async () => {
    verify.mockResolvedValueOnce({ uid: "a", email: defaultAdminEmails[0], email_verified: false });
    await expect(requireAdmin(request())).rejects.toMatchObject({ status: 403 });
    verify.mockResolvedValueOnce({ uid: "a", email: defaultAdminEmails[0], email_verified: true });
    await expect(requireAdmin(request())).resolves.toMatchObject({ uid: "a" });
    expect(verify).toHaveBeenLastCalledWith("test-token", true);
  });
  it("does not expose internal errors", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = failure(new Error("PRIVATE KEY / sensitive"));
    expect(await response.text()).not.toContain("PRIVATE KEY");
    expect(response.headers.get("cache-control")).toContain("no-store");
    log.mockRestore();
  });
  it("rejects invalid and oversized JSON", async () => {
    const make = (s: string) => new Request("https://example.test", { method: "POST", headers: { "content-type": "application/json" }, body: s });
    await expect(body(make("{"))).rejects.toMatchObject({ status: 400 });
    await expect(body(make('"' + "x".repeat(900001) + '"'))).rejects.toMatchObject({ status: 413 });
  });
});
