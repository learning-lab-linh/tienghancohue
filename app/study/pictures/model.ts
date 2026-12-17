export const pictureLevels = [1, 2, 3, 4, 5, 6] as const;
export type PictureLevel = (typeof pictureLevels)[number];

export const pictureCategories = [
  "일상생활", "가족", "학교생활", "직장생활", "음식", "교통", "쇼핑", "여행", "건강", "취미", "문화", "환경", "사회",
] as const;
export type PictureCategory = (typeof pictureCategories)[number];

export const pictureStatuses = ["DRAFT", "GENERATING", "REVIEW", "PUBLISHED", "ARCHIVED", "FAILED"] as const;
export type PictureStatus = (typeof pictureStatuses)[number];

export type PictureExerciseType = "multiple-choice" | "fill-blank" | "sentence-order" | "short-answer";

export type PictureExercise = {
  id: string;
  type: PictureExerciseType;
  prompt: string;
  hint?: string;
  options?: string[];
  answer?: string;
  acceptedAnswers?: string[];
  tokens?: string[];
  explanation: string;
};

export type PictureStage = {
  id: string;
  title: string;
  instruction: string;
  exercise: PictureExercise;
  required?: boolean;
};

export type PictureVocabulary = {
  term: string;
  meaning: string;
  example: string;
  pronunciation?: string;
};

export type PictureGrammar = {
  pattern: string;
  meaning: string;
  usage: string;
  example: string;
};

export type PictureLesson = {
  id: string;
  title: string;
  subtitle: string;
  category: PictureCategory;
  level: PictureLevel;
  estimatedMinutes: number;
  image: string;
  imageAlt: string;
  status: PictureStatus;
  stages: [PictureStage, PictureStage, PictureStage, PictureStage, PictureStage];
  vocabulary: PictureVocabulary[];
  grammar: PictureGrammar[];
  modelDescription: { korean: string; vietnamese: string };
};

export type PublicPictureExercise = Omit<PictureExercise, "answer" | "acceptedAnswers" | "explanation"> & {
  explanation?: never;
};

export type PublicPictureLesson = Omit<PictureLesson, "stages" | "modelDescription"> & {
  stages: Array<Omit<PictureStage, "exercise"> & { exercise: PublicPictureExercise }>;
  modelDescription?: never;
};

export type PictureProgress = {
  lessonId: string;
  currentStage: number;
  completedStageIds: string[];
  attemptedStageIds: string[];
  status: "IN_PROGRESS" | "COMPLETED";
  startedAt: number;
  updatedAt: number;
  completedAt?: number;
};

const text = (value: unknown, min = 1, max = 4000): value is string => typeof value === "string" && value.trim().length >= min && value.length <= max;
const safeImage = (value: unknown) => typeof value === "string" && (/^\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp)$/i.test(value) || /^https:\/\/[^\s]+$/i.test(value));

export function validatePictureLesson(value: unknown): value is PictureLesson {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const lesson = value as Partial<PictureLesson>;
  if (!text(lesson.id, 1, 120) || !text(lesson.title, 1, 160) || !text(lesson.subtitle, 1, 240)) return false;
  if (!pictureCategories.includes(lesson.category as PictureCategory) || !pictureLevels.includes(lesson.level as PictureLevel)) return false;
  if (!Number.isInteger(lesson.estimatedMinutes) || Number(lesson.estimatedMinutes) < 1 || Number(lesson.estimatedMinutes) > 60) return false;
  if (!safeImage(lesson.image) || !text(lesson.imageAlt, 1, 240) || lesson.status !== "PUBLISHED") return false;
  if (!Array.isArray(lesson.stages) || lesson.stages.length !== 5 || !lesson.stages.every(validatePictureStage)) return false;
  if (!Array.isArray(lesson.vocabulary) || !lesson.vocabulary.length || !lesson.vocabulary.every((item) => text(item.term, 1, 80) && text(item.meaning, 1, 160) && text(item.example, 1, 300))) return false;
  if (!Array.isArray(lesson.grammar) || !lesson.grammar.length || !lesson.grammar.every((item) => text(item.pattern, 1, 80) && text(item.meaning, 1, 160) && text(item.usage, 1, 300) && text(item.example, 1, 300))) return false;
  return Boolean(lesson.modelDescription && text(lesson.modelDescription.korean, 1, 1000) && text(lesson.modelDescription.vietnamese, 1, 1200));
}

