import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { contentId } from "./codec";

export async function readContent<T>(key: string): Promise<T> {
  contentId(key);
  const relative = key.startsWith("study/") ? `app/${key}.json` : `app/data/${key}.json`;
  return JSON.parse(await readFile(path.join(process.cwd(), relative), "utf8")) as T;
}

export type ExamQuestion = {
  num: number; points: number; question?: string; type?: string;
  context?: string | string[] | null; transcript?: string; image?: string;
  insert_sentence?: string; options?: string[]; sequences?: string[];
  groupHeader?: string; group?: { title?: string };
};
export type ExamContent = { audio?: string; questions: ExamQuestion[]; answers: Record<string, number> };

export function getExam(examId: string, level: string, section: string) {
  if (!/^\d+$/.test(examId) || !["TOPIK I", "TOPIK II"].includes(level) || !["읽기", "듣기", "reading", "listening"].includes(section)) throw new Error("Invalid exam selection");
  const slug = level === "TOPIK I" ? "topik-i" : "topik-ii";
  const part = section === "읽기" || section === "reading" ? "reading" : "listening";
  return readContent<ExamContent>(`exams/${examId}/${slug}-${part}`);
}
