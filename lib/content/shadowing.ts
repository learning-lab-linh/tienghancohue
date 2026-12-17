import "server-only";
import type { Lesson } from "@/app/study/shadowing/lesson-catalog";
import { isFirestoreQuotaError, firestoreQuotaBackoffActive, rememberFirestoreQuota } from "./firestore-errors";
import { readContent } from "./repository";
import { playbackMediaPath } from "../media";

async function localShadowingLessons() {
  return (await import("@/app/study/shadowing/lessons")).lessons;
}

function withPlaybackPaths(lessons: Lesson[]) {
  return lessons.map((lesson) => ({
    ...lesson,
    media: playbackMediaPath(lesson.media),
    source: playbackMediaPath(lesson.source),
    ...(lesson.captions ? { captions: playbackMediaPath(lesson.captions) } : {}),
  }));
}

export async function getShadowingLessons(): Promise<Lesson[]> {
  if ((process.env.CONTENT_SOURCE ?? "local") === "local") return localShadowingLessons();
  if (firestoreQuotaBackoffActive()) return withPlaybackPaths(await localShadowingLessons());
  try {
    return withPlaybackPaths(await readContent<Lesson[]>("study/shadowing/lessons"));
  } catch (error) {
    if (!isFirestoreQuotaError(error)) throw error;
    rememberFirestoreQuota();
    console.error("Firestore quota exceeded; serving local shadowing lessons");
    return withPlaybackPaths(await localShadowingLessons());
  }
}

export async function getShadowingPlaylist(lessons: Lesson[]): Promise<Lesson[]> {
  const { usesEntities } = await import("./entities-store");
  if (!usesEntities() || firestoreQuotaBackoffActive()) return lessons;
  try {
    const { hydrateLesson } = await import("./entities-reader");
    return await Promise.all(
      lessons.map(async (lesson) => {
        try {
          return await hydrateLesson(lesson);
        } catch (error) {
          if (!isFirestoreQuotaError(error)) throw error;
          rememberFirestoreQuota();
          return lesson;
        }
      }),
    );
  } catch (error) {
    if (!isFirestoreQuotaError(error)) throw error;
    rememberFirestoreQuota();
    return lessons;
  }
}
