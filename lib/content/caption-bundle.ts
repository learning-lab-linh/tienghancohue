import "server-only";
import { adminDb } from "../admin/server";
import { AdminError } from "../admin/model";
import { getR2ObjectText, putR2Object } from "../r2-server";
import { entityCollection, entityId, type EntityData, type LearningEntity } from "./entities-model";

export type CaptionSentence = { start: number; end: number; korean: string; vietnamese: string; romanization?: string };
export type CaptionWordTimes = Array<{ start: number; end: number }>;
export type CaptionBundle = { sentences: CaptionSentence[]; wordTimes: CaptionWordTimes[] };

export function captionBundleKey(lessonId: string) {
  return `shadowing/captions/${entityId(lessonId)}.json`;
}

export function captionBundlePath(lessonId: string) {
  return `/${captionBundleKey(lessonId)}`;
}

export function emptyCaptionBundle(): CaptionBundle {
  return { sentences: [], wordTimes: [] };
}

export function parseCaptionBundle(text: string): CaptionBundle {
  let raw: unknown;
  try { raw = JSON.parse(text); }
  catch { throw new AdminError(400, "JSON phụ đề không hợp lệ."); }
  return validateCaptionBundle(raw);
}

export function validateCaptionBundle(raw: unknown): CaptionBundle {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new AdminError(400, "Phụ đề cần object { sentences, wordTimes }.");
  const data = raw as Record<string, unknown>;
  if (!Array.isArray(data.sentences) || !Array.isArray(data.wordTimes)) throw new AdminError(400, "Phụ đề cần mảng sentences và wordTimes.");
  if (data.sentences.length !== data.wordTimes.length) throw new AdminError(400, "Số câu và số mảng mốc từ phải bằng nhau.");
  if (new TextEncoder().encode(JSON.stringify(data)).length > 8_000_000) throw new AdminError(400, "File phụ đề quá lớn.");
  const sentences: CaptionSentence[] = [];
  const wordTimes: CaptionWordTimes[] = [];
  for (let i = 0; i < data.sentences.length; i++) {
    const row = data.sentences[i];
    if (!row || typeof row !== "object" || Array.isArray(row)) throw new AdminError(400, `Câu ${i + 1} không hợp lệ.`);
    const sentence = row as Record<string, unknown>;
    const start = Number(sentence.start);
    const end = Number(sentence.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) throw new AdminError(400, `Câu ${i + 1} cần mốc thời gian hợp lệ.`);
    if (typeof sentence.korean !== "string" || !sentence.korean.trim()) throw new AdminError(400, `Câu ${i + 1} cần lời tiếng Hàn.`);
    if (typeof sentence.vietnamese !== "string") throw new AdminError(400, `Câu ${i + 1} cần bản dịch.`);
    const next: CaptionSentence = { start, end, korean: sentence.korean, vietnamese: sentence.vietnamese };
    if (typeof sentence.romanization === "string" && sentence.romanization) next.romanization = sentence.romanization;
    sentences.push(next);
    const words = data.wordTimes[i];
    if (!Array.isArray(words) || !words.every(w => w && typeof w === "object" && Number.isFinite(Number((w as { start: number }).start)) && Number.isFinite(Number((w as { end: number }).end)))) {
      throw new AdminError(400, `Mốc từ của câu ${i + 1} không hợp lệ.`);
    }
    wordTimes.push(words.map(w => ({ start: Number((w as { start: number }).start), end: Number((w as { end: number }).end) })));
  }
  return { sentences, wordTimes };
}

/** Build a serving bundle from legacy Firestore caption rows (migration only). */
export function buildCaptionBundleFromRows(rows: Array<{ id: string; data: EntityData }>): CaptionBundle {
  const ordered = [...rows].sort((a, b) => Number(a.data.start) - Number(b.data.start) || a.id.localeCompare(b.id));
  return validateCaptionBundle({
    sentences: ordered.map(({ data }) => {
      const sentence: CaptionSentence = {
        start: Number(data.start),
        end: Number(data.end),
        korean: String(data.korean ?? ""),
        vietnamese: String(data.vietnamese ?? ""),
      };
      if (typeof data.romanization === "string" && data.romanization) sentence.romanization = data.romanization;
      return sentence;
    }),
    wordTimes: ordered.map(({ data }) => Array.isArray(data.wordTimes) ? data.wordTimes : []),
  });
}

export async function readCaptionBundleText(lessonId: string) {
  return getR2ObjectText(captionBundleKey(lessonId));
}

export async function loadLessonCaptionBundle(lessonId: string): Promise<CaptionBundle> {
  const text = await readCaptionBundleText(lessonId);
  if (!text) return emptyCaptionBundle();
  return parseCaptionBundle(text);
}

