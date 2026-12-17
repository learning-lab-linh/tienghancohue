import { createHash } from "node:crypto";
import type { Lesson } from "@/app/study/shadowing/lesson-catalog";
import { entityCollection, type EntityData, type EntityKind, type EntityScope } from "./entities-model";

export type SeedEntity = EntityScope & { id: string; data: EntityData; position: number };
export const termId = (term: string) => createHash("sha256").update(term).digest("hex");
export const seedPath = (row: SeedEntity) => `${entityCollection(row)}/${row.id}`;

export function normalizeDataset(key: string, value: unknown, examYears: Record<string, number>): SeedEntity[] {
  const output: SeedEntity[] = [];
  const add = (kind: EntityKind, id: string, data: EntityData, position = 0, parent?: string) => {
    output.push({ kind, id, data: JSON.parse(JSON.stringify(data)), position, ...(parent ? { parent } : {}) });
  };
  const exam = /^exams\/(\d+)\/(topik-i|topik-ii)-(reading|listening)$/.exec(key);
  if (exam) {
    const [, examId, levelSlug, section] = exam;
    const parent = `${examId}-${levelSlug}-${section}`;
    const data = value as { questions: EntityData[]; answers: Record<string, number> };
    add("exams", parent, { examId, level: levelSlug === "topik-i" ? "TOPIK I" : "TOPIK II", section, year: examYears[examId], title: `Đề ${examId} · ${levelSlug} · ${section}`, questionCount: data.questions.length });
    data.questions.forEach((q, index) => add("questions", `q${String(q.num).padStart(3, "0")}`, { ...q, answer: data.answers[String(q.num)] }, index, parent));
  } else if (key === "study/shadowing/lessons") {
    const films = new Set<string>();
    (value as Lesson[]).forEach((lesson, position) => {
      if (lesson.filmId && !films.has(lesson.filmId)) {
        add("films", lesson.filmId, { title: lesson.filmTitle ?? lesson.title, poster: lesson.filmPoster ?? lesson.poster }, position);
        films.add(lesson.filmId);
      }
      const { sentences, wordTimes, ...metadata } = lesson;
      add("lessons", lesson.id, {
        ...metadata,
        captionCount: sentences.length,
        captions: `/shadowing/captions/${lesson.id}.json`,
      }, position);
      // Caption text lives on R2 only; normalize never seeds learningLessons/.../captions docs.
      void wordTimes;
    });
  } else if (key === "vocabulary-vi") {
    Object.entries(value as Record<string, EntityData | null>).forEach(([term, entry], position) => add("vocabulary", termId(term), entry ? { ...entry, term } : { term, unavailable: true }, position));
  } else if (key === "hanja-2236") {
    (value as { entries: EntityData[] }).entries.forEach((entry, index) => add("hanja", `h${entry.index}`, entry, index));
  } else {
    const kinds: Record<string, EntityKind> = { "study/games/antonym-pairs": "antonyms", "study/games/grammar-synonyms": "synonyms", "study/grammar-games/grammar-patterns": "grammar" };
    const kind = kinds[key];
    if (kind) (value as EntityData[]).forEach((entry, index) => add(kind, kind === "grammar" ? `g${entry.id}` : termId(String(entry.term)), entry, index));
  }
  return output;
}
