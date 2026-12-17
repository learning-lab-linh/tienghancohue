import "server-only";
import { randomUUID } from "node:crypto";
import { FieldPath } from "firebase-admin/firestore";
import { adminDb } from "./server";
import { AdminError } from "./model";
import { entityCollection, entityId, entityKind, entityTitle, examDocumentId, validateEntity, type EntityScope, type LearningEntity } from "../content/entities-model";
import { termId } from "../content/entities-normalize";
import { getLessonCaptionEditor, saveLessonCaptionBundle } from "../content/caption-bundle";

export function learningScope(kind: unknown, parent?: unknown): EntityScope {
  try {
    const scope = { kind: entityKind(kind), ...(parent ? { parent: entityId(parent) } : {}) };
    entityCollection(scope);
    return scope;
  } catch (error) { throw new AdminError(400, (error as Error).message); }
}

export async function listLearningEntities(scope: EntityScope, cursor?: string, id?: string) {
  if (scope.kind === "captions") {
    if (!scope.parent) throw new AdminError(400, "Chọn bài luyện trước khi mở phụ đề.");
    const editor = await getLessonCaptionEditor(scope.parent);
    if (id && id !== editor.item.id) throw new AdminError(404, "Nội dung đã được xóa hoặc không tồn tại.");
    if (id) return { item: editor.item };
    return {
      items: [{ id: editor.item.id, title: `${editor.sentenceCount} câu · phụ đề R2`, revision: editor.item.revision, updatedAt: editor.item.updatedAt }],
      cursor: null,
    };
  }
  const db = adminDb();
  const collection = db.collection(entityCollection(scope));
  if (id) {
    const snapshot = await collection.doc(entityId(id)).get();
    if (!snapshot.exists || snapshot.data()?.deleted) throw new AdminError(404, "Nội dung đã được xóa hoặc không tồn tại.");
    return { item: { ...snapshot.data(), id: snapshot.id } as LearningEntity };
  }
  let query = collection.orderBy(FieldPath.documentId()).limit(51);
  if (scope.kind === "lessons" && scope.parent) query = query.where("data.filmId", "==", scope.parent);
  if (cursor) query = query.startAfter(entityId(cursor));
  const page = await query.get();
  return {
    items: page.docs.slice(0, 50).filter(doc => !doc.data().deleted).map(doc => ({ id: doc.id, title: entityTitle(scope.kind, doc.data().data), revision: doc.data().revision, updatedAt: doc.data().updatedAt })),
    cursor: page.size > 50 ? page.docs[49].id : null,
  };
}

