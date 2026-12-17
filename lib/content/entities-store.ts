import "server-only";
import { unstable_cache } from "next/cache";
import { FieldPath } from "firebase-admin/firestore";
import { adminDb } from "../admin/server";
import { entityCollection, entityId, entityTag, type EntityScope, type LearningEntity } from "./entities-model";

export const usesEntities = () => process.env.CONTENT_SOURCE === "firestore" && process.env.CONTENT_SCHEMA === "entities";

export async function readEntity(scope: EntityScope, id: string): Promise<LearningEntity | null> {
  entityId(id);
  return unstable_cache(async () => {
    const snapshot = await adminDb().collection(entityCollection(scope)).doc(id).get();
    const value = snapshot.data();
    return value && !value.deleted ? { ...value, id: snapshot.id } as LearningEntity : null;
  }, ["learning-entity-v2", entityCollection(scope), id], { revalidate: 3600, tags: [entityTag(scope)] })();
}

export async function readEntities(scope: EntityScope): Promise<LearningEntity[]> {
  const pageSize = scope.kind === "questions" || scope.kind === "captions" ? 25 : 100;
  const rows: LearningEntity[] = [];
  let cursor = "";
  do {
    const after = cursor;
    const page = await unstable_cache(async () => {
      let query = adminDb().collection(entityCollection(scope)).orderBy(FieldPath.documentId()).limit(pageSize);
      if (after) query = query.startAfter(after);
      const snapshot = await query.get();
      return { rows: snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as LearningEntity), cursor: snapshot.size === pageSize ? snapshot.docs.at(-1)!.id : "" };
    }, ["learning-entity-page-v2", entityCollection(scope), after], { revalidate: 3600, tags: [entityTag(scope)] })();
    rows.push(...page.rows.filter(row => !row.deleted));
    cursor = page.cursor;
  } while (cursor);
  return rows.sort((a, b) => Number((a as LearningEntity & { position?: number }).position ?? 0) - Number((b as LearningEntity & { position?: number }).position ?? 0) || a.id.localeCompare(b.id));
}
