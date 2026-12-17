import "server-only";
import type { Lesson } from "@/app/study/shadowing/lesson-catalog";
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
  return withPlaybackPaths(await localShadowingLessons());
}

export async function getShadowingPlaylist(lessons: Lesson[]): Promise<Lesson[]> {
  return lessons;
}
