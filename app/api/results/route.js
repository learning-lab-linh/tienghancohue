import { NextResponse } from "next/server";
import { resolveQuizActor } from "@/lib/quizAccess";
import { listResults, appendResult } from "@/lib/quizResultsFile";
import { listTopikQuestionsBySet } from "@/lib/examStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function mapRow(row, isAdmin) {
  const base = {
    id: row.id,
    testType: row.testType,
    setNumber: row.setNumber,
    setKey: row.setKey ?? null,
    score: row.score,
    totalQuestions: row.totalQuestions,
    createdAt: row.createdAt,
  };
  if (isAdmin) {
    return {
      ...base,
      answers: row.answers,
      studentEmail: row.studentEmail ?? null,
    };
  }
  return base;
}

export async function GET(request) {
  const actor = await resolveQuizActor(request);
  if (!actor.ok) return actor.response;

  const { searchParams } = new URL(request.url);
  const testType = searchParams.get("testType");
  const setNumber = searchParams.get("setNumber");
  const limit = Number(searchParams.get("limit") || 20);

  const rows = await listResults({
    testType,
    setNumber,
    limit,
    studentEmail: actor.isAdmin ? null : actor.email,
  });

  return NextResponse.json({
    data: rows.map((row) => mapRow(row, actor.isAdmin)),
  });
}

export async function POST(request) {
  const actor = await resolveQuizActor(request);
  if (!actor.ok) return actor.response;

  const body = await request.json();
  const { testType, setNumber, totalQuestions, answers, setKey } = body;

  if (!testType || !["listen", "reading"].includes(testType) || typeof setNumber !== "number" || !answers || typeof answers !== "object") {
    return NextResponse.json(
      { error: "testType, setNumber và answers là bắt buộc" },
      { status: 400 }
    );
  }

  const questions = await listTopikQuestionsBySet(testType, setKey);
  const answered = questions.filter((question) => ["1", "2", "3", "4"].includes(String(answers[question.id])));
  const correct = questions.filter((question) => String(answers[question.id]) === String(question.correctAnswer)).length;
  const score = correct * 2;
  const studentEmail = actor.isAdmin ? undefined : actor.email;

  const { id } = await appendResult({
    testType,
    setNumber,
    score,
    totalQuestions: questions.length || totalQuestions,
    answers,
    setKey: typeof setKey === "string" ? setKey : undefined,
    studentEmail,
  });

  return NextResponse.json(
    {
      message: "Lưu kết quả thành công",
      id,
      score,
      correct,
      wrong: answered.length - correct,
      unanswered: questions.length - answered.length,
      answerKey: Object.fromEntries(questions.map((question) => [question.id, String(question.correctAnswer)])),
    },
    { status: 201 }
  );
}
