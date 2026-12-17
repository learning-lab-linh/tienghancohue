import { afterEach, describe, expect, it, vi } from "vitest";
import { encodeContent } from "./codec";
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
const db = vi.hoisted(() => ({ collection: vi.fn(), getAll: vi.fn() }));
vi.mock("../admin/server", () => ({ adminDb: () => db }));
import { getExam, readContent } from "./repository";

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("learning repository", () => {
  it("keeps local development functional without credentials", async () => {
    vi.stubEnv("CONTENT_SOURCE", "local");
    const exam = await getExam("102", "TOPIK I", "읽기");
    expect(exam.questions).toHaveLength(40);
    expect(db.collection).not.toHaveBeenCalled();
  });
  it("reads the published version from Firestore", async () => {
    vi.stubEnv("CONTENT_SOURCE", "firestore");
    const value = { questions: [{ num: 1, points: 2 }], answers: { 1: 3 } };
    const encoded = encodeContent(value);
    const ref = { get: vi.fn().mockResolvedValue({ data: () => ({ key: "exams/102/topik-i-reading", schemaVersion: 1, version: encoded.version, chunkCount: 1 }) }), collection: vi.fn().mockReturnValue({ doc: vi.fn().mockReturnValue("chunk") }) };
    db.collection.mockReturnValue({ doc: vi.fn().mockReturnValue(ref) });
    db.getAll.mockResolvedValue(encoded.chunks.map(payload => ({ data: () => ({ payload }) })));
    expect(await getExam("102", "TOPIK I", "읽기")).toEqual(value);
  });
  it("fails visibly when Firestore data is missing instead of silently using old files", async () => {
    vi.stubEnv("CONTENT_SOURCE", "firestore");
    db.collection.mockReturnValue({ doc: () => ({ get: async () => ({ data: () => undefined }) }) });
    await expect(readContent("vocabulary-vi")).rejects.toThrow("Missing or invalid content");
  });
  it("rejects invalid selectors before accessing storage", () => {
    expect(() => getExam("../secrets", "TOPIK I", "읽기")).toThrow();
    expect(() => getExam("102", "unknown", "읽기")).toThrow();
  });
});
