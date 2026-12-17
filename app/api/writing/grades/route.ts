import { AdminError } from "@/lib/admin/model";
import { adminDb, body, failure, json } from "@/lib/admin/server";
import { requireUser } from "@/lib/require-user";
import { validateWritingGradeRequest, WritingGradeValidationError } from "@/app/writing/writing-grade";
import {
  advanceGlobalWritingGradeQuota,
  advanceUserWritingGradeQuota,
  WritingGradeQuotaError,
} from "@/app/writing/writing-grade-quota";
import { gradeWritingAnswer, writingGradingModel, WritingGraderError } from "@/app/writing/writing-grader";
import { writingPrompts } from "@/app/writing/writing-prompts";

export const runtime = "nodejs";

async function consumeGradeQuota(uid: string) {
  const db = adminDb();
  const userRef = db.collection("users").doc(uid).collection("writingGradeLimits").doc("current");
  const globalRef = db.collection("serviceLimits").doc("writingGradesDaily");
  const now = Date.now();
  await db.runTransaction(async (transaction) => {
    const userSnapshot = await transaction.get(userRef);
    const globalSnapshot = await transaction.get(globalRef);
    try {
      const userQuota = advanceUserWritingGradeQuota(userSnapshot.data(), now);
      const globalQuota = advanceGlobalWritingGradeQuota(globalSnapshot.data(), now);
      transaction.set(userRef, userQuota);
      transaction.set(globalRef, globalQuota);
    } catch (error) {
      if (error instanceof WritingGradeQuotaError) throw new AdminError(429, error.message);
      throw error;
    }
  });
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    let input;
    try {
      input = validateWritingGradeRequest(
        await body(request),
        writingPrompts.map((prompt) => prompt.examId),
      );
    } catch (error) {
      if (error instanceof WritingGradeValidationError) throw new AdminError(400, error.message);
      throw error;
    }
    await consumeGradeQuota(user.uid);

    const prompt = writingPrompts.find((item) => item.examId === input.examId);
    if (!prompt) throw new AdminError(400, "Đề viết không hợp lệ.");
    let grade;
    try {
      grade = await gradeWritingAnswer(prompt, input.answer);
    } catch (error) {
      if (error instanceof WritingGraderError) throw new AdminError(503, error.message);
      throw error;
    }

    await adminDb()
      .collection("users")
      .doc(user.uid)
      .collection("writingGrades")
      .add({
        answer: input.answer,
        createdAt: Date.now(),
        examId: prompt.examId,
        grade,
        model: writingGradingModel(),
        question: 53,
        year: prompt.year,
      });

    return json({ grade });
  } catch (error) {
    return failure(error);
  }
}
