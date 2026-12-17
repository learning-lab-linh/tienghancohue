import { parsePictureProgress, pictureProgressKey, type PictureProgress } from "./model";

export function readPictureProgress(lessonId: string, storage: Storage = window.localStorage) {
  try {
    const raw = storage.getItem(pictureProgressKey(lessonId));
    return raw ? parsePictureProgress(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function writePictureProgress(progress: PictureProgress, storage: Storage = window.localStorage) {
  storage.setItem(pictureProgressKey(progress.lessonId), JSON.stringify(progress));
}

export function createPictureProgress(lessonId: string): PictureProgress {
  const now = Date.now();
  return { lessonId, currentStage: 0, completedStageIds: [], attemptedStageIds: [], status: "IN_PROGRESS", startedAt: now, updatedAt: now };
}
