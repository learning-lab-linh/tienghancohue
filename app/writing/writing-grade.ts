import { countAnswerCells, fitAnswerSheetValue } from "./writing-answer-sheet-model";

export type WritingGradeRequest = {
  examId: string;
  answer: string;
};

export type WritingGradeCriterionModelOutput = {
  score: number;
  feedback: string;
};

export type WritingCorrection = {
  original: string;
  corrected: string;
  explanation: string;
};

export type WritingGradeModelOutput = {
  content: WritingGradeCriterionModelOutput;
  organization: WritingGradeCriterionModelOutput;
  language: WritingGradeCriterionModelOutput;
  summary: string;
  strengths: string[];
  improvements: string[];
  corrections: WritingCorrection[];
  revisedAnswer: string;
};

export type WritingGradeCriterion = WritingGradeCriterionModelOutput & {
  maxScore: number;
};

export type WritingGradeResult = {
  totalScore: number;
  content: WritingGradeCriterion;
  organization: WritingGradeCriterion;
  language: WritingGradeCriterion;
  summary: string;
  strengths: string[];
  improvements: string[];
  corrections: WritingCorrection[];
  revisedAnswer: string;
};

export class WritingGradeValidationError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown, maxLength = 1_500) {
  if (typeof value !== "string") throw new WritingGradeValidationError("Kết quả chấm không hợp lệ.");
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) throw new WritingGradeValidationError("Kết quả chấm không hợp lệ.");
  return trimmed;
}

function criterion(value: unknown, maxScore: number): WritingGradeCriterion {
  if (!isRecord(value) || !Number.isInteger(value.score) || Number(value.score) < 0 || Number(value.score) > maxScore) {
    throw new WritingGradeValidationError("Kết quả chấm không hợp lệ.");
  }
  return { score: Number(value.score), maxScore, feedback: text(value.feedback) };
}

function stringList(value: unknown, maxItems: number) {
  if (!Array.isArray(value) || value.length < 1 || value.length > maxItems) {
    throw new WritingGradeValidationError("Kết quả chấm không hợp lệ.");
  }
  return value.map((item) => text(item, 500));
}

function correctionList(value: unknown): WritingCorrection[] {
  if (!Array.isArray(value) || value.length > 5) throw new WritingGradeValidationError("Kết quả chấm không hợp lệ.");
  return value.map((item) => {
    if (!isRecord(item)) throw new WritingGradeValidationError("Kết quả chấm không hợp lệ.");
    return {
      original: text(item.original, 500),
      corrected: text(item.corrected, 500),
      explanation: text(item.explanation, 700),
    };
  });
}

export function validateWritingGradeRequest(value: unknown, validExamIds: readonly string[]): WritingGradeRequest {
  if (!isRecord(value) || typeof value.examId !== "string" || typeof value.answer !== "string") {
    throw new WritingGradeValidationError("Dữ liệu chấm bài không hợp lệ.");
  }
  const examId = value.examId.trim();
  if (!validExamIds.includes(examId)) throw new WritingGradeValidationError("Đề viết không hợp lệ.");
  const answer = value.answer.trim();
  const count = countAnswerCells(answer);
  if (count < 50) throw new WritingGradeValidationError("Bài viết cần ít nhất 50 ô để có thể chấm.");
  if (fitAnswerSheetValue(answer) !== answer) throw new WritingGradeValidationError("Bài viết tối đa 300 ô.");
  return { examId, answer };
}

export function parseWritingGrade(value: unknown): WritingGradeResult {
  if (!isRecord(value)) throw new WritingGradeValidationError("Kết quả chấm không hợp lệ.");
  const content = criterion(value.content, 7);
  const organization = criterion(value.organization, 7);
  const language = criterion(value.language, 16);
  return {
    totalScore: content.score + organization.score + language.score,
    content,
    organization,
    language,
    summary: text(value.summary),
    strengths: stringList(value.strengths, 4),
    improvements: stringList(value.improvements, 4),
    corrections: correctionList(value.corrections),
    revisedAnswer: text(value.revisedAnswer, 2_000),
  };
}

const criterionSchema = {
  type: "object",
  properties: {
    score: { type: "integer" },
    feedback: { type: "string" },
  },
  required: ["score", "feedback"],
  additionalProperties: false,
} as const;

export const writingGradeJsonSchema = {
  type: "object",
  properties: {
    content: criterionSchema,
    organization: criterionSchema,
    language: criterionSchema,
    summary: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    corrections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          original: { type: "string" },
          corrected: { type: "string" },
          explanation: { type: "string" },
        },
        required: ["original", "corrected", "explanation"],
        additionalProperties: false,
      },
    },
    revisedAnswer: { type: "string" },
  },
  required: ["content", "organization", "language", "summary", "strengths", "improvements", "corrections", "revisedAnswer"],
  additionalProperties: false,
} as const;
