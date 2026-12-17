import { keepVocabularyWithMeanings, vocabularyMeaning } from "./vocabulary-meanings";
import {
  buildGrammarStatistics,
  buildVocabularyStatistics,
  type ExamLevel,
  type ExamSection,
  type ExamTextRecord,
  type StatisticItem,
} from "./statistics";

export type QuestionType = {
  title: string;
  start: number;
  end: number;
  count: number;
};

export type ExamAnalysis = {
  examId: string;
  level: ExamLevel;
  section: ExamSection;
  questionCount: number;
  vocabulary: StatisticItem[];
  grammar: StatisticItem[];
  recurringVocabulary: StatisticItem[];
  questionTypes: QuestionType[];
};

function cleanHeading(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[\t\n\r ]+/g, " ")
    .trim();
}

export function parseQuestionTypeTitle(heading: string) {
  const cleaned = cleanHeading(heading);
  const title = cleaned
    .replace(/^※\s*/, "")
    .replace(/\[\d+\s*~\s*\d+\]\s*/, "")
    .replace(/\(\s*각\s*\d+\s*점\s*\)/g, "")
    .replace(/\(\s*\d+\s*점\s*\)/g, "")
    .trim();
  return title;
}

export function extractQuestionTypes(records: ExamTextRecord[]): QuestionType[] {
  const groups: QuestionType[] = [];
  let heading = "";

  for (const record of [...records].sort((a, b) => a.questionNumber - b.questionNumber)) {
    if (record.groupHeading) heading = record.groupHeading;
    const title = heading ? parseQuestionTypeTitle(heading) : "";
    if (!title) continue;

    const last = groups.at(-1);
    if (last?.title === title) {
      last.end = record.questionNumber;
      last.count += 1;
      continue;
    }

    groups.push({
      title,
      start: record.questionNumber,
      end: record.questionNumber,
      count: 1,
    });
  }

  return groups;
}

export function analyzeExamSection(
  records: ExamTextRecord[],
  examId: string,
  level: ExamLevel,
  section: ExamSection,
  options?: {
    vocabularyLookup?: typeof vocabularyMeaning;
  },
): ExamAnalysis {
  const current = records.filter(
    (record) =>
      record.examId === examId && record.level === level && record.section === section,
  );
  const previous = records.filter(
    (record) => record.examId !== examId && record.level === level,
  );
  const lookup = options?.vocabularyLookup ?? vocabularyMeaning;
  const vocabulary = keepVocabularyWithMeanings(
    buildVocabularyStatistics(current),
    lookup,
  );
  const previousCounts = new Map(
    buildVocabularyStatistics(previous).map((item) => [item.term, item.count]),
  );

  return {
    examId,
    level,
    section,
    questionCount: current.length,
    vocabulary,
    grammar: buildGrammarStatistics(current),
    recurringVocabulary: vocabulary.filter(
      (item) => (previousCounts.get(item.term) ?? 0) >= 3,
    ),
    questionTypes: extractQuestionTypes(current),
  };
}

export type AggregatedQuestionType = {
  index: number;
  title: string;
  questionCount: number;
  examCount: number;
};

export type QuestionTypeQuestion = {
  examId: string;
  questionNumber: number;
};

export type QuestionTypeAnalysis = {
  index: number;
  title: string;
  level: ExamLevel;
  section: ExamSection;
  questionCount: number;
  examCount: number;
  vocabulary: StatisticItem[];
  grammar: StatisticItem[];
  questions: QuestionTypeQuestion[];
};

function examKey(record: ExamTextRecord) {
  return `${record.examId}:${record.level}:${record.section}`;
}

function assignTypeIndexes<T>(
  items: T[],
  headingOf: (item: T) => string | undefined,
) {
  let heading = "";
  let index = 0;
  const result: { item: T; typeIndex: number; typeTitle: string }[] = [];
  for (const item of items) {
    const raw = headingOf(item);
    if (raw) {
      const title = parseQuestionTypeTitle(raw);
      if (title && title !== heading) {
        heading = title;
        index += 1;
      }
    }
    if (index) result.push({ item, typeIndex: index, typeTitle: heading });
  }
  return result;
}

function typedRecords(records: ExamTextRecord[]) {
  const grouped = new Map<string, ExamTextRecord[]>();
  for (const record of records) {
    const key = examKey(record);
    const list = grouped.get(key) ?? [];
    list.push(record);
    grouped.set(key, list);
  }

  const result: { record: ExamTextRecord; typeIndex: number; typeTitle: string }[] = [];
  for (const examRecords of grouped.values()) {
    for (const typed of assignTypeIndexes(
      [...examRecords].sort((a, b) => a.questionNumber - b.questionNumber),
      (record) => record.groupHeading,
    )) {
      result.push({
        record: typed.item,
        typeIndex: typed.typeIndex,
        typeTitle: typed.typeTitle,
      });
    }
  }
  return result;
}

function mostCommonTitle(items: { typeTitle: string; examId: string }[]) {
  const counts = new Map<string, { count: number; newestExam: number }>();
  for (const item of items) {
    const examId = Number(item.examId) || 0;
    const current = counts.get(item.typeTitle) ?? { count: 0, newestExam: examId };
    current.count += 1;
    if (examId > current.newestExam) current.newestExam = examId;
    counts.set(item.typeTitle, current);
  }
  return [...counts.entries()].sort((a, b) =>
    b[1].count - a[1].count || b[1].newestExam - a[1].newestExam,
  )[0][0];
}

