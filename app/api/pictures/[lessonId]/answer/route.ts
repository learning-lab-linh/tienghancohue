import { AdminError } from "@/lib/admin/model";
import { body, failure, json, validId } from "@/lib/admin/server";
import { getPictureLesson } from "@/app/study/pictures/data";
import { gradePictureExercise } from "@/app/study/pictures/model";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ lessonId: string }> }) {
  try {
    const { lessonId: rawLessonId } = await context.params;
    const lessonId = validId(rawLessonId);
    const lesson = getPictureLesson(lessonId);
    if (!lesson || lesson.status !== "PUBLISHED") throw new AdminError(404, "Không tìm thấy bài học.");
    const input = await body(request);
    const stepId = typeof input.stepId === "string" ? input.stepId : "";
    const answer = typeof input.answer === "string" ? input.answer.trim() : "";
    if (!stepId || stepId.length > 80 || answer.length > 4000) throw new AdminError(400, "Câu trả lời không hợp lệ.");
    const stage = lesson.stages.find((item) => item.id === stepId);
    if (!stage) throw new AdminError(404, "Không tìm thấy bước học.");
    if (stage.exercise.type === "short-answer") {
      if (!answer) throw new AdminError(400, "Hãy viết câu trả lời trước khi nộp.");
      return json({ correct: true, requiresReview: true });
    }
    const result = gradePictureExercise(stage.exercise, answer);
    return json({ correct: result.correct, explanation: result.explanation });
  } catch (error) {
    return failure(error);
  }
}
