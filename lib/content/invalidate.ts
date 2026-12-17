import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { entityTag, type EntityScope } from "./entities-model";

export function invalidateLearningContent(scope: EntityScope) {
  revalidateTag(entityTag(scope));
  if (scope.kind === "questions") revalidateTag(entityTag({ kind: "exams" }));
  if (scope.kind === "captions") revalidateTag(entityTag({ kind: "lessons" }));
  if (["exams", "questions"].includes(scope.kind)) {
    revalidateTag("derived-exams");
    revalidateTag("derived-vocabulary");
    revalidatePath("/");
  }
  if (scope.kind === "vocabulary") revalidateTag("derived-vocabulary");
  // Next tracks the dataset tags used by each page; already-open pages refresh on next navigation.
}
