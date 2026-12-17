import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const state = vi.hoisted(() => ({ docs: new Map<string, Record<string, unknown>>(), writes: [] as string[], next: 0 }));
const captionBundle = vi.hoisted(() => ({
  getLessonCaptionEditor: vi.fn(),
  saveLessonCaptionBundle: vi.fn(),
}));
type Ref = { path: string; id: string; parent: ReturnType<typeof collection> };
function collection(path: string) {
  return { doc: (id = `audit-${++state.next}`): Ref => ({ path: `${path}/${id}`, id, parent: collection(path) }), where: (field: string, _op: string, value: unknown) => ({ path, field, value }) };
}
vi.mock("./server", () => ({ adminDb: () => ({ collection, runTransaction: async (run: (t: unknown) => Promise<unknown>) => {
  const writes: (() => void)[] = [];
  const result = await run({
    get: async (ref: Ref | { path: string; field: string; value: unknown }) => {
      if ("field" in ref) return { docs: [...state.docs].filter(([path, value]) => path.startsWith(`${ref.path}/`) && (value.data as Record<string, unknown>)?.num === ref.value).map(([path, data]) => ({ id: path.split("/").at(-1), data: () => structuredClone(data) })) };
      const data = state.docs.get(ref.path);
      return { exists: Boolean(data), data: () => data ? structuredClone(data) : undefined };
    },
    set: (ref: Ref, data: Record<string, unknown>) => writes.push(() => { state.docs.set(ref.path, structuredClone(data)); state.writes.push(ref.path); }),
    update: (ref: Ref, patch: Record<string, unknown>) => writes.push(() => {
      const data = structuredClone(state.docs.get(ref.path)!);
      for (const [key, value] of Object.entries(patch)) {
        if (key.startsWith("data.")) (data.data as Record<string, unknown>)[key.slice(5)] = value;
        else data[key] = value;
      }
      state.docs.set(ref.path, data); state.writes.push(ref.path);
    }),
  });
  writes.forEach(write => write()); return result;
} }) }));
vi.mock("../content/caption-bundle", () => captionBundle);
import { listLearningEntities, saveLearningEntity } from "./learning-content";

const record = (data: Record<string, unknown>) => ({ data, revision: 1, deleted: false, updatedAt: 1, position: 0 });
beforeEach(() => {
  state.docs.clear(); state.writes = []; state.next = 0;
  captionBundle.getLessonCaptionEditor.mockReset();
  captionBundle.saveLessonCaptionBundle.mockReset();
  state.docs.set("learningFilms/film", record({ title: "Film", poster: "/shadowing/poster.jpg" }));
  state.docs.set("learningLessons/lesson", record({ title: "Lesson", filmId: "film", captionCount: 1, captions: "/shadowing/captions/lesson.json" }));
});

describe("independent content editing", () => {
  it("routes caption edits to the R2 bundle instead of Firestore caption docs", async () => {
    captionBundle.saveLessonCaptionBundle.mockResolvedValue({
      item: { id: "lesson", revision: 2, data: { sentences: [], wordTimes: [] }, deleted: false, updatedAt: 2 },
      scope: { kind: "captions", parent: "lesson" },
    });
    await saveLearningEntity("admin", { kind: "captions", parent: "lesson", revision: 1, data: { sentences: [], wordTimes: [] } });
    expect(captionBundle.saveLessonCaptionBundle).toHaveBeenCalledWith("admin", "lesson", { sentences: [], wordTimes: [] }, 1);
    expect(state.writes).toEqual([]);
  });
  it("lists captions as one R2 bundle per lesson", async () => {
    captionBundle.getLessonCaptionEditor.mockResolvedValue({
      item: { id: "lesson", revision: 3, data: { sentences: [{ start: 0, end: 1, korean: "a", vietnamese: "b" }], wordTimes: [[]] }, deleted: false, updatedAt: 9 },
      sentenceCount: 1,
      path: "/shadowing/captions/lesson.json",
    });
    expect(await listLearningEntities({ kind: "captions", parent: "lesson" })).toEqual({
      items: [{ id: "lesson", title: "1 câu · phụ đề R2", revision: 3, updatedAt: 9 }],
      cursor: null,
    });
  });
  it("rejects stale film/lesson edits without writing anything", async () => {
    await expect(saveLearningEntity("admin", { kind: "films", id: "film", revision: 0, data: { title: "X", poster: "/shadowing/p.jpg" } })).rejects.toMatchObject({ status: 409 });
    expect(state.writes).toEqual([]);
  });
  it("deletes a film without touching R2 caption files", async () => {
    await saveLearningEntity("admin", { kind: "films", id: "film", revision: 1 }, true);
    expect(state.writes).toEqual(["learningFilms/film", "adminAudit/audit-1"]);
    expect(captionBundle.saveLessonCaptionBundle).not.toHaveBeenCalled();
  });
  it("rejects duplicate question numbers and keeps question counts server-controlled", async () => {
    const examId = "102-topik-i-reading";
    state.docs.set(`learningExams/${examId}`, record({ questionCount: 1 }));
    const data = { num: 1, question: "", options: ["A", "B", "C", "D"], answer: 2, points: 2 };
    state.docs.set(`learningExams/${examId}/questions/q1`, record(data));
    await expect(saveLearningEntity("admin", { kind: "questions", parent: examId, revision: 0, data })).rejects.toMatchObject({ status: 409 });
    expect(state.writes).toEqual([]);
  });
});
