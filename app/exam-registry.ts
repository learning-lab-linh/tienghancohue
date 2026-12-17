export const DEFAULT_EXAM_ID = "102";

export const exams = [
  { id: "102", year: 2025 },
  { id: "96", year: 2024 },
  { id: "91", year: 2023 },
  { id: "83", year: 2022 },
  { id: "64", year: 2019 },
  { id: "60", year: 2018 },
  { id: "52", year: 2017 },
  { id: "47", year: 2016 },
  { id: "41", year: 2015 },
  { id: "37", year: 2014 },
  { id: "36", year: 2014 },
  { id: "35", year: 2014 },
  ...Array.from({ length: 12 }, (_, index) => ({ id: String(index + 1), year: 0, label: `Bộ đề ${index + 1}`, source: "practice" as const, sections: ["topik-ii-reading", "topik-ii-listening"] as const })),
  { id: "13", year: 0, label: "Bộ đề 13", source: "practice" as const, sections: ["topik-ii-reading", "topik-ii-listening"] as const },
  { id: "14", year: 0, label: "Bộ đề 14", source: "practice" as const, sections: ["topik-ii-reading", "topik-ii-listening"] as const },
  { id: "15", year: 0, label: "Bộ đề 15", source: "practice" as const, sections: ["topik-ii-reading", "topik-ii-listening"] as const },
] as const;

export const supportedExamIds = new Set<string>(exams.map((exam) => exam.id));

export function isSupportedExam(examId: string) {
  return supportedExamIds.has(examId);
}