export async function saveLearningEntity(actor: string, raw: Record<string, unknown>, remove = false) {
  const scope = learningScope(raw.kind, raw.parent);
  if (scope.kind === "captions") {
    if (!scope.parent) throw new AdminError(400, "Chọn bài luyện trước khi lưu phụ đề.");
    if (remove) throw new AdminError(400, "Xóa phụ đề bằng cách lưu file JSON rỗng { \"sentences\": [], \"wordTimes\": [] }.");
    return saveLessonCaptionBundle(actor, scope.parent, raw.data, Number(raw.revision));
  }
  if (!Number.isInteger(raw.revision) || Number(raw.revision) < 0) throw new AdminError(400, "Phiên bản không hợp lệ.");
  let data;
  try { data = remove ? {} : { ...validateEntity(scope.kind, raw.data) }; }
  catch (error) { throw new AdminError(400, (error as Error).message); }
  let id: string;
  try {
    const generated = scope.kind === "exams" ? examDocumentId(String(data.examId), String(data.level), String(data.section))
      : ["vocabulary", "antonyms", "synonyms"].includes(scope.kind) ? termId(String(data.term))
      : scope.kind === "hanja" ? `h${data.index}` : scope.kind === "grammar" ? `g${data.id}` : randomUUID();
    id = entityId(raw.id || generated);
    if (!remove && raw.revision === 0 && ["exams", "vocabulary", "antonyms", "synonyms", "hanja", "grammar"].includes(scope.kind) && id !== generated) throw new Error("Mã định danh không khớp dữ liệu.");
  } catch (error) { throw new AdminError(400, (error as Error).message); }
  if (remove && (!raw.id || raw.revision === 0)) throw new AdminError(400, "Chọn nội dung cần xóa.");
  const db = adminDb();
  const ref = db.collection(entityCollection(scope)).doc(id);
  const parentKind = scope.kind === "questions" ? "exams" : null;
  const parentRef = parentKind ? db.collection(entityCollection({ kind: parentKind })).doc(scope.parent!) : null;
  const audit = db.collection("adminAudit").doc();
  const updatedAt = Date.now();
  const item = await db.runTransaction(async transaction => {
    const existing = await transaction.get(ref);
    const current = existing.data();
    if (current?.deleted || (current?.revision ?? 0) !== raw.revision) throw new AdminError(409, "Nội dung đã thay đổi hoặc bị xóa. Mở lại mục để lấy phiên bản mới nhất.");
    const parent = parentRef ? (await transaction.get(parentRef)).data() : undefined;
    if (parentRef && (!parent || parent.deleted)) throw new AdminError(409, "Đề chứa mục này đã bị xóa.");
    const filmId = scope.kind === "lessons" ? (remove ? current?.data.filmId : data.filmId) : undefined;
    if (filmId) {
      const film = await transaction.get(db.collection("learningFilms").doc(entityId(filmId)));
      if (!film.exists || film.data()?.deleted) throw new AdminError(409, "Phim chứa bài luyện không còn tồn tại.");
    }
    if (!remove && scope.kind === "questions") {
      const sameNumber = await transaction.get(ref.parent.where("data.num", "==", data.num));
      if (sameNumber.docs.some(doc => doc.id !== id && !doc.data().deleted)) throw new AdminError(409, "Số câu đã tồn tại trong đề này.");
    }
    if (!remove && current) {
      const immutable = scope.kind === "exams" ? ["examId", "level", "section"] : ["vocabulary", "antonyms", "synonyms"].includes(scope.kind) ? ["term"] : scope.kind === "hanja" ? ["index"] : scope.kind === "grammar" ? ["id"] : [];
      if (immutable.some(key => data[key] !== current.data[key])) throw new AdminError(400, "Không đổi mã định danh của mục đã lưu. Tạo mục mới nếu cần.");
    }
    if (!remove && scope.kind === "exams") {
      if (id !== examDocumentId(String(data.examId), String(data.level), String(data.section))) throw new AdminError(400, "Mã đề không khớp cấp độ/kỹ năng.");
      data.questionCount = current?.data.questionCount ?? 0;
    }
    if (!remove && scope.kind === "lessons") {
      data.id = id;
      data.captionCount = current?.data.captionCount ?? 0;
      if (current?.data.captions) data.captions = current.data.captions;
      if (scope.parent && data.filmId !== scope.parent) throw new AdminError(400, "Bài luyện không thuộc phim đã chọn.");
    }
    if (!remove && scope.kind === "vocabulary") delete data.unavailable;
    const revision = Number(raw.revision) + 1;
    const record = { data: remove ? current!.data : data, deleted: remove, revision, updatedAt, position: current?.position ?? updatedAt };
    transaction.set(ref, record);
    if (parentRef && (!existing.exists || remove)) {
      transaction.update(parentRef, { "data.questionCount": Math.max(0, Number(parent!.data.questionCount ?? 0) + (remove ? -1 : 1)), revision: Number(parent!.revision) + 1, updatedAt });
    }
    transaction.set(audit, { actor, action: remove ? "learning.delete" : existing.exists ? "learning.update" : "learning.create", target: ref.path, revision, at: updatedAt, result: "success" });
    return { ...record, id } as LearningEntity;
  });
  return { item, scope };
}
