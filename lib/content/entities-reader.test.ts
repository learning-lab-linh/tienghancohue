import { beforeEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const mocks = vi.hoisted(() => ({
  readEntities: vi.fn(),
  readEntity: vi.fn(),
  usesEntities: vi.fn(() => true),
  loadLessonCaptionBundle: vi.fn(),
  captionBundlePath: (id: string) => `/shadowing/captions/${id}.json`,
}));
vi.mock("./entities-store", () => ({ readEntities: mocks.readEntities, readEntity: mocks.readEntity, usesEntities: mocks.usesEntities }));
vi.mock("./caption-bundle", () => ({ loadLessonCaptionBundle: mocks.loadLessonCaptionBundle, captionBundlePath: mocks.captionBundlePath }));
import { getExamCatalog, readEntityExam, readLessonCatalog, hydrateLesson } from "./entities-reader";
import { resetFirestoreQuotaBackoff } from "./firestore-errors";
import type { Lesson } from "@/app/study/shadowing/lesson-catalog";
beforeEach(() => {
  vi.clearAllMocks();
  resetFirestoreQuotaBackoff();
});

it("discovers newly added exam sections from Firestore", async () => {
  mocks.readEntities.mockResolvedValue([{ id: "200-topik-i-reading", data: { examId: "200", year: 2026, level: "TOPIK I", section: "reading", questionCount: 1 } }, { id: "empty", data: { examId: "201", year: 2026, questionCount: 0 } }]);
  expect(await getExamCatalog()).toEqual([{ id: "200", year: 2026, sections: ["topik-i-reading"] }]);
});
it("falls back to the local exam registry when Firestore quota is exceeded", async () => {
  mocks.readEntities.mockRejectedValue(Object.assign(new Error("Quota exceeded."), { code: 8, details: [] }));
  const catalog = await getExamCatalog();
  expect(catalog.length).toBeGreaterThan(0);
  expect(catalog.some((exam) => exam.id === "102" && exam.year === 2025)).toBe(true);
  expect(catalog[0].sections).toEqual(expect.arrayContaining(["topik-i-reading", "topik-ii-listening"]));
  mocks.readEntities.mockClear();
  await getExamCatalog();
  expect(mocks.readEntities).not.toHaveBeenCalled();
});
it("keeps answer slots aligned after deleting a middle question", async () => {
  mocks.readEntity.mockResolvedValue({ data: { audio: "/exams/test.mp3" } });
  mocks.readEntities.mockResolvedValue([{ data: { num: 3, question: "Third", points: 2, answer: 4 } }, { data: { num: 1, question: "First", points: 2, answer: 2 } }]);
  const result = await readEntityExam("200", "TOPIK I", "reading");
  expect(result.questions.map(q => q.num)).toEqual([1, 2]);
  expect(result.answers).toEqual({ "1": 2, "2": 4 });
  expect(result.audio).toBe("/exams/test.mp3");
});
it("omits lessons belonging to removed films and does not load captions for browsing", async () => {
  mocks.readEntities.mockImplementation(async ({ kind }) => kind === "films" ? [] : [{ id: "episode", data: { category: "film", filmId: "removed", title: "Episode" } }, { id: "short", data: { category: "short", title: "Short", captionCount: 2, captions: "/shadowing/captions/short.json" } }]);
  const lessons = await readLessonCatalog();
  expect(lessons.map(l => l.id)).toEqual(["short"]);
  expect(lessons[0].sentenceCount).toBe(2);
  expect(lessons[0].captions).toBe("/shadowing/captions/short.json");
  expect(mocks.readEntities.mock.calls.map(([scope]) => scope.kind)).toEqual(["lessons", "films"]);
});
it("hydrates playback captions from R2 only", async () => {
  mocks.readEntity.mockResolvedValue({ data: { captions: "/shadowing/captions/episode.json" } });
  mocks.loadLessonCaptionBundle.mockResolvedValue({
    sentences: [{ start: 0, end: 1, korean: "안녕", vietnamese: "Chào" }],
    wordTimes: [[{ start: 0, end: 1 }]],
  });
  const lesson = await hydrateLesson({ id: "episode", sentences: [], wordTimes: [] } as unknown as Lesson);
  expect(lesson.sentences).toEqual([{ start: 0, end: 1, korean: "안녕", vietnamese: "Chào" }]);
  expect(lesson.captions).toBe("/shadowing/captions/episode.json");
  expect(mocks.readEntities).not.toHaveBeenCalled();
  expect(mocks.loadLessonCaptionBundle).toHaveBeenCalledWith("episode");
});
it("does not expose captions through a deleted parent", async () => {
  mocks.readEntity.mockResolvedValueOnce({ data: { filmId: "removed" } }).mockResolvedValueOnce(null);
  await expect(hydrateLesson({ id: "episode" } as Lesson)).rejects.toThrow("Lesson not found");
  expect(mocks.loadLessonCaptionBundle).not.toHaveBeenCalled();
});
