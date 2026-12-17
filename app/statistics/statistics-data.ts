import "server-only";

import { getExam } from "@/lib/content/repository";
import { getExamCatalog } from "@/lib/content/entities-reader";
import { examHasSection } from "@/lib/content/entities-model";
import type { ExamLevel, ExamSection, ExamTextRecord } from "./statistics";

type UnknownQuestion = Record<string, unknown>;

function textValues(value: unknown): string[] {
  if (typeof value === "string") return value.startsWith("/exams/") ? [] : [value];
  if (Array.isArray(value)) return value.flatMap(textValues);
  if (value && typeof value === "object") return Object.values(value).flatMap(textValues);
  return [];
}

function groupHeading(question: UnknownQuestion) {
  const group = question.group;
  const fromGroup =
    group && typeof group === "object" && "title" in group && typeof group.title === "string"
      ? group.title
      : undefined;
  return fromGroup ?? (typeof question.groupHeader === "string" ? question.groupHeader : undefined);
}

function questionText(question: UnknownQuestion) {
  const fields = [
    question.question,
    question.prompt,
    question.context,
    question.passage,
    question.sentences,
    question.headline,
    question.insertSentence,
    question.insert_sentence,
    question.options,
    question.sequences,
    question.transcript,
  ];
  return fields.flatMap(textValues).join(" ");
}

function toRecords(
  questions: UnknownQuestion[],
  examId: string,
  level: ExamLevel,
  section: ExamSection,
): ExamTextRecord[] {
  return questions.map((question, index) => ({
    examId,
    level,
    section,
    questionNumber: Number(question.num ?? question.number ?? question.no ?? index + 1),
    text: questionText(question),
    groupHeading: groupHeading(question),
  }));
}

async function loadJsonRecords(examId: string, level: ExamLevel, section: ExamSection) {
  const data = await getExam(examId, level, section);
  return toRecords(data.questions, examId, level, section);
}

export async function loadExamTextRecords() {
  const exams = await getExamCatalog();
  const records = await Promise.all(
    exams.flatMap((exam) =>
      (["TOPIK I", "TOPIK II"] as const).flatMap((level) =>
        (["reading", "listening"] as const).filter(section => examHasSection(exam, level, section)).map((section) =>
          loadJsonRecords(exam.id, level, section),
        ),
      ),
    ),
  );

  return records.flat();
}

export async function loadExamQuestionBanks() {
  const exams = await getExamCatalog();
  const banks = await Promise.all(
    exams.flatMap((exam) =>
      (["TOPIK I", "TOPIK II"] as const).flatMap((level) =>
        (["reading", "listening"] as const).filter(section => examHasSection(exam, level, section)).map(async (section) => {
          const data = await getExam(exam.id, level, section);
          return {
            examId: exam.id,
            level,
            section,
            questions: data.questions,
            answers: data.answers ?? {},
          };
        }),
      ),
    ),
  );

  return banks;
}
