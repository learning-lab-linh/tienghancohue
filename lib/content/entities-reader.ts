import "server-only";
import type { Lesson } from "@/app/study/shadowing/lesson-catalog";
import { exams } from "@/app/exam-registry";
import { isFirestoreQuotaError, firestoreQuotaBackoffActive, rememberFirestoreQuota } from "./firestore-errors";
import { readEntities, readEntity, usesEntities } from "./entities-store";
import { examDocumentId, type EntityData, type EntityKind, type ExamCatalogEntry } from "./entities-model";
import { isAdminConfigError } from "../admin/model";

function localExamCatalog(): ExamCatalogEntry[] {
  return exams.map(exam => ({
    ...exam,
    sections: "sections" in exam ? [...exam.sections] : ["topik-i-reading", "topik-i-listening", "topik-ii-reading", "topik-ii-listening"],
  }));
}

export async function getExamCatalog(): Promise<ExamCatalogEntry[]> {
  if (!usesEntities() || firestoreQuotaBackoffActive()) return localExamCatalog();
  try {
    const result = new Map<string, ExamCatalogEntry>();
    for (const { data } of await readEntities({ kind: "exams" })) {
      if (!Number(data.questionCount)) continue;
      const id = String(data.examId);
      const entry = result.get(id) ?? { id, year: Number(data.year), sections: [] };
      entry.sections.push(`${data.level === "TOPIK I" ? "topik-i" : "topik-ii"}-${data.section}`);
      result.set(id, entry);
    }
    return [...result.values()].sort((a, b) => b.year - a.year || Number(b.id) - Number(a.id));
  } catch (error) {
    if (isAdminConfigError(error)) {
      console.warn("Firebase Admin is not configured; serving the local exam catalog");
      return localExamCatalog();
    }
    if (!isFirestoreQuotaError(error)) throw error;
    rememberFirestoreQuota();
    console.error("Firestore quota exceeded; serving local exam catalog");
    return localExamCatalog();
  }
}

export async function readEntityExam(examId: string, level: string, section: string) {
  const parent = examDocumentId(examId, level, section);
  const exam = await readEntity({ kind: "exams" }, parent);
  if (!exam) throw new Error("Exam not found");
  const rows = (await readEntities({ kind: "questions", parent })).sort((a, b) => Number(a.data.num) - Number(b.data.num));
  // The player uses sequential answer slots even if an editor removed a question.
  const questions = rows.map(({ data }, index) => {
    const { answer: _answer, ...question } = data;
    void _answer;
    return { ...question, num: index + 1 };
  });
  return { ...(exam.data.audio ? { audio: String(exam.data.audio) } : {}), questions, answers: Object.fromEntries(rows.map((row, index) => [String(index + 1), row.data.answer])) };
}

export async function readLessonCatalog(): Promise<Lesson[]> {
  const [lessons, films] = await Promise.all([readEntities({ kind: "lessons" }), readEntities({ kind: "films" })]);
  const byId = new Map(films.map(film => [film.id, film.data]));
  return lessons.flatMap(({ id, data }) => {
    const film = data.filmId ? byId.get(String(data.filmId)) : undefined;
    if (data.category === "film" && !film) return [];
    return [{ ...data, id, ...(film ? { filmTitle: film.title, filmPoster: film.poster } : {}), source: data.source || data.media, sourceLabel: data.sourceLabel || "", timingNote: data.timingNote || "", sentenceCount: Number(data.captionCount ?? 0), ...(data.captions ? { captions: String(data.captions) } : {}), sentences: [], wordTimes: [] } as unknown as Lesson];
  });
}

export async function hydrateLesson(lesson: Lesson): Promise<Lesson> {
  const root = await readEntity({ kind: "lessons" }, lesson.id);
  if (!root || (root.data.filmId && !await readEntity({ kind: "films" }, String(root.data.filmId)))) throw new Error("Lesson not found");
  const { captionBundlePath, loadLessonCaptionBundle } = await import("./caption-bundle");
  const captionsPath = typeof root.data.captions === "string" ? root.data.captions : captionBundlePath(lesson.id);
  const bundle = await loadLessonCaptionBundle(lesson.id);
  return {
    ...lesson,
    captions: captionsPath,
    sentences: bundle.sentences,
    wordTimes: bundle.wordTimes,
  };
}

export async function readEntityDataset(key: string): Promise<unknown> {
  const exam = /^exams\/(\d+)\/(topik-i|topik-ii)-(reading|listening)$/.exec(key);
  if (exam) return readEntityExam(exam[1], exam[2] === "topik-i" ? "TOPIK I" : "TOPIK II", exam[3]);
  if (key === "study/shadowing/lessons") return readLessonCatalog();
  if (key === "vocabulary-vi") {
    return Object.fromEntries((await readEntities({ kind: "vocabulary" })).map(({ data }) => {
      const { term, unavailable, ...value } = data;
      return [String(term), unavailable ? null : value];
    }));
  }
  if (key === "hanja-2236") return { entries: (await readEntities({ kind: "hanja" })).map(row => row.data) };
  const kinds: Record<string, EntityKind> = { "study/games/antonym-pairs": "antonyms", "study/games/grammar-synonyms": "synonyms", "study/grammar-games/grammar-patterns": "grammar" };
  if (kinds[key]) return (await readEntities({ kind: kinds[key] })).map(row => row.data as EntityData);
  throw new Error(`Unsupported entity dataset: ${key}`);
}

export async function hasExamSection(id: string, level: string, section: string) {
  const { examHasSection } = await import("./entities-model");
  return (await getExamCatalog()).some(exam => exam.id === id && examHasSection(exam, level, section));
}