function scopedTypedRecords(
  records: ExamTextRecord[],
  level: ExamLevel,
  section: ExamSection,
) {
  return typedRecords(
    records.filter((record) => record.level === level && record.section === section),
  );
}

export function listQuestionTypes(
  records: ExamTextRecord[],
  level: ExamLevel,
  section: ExamSection,
): AggregatedQuestionType[] {
  const byIndex = new Map<number, { record: ExamTextRecord; typeIndex: number; typeTitle: string }[]>();
  for (const item of scopedTypedRecords(records, level, section)) {
    const list = byIndex.get(item.typeIndex) ?? [];
    list.push(item);
    byIndex.set(item.typeIndex, list);
  }

  return [...byIndex.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([index, items]) => ({
      index,
      title: mostCommonTitle(items.map((item) => ({ typeTitle: item.typeTitle, examId: item.record.examId }))),
      questionCount: items.length,
      examCount: new Set(items.map((item) => item.record.examId)).size,
    }));
}

export function analyzeQuestionType(
  records: ExamTextRecord[],
  level: ExamLevel,
  section: ExamSection,
  typeIndex: number,
  options?: {
    vocabularyLookup?: typeof vocabularyMeaning;
  },
): QuestionTypeAnalysis | undefined {
  const items = scopedTypedRecords(records, level, section).filter(
    (item) => item.typeIndex === typeIndex,
  );
  if (!items.length) return undefined;

  const typeRecords = items.map((item) => item.record);
  const lookup = options?.vocabularyLookup ?? vocabularyMeaning;
  return {
    index: typeIndex,
    title: mostCommonTitle(items.map((item) => ({ typeTitle: item.typeTitle, examId: item.record.examId }))),
    level,
    section,
    questionCount: typeRecords.length,
    examCount: new Set(typeRecords.map((record) => record.examId)).size,
    vocabulary: keepVocabularyWithMeanings(buildVocabularyStatistics(typeRecords), lookup),
    grammar: buildGrammarStatistics(typeRecords),
    questions: typeRecords
      .map((record) => ({ examId: record.examId, questionNumber: record.questionNumber }))
      .sort((a, b) => Number(b.examId) - Number(a.examId) || a.questionNumber - b.questionNumber),
  };
}

export type PracticeQuestionBank = {
  examId: string;
  level: ExamLevel;
  section: ExamSection;
  questions: Record<string, unknown>[];
  answers: Record<string, number>;
};

export type PracticeItem = {
  id: string;
  examId: string;
  num: number;
  type?: string;
  question?: string;
  context?: string | string[] | null;
  insert_sentence?: string;
  options: string[];
  image?: string;
  transcript?: string;
  answer: number;
};

export function shuffled<T>(items: readonly T[], random = Math.random) {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const current = next[i];
    const swap = next[j];
    if (current === undefined || swap === undefined) continue;
    next[i] = swap;
    next[j] = current;
  }
  return next;
}

function questionGroupHeading(question: Record<string, unknown>) {
  const group = question.group;
  const fromGroup =
    group && typeof group === "object" && "title" in group && typeof group.title === "string"
      ? group.title
      : undefined;
  return fromGroup ?? (typeof question.groupHeader === "string" ? question.groupHeader : undefined);
}

function stringList(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function optionalString(value: unknown) {
  return typeof value === "string" && value ? value : undefined;
}

function optionalContext(value: unknown): string | string[] | null | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value;
  return undefined;
}

function toPracticeItem(
  examId: string,
  question: Record<string, unknown>,
  answer: number,
): PracticeItem | undefined {
  const num = Number(question.num ?? question.number ?? question.no);
  const options = stringList(question.options).length
    ? stringList(question.options)
    : stringList(question.sequences);
  if (!Number.isInteger(num) || num < 1 || !options.length || !answer) return undefined;
  return {
    id: `${examId}:${num}`,
    examId,
    num,
    type: optionalString(question.type),
    question: optionalString(question.question),
    context: optionalContext(question.context) ?? null,
    insert_sentence: optionalString(question.insert_sentence) ?? optionalString(question.insertSentence),
    options,
    image: optionalString(question.image),
    transcript: optionalString(question.transcript),
    answer,
  };
}

export function collectPracticeQuestions(
  banks: PracticeQuestionBank[],
  level: ExamLevel,
  section: ExamSection,
  typeIndex: number,
): PracticeItem[] {
  const items: PracticeItem[] = [];
  for (const bank of banks) {
    if (bank.level !== level || bank.section !== section) continue;
    const sorted = [...bank.questions].sort(
      (a, b) => Number(a.num ?? a.number ?? a.no) - Number(b.num ?? b.number ?? b.no),
    );
    for (const typed of assignTypeIndexes(sorted, questionGroupHeading)) {
      if (typed.typeIndex !== typeIndex) continue;
      const answer = bank.answers[String(typed.item.num ?? typed.item.number ?? typed.item.no)];
      const item = typeof answer === "number"
        ? toPracticeItem(bank.examId, typed.item, answer)
        : undefined;
      if (item) items.push({ ...item, id: `${bank.examId}:${bank.section}:${item.num}` });
    }
  }
  return items;
}
