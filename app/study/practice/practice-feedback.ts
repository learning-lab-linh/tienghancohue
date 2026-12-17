import { buildReadingGuidance } from "../../exam-explanations";
import type { PracticeItem } from "../../statistics/exam-analysis";
import { buildGrammarStatistics, type StatisticItem } from "../../statistics/statistics";

const choiceSymbols = ["①", "②", "③", "④"];

export type IncorrectPracticeFeedback = {
  correctSymbol: string;
  correctText: string;
  explanation: string;
  tip?: string;
};

function questionText(question: PracticeItem) {
  return [
    question.insert_sentence,
    ...(Array.isArray(question.context) ? question.context : [question.context]),
    question.question,
    ...question.options,
  ]
    .filter((value): value is string => Boolean(value))
    .join(" ");
}

export function grammarForPracticeQuestion(question: PracticeItem): StatisticItem[] {
  return buildGrammarStatistics([
    {
      examId: question.examId,
      level: "TOPIK II",
      section: "reading",
      questionNumber: question.num,
      text: questionText(question),
    },
  ]);
}

export function buildIncorrectFeedback(
  question: PracticeItem,
  selectedAnswer: number,
): IncorrectPracticeFeedback | null {
  if (selectedAnswer === question.answer) return null;

  const imageChoices = question.type === "image_choice";
  const correctText = imageChoices
    ? "Hình phù hợp với nội dung"
    : question.options[question.answer - 1] ?? "Đáp án được đánh dấu";
  const guidance = question.transcript
    ? undefined
    : buildReadingGuidance({
        question: question.question,
        type: question.type,
        context: question.context,
        insertSentence: question.insert_sentence,
        correctText,
        options: question.options,
      });

  return {
    correctSymbol: choiceSymbols[question.answer - 1] ?? String(question.answer),
    correctText,
    explanation: question.transcript
      ? `Đối chiếu với nội dung hội thoại: “${question.transcript.replaceAll("|", " ")}”.`
      : guidance?.explanation ?? `“${correctText}” phù hợp nhất với yêu cầu và nội dung của câu hỏi.`,
    tip: guidance?.tip,
  };
}
