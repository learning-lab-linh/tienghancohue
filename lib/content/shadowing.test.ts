import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  usesEntities: vi.fn(() => true),
  hydrateLesson: vi.fn(),
}));

vi.mock("./entities-store", () => ({ usesEntities: mocks.usesEntities }));
vi.mock("./entities-reader", () => ({ hydrateLesson: mocks.hydrateLesson }));

import { getShadowingPlaylist } from "./shadowing";
import { rememberFirestoreQuota, resetFirestoreQuotaBackoff } from "./firestore-errors";
import type { Lesson } from "@/app/study/shadowing/lesson-catalog";

const local = { id: "our-sticky-love-e01", sentences: [{ start: 0, end: 1, korean: "안녕", vietnamese: "Chào" }], wordTimes: [[{ start: 0, end: 1 }]] } as unknown as Lesson;
const hydrated = { ...local, sentences: [{ start: 0, end: 2, korean: "안녕", vietnamese: "Xin chào" }] } as unknown as Lesson;

beforeEach(() => {
  vi.clearAllMocks();
  resetFirestoreQuotaBackoff();
  mocks.usesEntities.mockReturnValue(true);
});

afterEach(() => vi.unstubAllEnvs());

it("hydrates captions from R2 when Firestore entities are available", async () => {
  mocks.hydrateLesson.mockResolvedValue(hydrated);
  await expect(getShadowingPlaylist([local])).resolves.toEqual([hydrated]);
});

it("keeps local captions while Firestore quota backoff is active", async () => {
  rememberFirestoreQuota(60_000);
  await expect(getShadowingPlaylist([local])).resolves.toEqual([local]);
  expect(mocks.hydrateLesson).not.toHaveBeenCalled();
});

it("falls back to local captions if hydrating hits Firestore quota", async () => {
  mocks.hydrateLesson.mockRejectedValue(Object.assign(new Error("Quota exceeded."), { code: 8 }));
  await expect(getShadowingPlaylist([local])).resolves.toEqual([local]);
});