function validatePictureStage(value: unknown): value is PictureStage {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const stage = value as Partial<PictureStage>;
  return text(stage.id, 1, 80) && text(stage.title, 1, 120) && text(stage.instruction, 1, 400) && Boolean(stage.exercise && validatePictureExercise(stage.exercise));
}

function validatePictureExercise(value: unknown): value is PictureExercise {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const exercise = value as Partial<PictureExercise>;
  if (!text(exercise.id, 1, 80) || !text(exercise.prompt, 1, 500) || !text(exercise.explanation, 1, 500)) return false;
  if (!(["multiple-choice", "fill-blank", "sentence-order", "short-answer"] as string[]).includes(String(exercise.type))) return false;
  if (exercise.type === "multiple-choice") return Array.isArray(exercise.options) && exercise.options.length >= 2 && exercise.options.length <= 6 && exercise.options.every((option) => text(option, 1, 180)) && text(exercise.answer, 1, 180);
  if (exercise.type === "short-answer") return true;
  if (exercise.type === "fill-blank") return Array.isArray(exercise.acceptedAnswers) && exercise.acceptedAnswers.length > 0 && exercise.acceptedAnswers.every((answer) => text(answer, 1, 400));
  return Array.isArray(exercise.tokens) && exercise.tokens.length >= 3 && exercise.tokens.every((token) => text(token, 1, 120)) && Array.isArray(exercise.acceptedAnswers) && exercise.acceptedAnswers.length > 0;
}

export function toPublicPictureLesson(lesson: PictureLesson): PublicPictureLesson {
  const { modelDescription: _modelDescription, ...lessonWithoutModel } = lesson;
  void _modelDescription;
  return {
    ...lessonWithoutModel,
    stages: lesson.stages.map((stage) => ({
      ...stage,
      exercise: {
        id: stage.exercise.id,
        type: stage.exercise.type,
        prompt: stage.exercise.prompt,
        ...(stage.exercise.hint ? { hint: stage.exercise.hint } : {}),
        ...(stage.exercise.options ? { options: stage.exercise.options } : {}),
        ...(stage.exercise.tokens ? { tokens: stage.exercise.tokens } : {}),
      },
    })),
  } as PublicPictureLesson;
}

function normalized(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function gradePictureExercise(exercise: PictureExercise, answer: string) {
  const submitted = normalized(answer);
  const accepted = exercise.answer ? [exercise.answer] : exercise.acceptedAnswers ?? [];
  const correct = accepted.some((expected) => normalized(expected) === submitted);
  return { correct, explanation: exercise.explanation };
}

export function pictureProgressKey(lessonId: string) {
  return `topik:picture-progress:v1:${lessonId}`;
}

export function parsePictureProgress(value: unknown): PictureProgress | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const progress = value as Partial<PictureProgress>;
  if (typeof progress.lessonId !== "string" || !Number.isInteger(progress.currentStage) || !Array.isArray(progress.completedStageIds) || !Array.isArray(progress.attemptedStageIds)) return null;
  if (progress.status !== "IN_PROGRESS" && progress.status !== "COMPLETED") return null;
  if (!progress.completedStageIds.every((id) => typeof id === "string") || !progress.attemptedStageIds.every((id) => typeof id === "string")) return null;
  if (typeof progress.startedAt !== "number" || typeof progress.updatedAt !== "number") return null;
  return progress as PictureProgress;
}
