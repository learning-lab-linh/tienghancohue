import "server-only";
import { FieldPath } from "firebase-admin/firestore";
import { adminDb, validId } from "./server";
import { AdminError, validateContent } from "./model";
import { parseExamContent } from "./exam-content";

export async function listContent(cursor?: string | null) {
  let query = adminDb().collection("adminContent").orderBy(FieldPath.documentId()).select("title", "kind", "status", "version", "updatedAt", "publishedVersion", "url").limit(51);
  if (cursor) query = query.startAfter(validId(cursor));
  const snapshot = await query.get();
  return { items: snapshot.docs.slice(0, 50).map((d) => ({ ...d.data(), id: d.id })), cursor: snapshot.size > 50 ? snapshot.docs[49].id : null };
}

export async function saveContent(actor: string, raw: Record<string, unknown>) {
  const input = validateContent(raw);
  if (input.kind === "exam" || input.kind === "question") {
    try { parseExamContent(input.body); } catch (e) { throw new AdminError(400, e instanceof Error ? e.message : "Đề thi không hợp lệ."); }
  }
  if (!Number.isInteger(raw.version) || Number(raw.version) < 0) throw new AdminError(400, "Phiên bản không hợp lệ.");
  const db = adminDb();
  const ref = raw.id ? db.collection("adminContent").doc(validId(String(raw.id))) : db.collection("adminContent").doc();
  const publicRef = db.collection("publishedContent").doc(ref.id);
  const audit = db.collection("adminAudit").doc();
  const updatedAt = Date.now();
  return db.runTransaction(async (transaction) => {
    const existing = await transaction.get(ref);
    const current = existing.data();
    if ((current?.version ?? 0) !== raw.version) throw new AdminError(409, "Nội dung đã được chỉnh sửa ở nơi khác. Tải lại trước khi lưu.");
    const version = Number(raw.version) + 1;
    const publishedVersion = input.status === "published" ? version : input.status === "hidden" ? null : current?.publishedVersion ?? null;
    const record = { ...input, version, updatedAt, publishedVersion };
    transaction.set(ref, record);
    transaction.set(ref.collection("versions").doc(String(version)), { ...record, actor });
    if (input.status === "published") transaction.set(publicRef, { ...input, version, updatedAt });
    if (input.status === "hidden") transaction.delete(publicRef);
    transaction.set(audit, { actor, action: `content.${input.status}`, target: ref.id, version, at: updatedAt, result: "success" });
    return { id: ref.id, ...record };
  });
}
