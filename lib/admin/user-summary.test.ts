import { afterEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("./server", () => ({ adminAuth: vi.fn() }));
import { createUserSummaryLoader } from "./user-summary";

afterEach(() => vi.useRealTimers());

it("counts all pages, including disabled accounts, without returning personal data", async () => {
  const listUsers = vi.fn().mockResolvedValueOnce({ users: Array.from({ length: 1000 }, () => ({ email: "private@example.com" })), pageToken: "next" })
    .mockResolvedValueOnce({ users: [{ disabled: true }, {}] });
  const report = await createUserSummaryLoader({ listUsers })();
  expect(report.total).toBe(1002);
  expect(listUsers.mock.calls).toEqual([[1000, undefined], [1000, "next"]]);
  expect(Object.keys(report).sort()).toEqual(["total", "updatedAt"]);
});

it("returns zero for an empty Auth project", async () => {
  const load = createUserSummaryLoader({ listUsers: vi.fn().mockResolvedValue({ users: [] }) });
  expect((await load()).total).toBe(0);
});

it("shares in-flight work and expires the cache after 60 seconds", async () => {
  vi.useFakeTimers();
  const listUsers = vi.fn().mockResolvedValue({ users: [{}] });
  const load = createUserSummaryLoader({ listUsers });
  await Promise.all([load(), load()]);
  await load();
  expect(listUsers).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(60001);
  await load();
  expect(listUsers).toHaveBeenCalledTimes(2);
});

it("does not cache a partial count when a later page fails", async () => {
  const listUsers = vi.fn().mockResolvedValueOnce({ users: [{}], pageToken: "next" }).mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ users: [{}, {}] });
  const load = createUserSummaryLoader({ listUsers });
  await expect(load()).rejects.toThrow("offline");
  expect((await load()).total).toBe(2);
});
