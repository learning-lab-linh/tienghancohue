import "server-only";
import { FieldPath } from "firebase-admin/firestore";
import { adminDb, validId } from "./server";
import type { ContentItem } from "./model";
export async function publishedContent(cursor?: string) {
  let query = adminDb().collection("publishedContent").orderBy(FieldPath.documentId()).select("title", "kind", "updatedAt", "version").limit(25);
  if (cursor) query = query.startAfter(validId(cursor));
  const result = await query.get();
  return { items: result.docs.slice(0, 24).map((d) => ({ ...d.data(), id: d.id }) as ContentItem), cursor: result.size > 24 ? result.docs[23].id : null };
}
export async function publishedItem(id: string) {
  const result = await adminDb().collection("publishedContent").doc(validId(id)).get();
  return result.exists ? { ...result.data(), id: result.id } as ContentItem : null;
}