async function requireLesson(lessonId: string) {
  const id = entityId(lessonId);
  const ref = adminDb().collection(entityCollection({ kind: "lessons" })).doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists || snapshot.data()?.deleted) throw new AdminError(404, "Bài luyện không tồn tại.");
  return { id, ref, record: snapshot.data()! };
}

/** Persist the caption JSON on R2 and keep only the object path + count on the lesson. */
export async function saveLessonCaptionBundle(actor: string, lessonId: string, raw: unknown, expectedRevision: number) {
  if (!Number.isInteger(expectedRevision) || expectedRevision < 0) throw new AdminError(400, "Phiên bản không hợp lệ.");
  const bundle = validateCaptionBundle(raw);
  const { id, ref, record } = await requireLesson(lessonId);
  if (Number(record.revision ?? 0) !== expectedRevision) throw new AdminError(409, "Bài luyện đã thay đổi. Mở lại phụ đề để lấy phiên bản mới nhất.");
  const path = captionBundlePath(id);
  const key = captionBundleKey(id);
  await putR2Object(key, JSON.stringify(bundle), "application/json", "private, max-age=60");
  const updatedAt = Date.now();
  const revision = expectedRevision + 1;
  const data = { ...(record.data as EntityData), captions: path, captionCount: bundle.sentences.length };
  await ref.update({ data, revision, updatedAt });
  await adminDb().collection("adminAudit").doc().set({
    actor,
    action: "learning.captions.save",
    target: key,
    revision,
    at: updatedAt,
    result: "success",
  });
  const item: LearningEntity = { id, data: bundle as unknown as EntityData, revision, deleted: false, updatedAt };
  return { item, scope: { kind: "captions" as const, parent: id }, path, sentenceCount: bundle.sentences.length };
}

export async function getLessonCaptionEditor(lessonId: string) {
  const { id, record } = await requireLesson(lessonId);
  const bundle = await loadLessonCaptionBundle(id);
  const path = typeof record.data?.captions === "string" ? String(record.data.captions) : captionBundlePath(id);
  return {
    item: {
      id,
      data: bundle as unknown as EntityData,
      revision: Number(record.revision ?? 0),
      deleted: false,
      updatedAt: Number(record.updatedAt ?? 0),
    } satisfies LearningEntity,
    path,
    sentenceCount: bundle.sentences.length,
  };
}

/** One-time migration: copy Firestore caption docs into the R2 bundle and point the lesson at it. */
export async function migrateLessonCaptionsToR2(lessonId: string) {
  const { FieldPath } = await import("firebase-admin/firestore");
  const { id, ref, record } = await requireLesson(lessonId);
  const collection = adminDb().collection(entityCollection({ kind: "captions", parent: id }));
  const rows: Array<{ id: string; data: EntityData }> = [];
  let cursor = "";
  do {
    let query = collection.orderBy(FieldPath.documentId()).limit(100);
    if (cursor) query = query.startAfter(cursor);
    const page = await query.get();
    for (const doc of page.docs) {
      const value = doc.data();
      if (!value.deleted) rows.push({ id: doc.id, data: value.data as EntityData });
    }
    cursor = page.size === 100 ? page.docs.at(-1)!.id : "";
  } while (cursor);
  const existing = await readCaptionBundleText(id);
  const bundle = rows.length ? buildCaptionBundleFromRows(rows) : existing ? parseCaptionBundle(existing) : emptyCaptionBundle();
  const path = captionBundlePath(id);
  await putR2Object(captionBundleKey(id), JSON.stringify(bundle), "application/json", "private, max-age=60");
  const data = record.data as EntityData;
  if (data.captions !== path || Number(data.captionCount ?? 0) !== bundle.sentences.length) {
    await ref.update({ "data.captions": path, "data.captionCount": bundle.sentences.length, updatedAt: Date.now() });
  }
  return { path, sentenceCount: bundle.sentences.length, fromFirestore: rows.length };
}

/** Hard-delete leftover learningLessons/{id}/captions docs after R2 migration. */
export async function purgeLessonCaptionDocs(lessonId: string) {
  const { FieldPath } = await import("firebase-admin/firestore");
  const id = entityId(lessonId);
  const collection = adminDb().collection(entityCollection({ kind: "captions", parent: id }));
  let deleted = 0;
  let cursor = "";
  do {
    let query = collection.orderBy(FieldPath.documentId()).limit(200);
    if (cursor) query = query.startAfter(cursor);
    const page = await query.get();
    if (!page.size) break;
    const batch = adminDb().batch();
    for (const doc of page.docs) batch.delete(doc.ref);
    await batch.commit();
    deleted += page.size;
    cursor = page.size === 200 ? page.docs.at(-1)!.id : "";
  } while (cursor);
  return { lessonId: id, deleted };
}
