import { describe, expect, it } from "vitest";
import { normalizeDataset, seedPath } from "./entities-normalize";
import { entityCollection, validateEntity } from "./entities-model";
import exam from "@/app/data/exams/102/topik-i-reading.json";

describe("independent learning records", () => {
  it("splits an exam into its own metadata and independently editable questions", () => {
    const records = normalizeDataset("exams/102/topik-i-reading", exam, { "102": 2025 });
    expect(records).toHaveLength(exam.questions.length + 1);
    expect(seedPath(records[1])).toBe("learningExams/102-topik-i-reading/questions/q001");
    expect(records[1].data.answer).toBe(exam.answers["1"]);
    const edited = structuredClone(exam); edited.questions[0].question = "Changed";
    const next = normalizeDataset("exams/102/topik-i-reading", edited, { "102": 2025 });
    expect(next.filter((row, index) => JSON.stringify(row) !== JSON.stringify(records[index]))).toHaveLength(1);
  });
  it("stores only the R2 caption path on the lesson, never per-sentence Firestore docs", () => {
    const records = normalizeDataset("study/shadowing/lessons", [{ id: "episode", filmId: "film", title: "Episode", sentences: [{ start: 0, end: 2, korean: "안녕", vietnamese: "Chào" }], wordTimes: [[{ start: 0, end: 1 }]] }], {});
    expect(records.map(row => row.kind)).toEqual(["films", "lessons"]);
    expect(records[1].data).not.toHaveProperty("sentences");
    expect(records[1].data.captions).toBe("/shadowing/captions/episode.json");
    expect(records[1].data.captionCount).toBe(1);
  });
  it("preserves vocabulary IDs when meanings change", () => {
    const a = normalizeDataset("vocabulary-vi", { "학교": { meaning: "a" } }, {});
    const b = normalizeDataset("vocabulary-vi", { "학교": { meaning: "b" } }, {});
    expect(a[0].id).toBe(b[0].id);
  });
  it("rejects unsafe paths, binary media and invalid caption timing", () => {
    expect(() => entityCollection({ kind: "captions", parent: "../other" })).toThrow();
    expect(() => validateEntity("films", { title: "Film", poster: "data:image/png;base64,test" })).toThrow();
    expect(() => validateEntity("captions", { korean: "안녕", vietnamese: "", start: 4, end: 2 })).toThrow();
  });
});
