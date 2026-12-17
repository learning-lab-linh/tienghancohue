import { AdminError } from "@/lib/admin/model";
import { body, failure, json, validId } from "@/lib/admin/server";
import { getPictureLesson } from "@/app/study/pictures/data";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ lessonId: string }> }) {
  try {
    const { lessonId: rawLessonId } = await context.params;
    const lessonId = validId(rawLessonId);
    const lesson = getPictureLesson(lessonId);
    if (!lesson || lesson.status !== "PUBLISHED") throw new AdminError(404, "Không tìm thấy bài học.");
    const input = await body(request);
    const ids = input.completedStageIds;
    if (!Array.isArray(ids) || lesson.stages.some((stage) => !ids.includes(stage.id))) throw new AdminError(400, "Hãy hoàn thành các bước trước.");
    return json(lesson.modelDescription);
  } catch (error) {
    return failure(error);
  }
}
