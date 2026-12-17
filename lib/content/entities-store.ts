import "server-only";
import type { EntityScope, LearningEntity } from "./entities-model";

// Production content is bundled locally. Firestore entities remain available only to migration scripts.
export const usesEntities = () => false;

export async function readEntity(scope: EntityScope, id: string): Promise<LearningEntity | null> {
  void scope; void id;
  return null;
}

export async function readEntities(scope: EntityScope): Promise<LearningEntity[]> {
  void scope;
  return [];
}
