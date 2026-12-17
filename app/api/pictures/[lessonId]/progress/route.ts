import { AdminError } from "@/lib/admin/model";
import { adminDb, body, failure, json, validId } from "@/lib/admin/server";
import { requireUser } from "@/lib/require-user";
import { getPictureLesson } from "@/app/study/pictures/data";
import { parsePictureProgress } from "@/app/study/pictures/model";

export const runtime = "nodejs";

function progressFromInput(input: Record<string, unknown>, lessonId: string, stageIds: string[]) {
  const candidate = {
    lessonId,
    currentStage: input.currentStage,
    completedStageIds: input.completedStageIds,
    attemptedStageIds: input.attemptedStageIds,
    status: input.status,
    startedAt: input.startedAt,
    updatedAt: Date.now(),
    completedAt: input.completedAt,
  };
  const progress = parsePictureProgress(candidate);
  if (!progress || progress.currentStage < 0 || progress.currentStage > 4 || progress.completedStageIds.length > 5 || progress.attemptedStageIds.length > 5 || progress.completedStageIds.some((id) => !stageIds.includes(id)) || progress.attemptedStageIds.some((id) => !stageIds.includes(id))) {
    throw new AdminError(400, "Tiến độ không hợp lệ.");
  }
  return {
    lessonId: progress.lessonId,
    currentStage: progress.currentStage,
    completedStageIds: [...new Set(progress.completedStageIds)],
    attemptedStageIds: [...new Set(progress.attemptedStageIds)],
    status: progress.status,
    startedAt: progress.startedAt,
    updatedAt: progress.updatedAt,
    ...(progress.completedAt ? { completedAt: progress.completedAt } : {}),
  };
}

export async function GET(request: Request, context: { params: Promise<{ lessonId: string }> }) {
  try {
    const user = await requireUser(request);
    const { lessonId: rawLessonId } = await context.params;
    const lessonId = validId(rawLessonId);
    if (!getPictureLesson(lessonId)) throw new AdminError(404, "Không tìm thấy bài học.");
    const snapshot = await adminDb().collection("users").doc(user.uid).collection("pictureProgress").doc(lessonId).get();
    return json({ progress: snapshot.exists ? snapshot.data() : null });
  } catch (error) {
    return failure(error);
  }
}

export async function PUT(request: Request, context: { params: Promise<{ lessonId: string }> }) {
  try {
    const user = await requireUser(request);
    const { lessonId: rawLessonId } = await context.params;
    const lessonId = validId(rawLessonId);
    if (!getPictureLesson(lessonId)) throw new AdminError(404, "Không tìm thấy bài học.");
    const progress = progressFromInput(await body(request), lessonId, getPictureLesson(lessonId)!.stages.map((stage) => stage.id));
    await adminDb().collection("users").doc(user.uid).collection("pictureProgress").doc(lessonId).set({ ...progress, uid: user.uid }, { merge: true });
    return json({ progress });
  } catch (error) {
    return failure(error);
  }
}
