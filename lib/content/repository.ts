import "server-only";
import { usesEntities } from "./entities-store";
import { readEntityDataset } from "./entities-reader";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { unstable_cache } from "next/cache";
import { adminDb } from "../admin/server";
import { isAdminConfigError } from "../admin/model";
import { contentId, decodeContent } from "./codec";

const cacheOptions = { revalidate: 3600, tags: ["learning-content"] };
const readManifest = unstable_cache(async (key: string) => {
  const snapshot = await adminDb().collection("learningContent").doc(contentId(key)).get();
  const record = snapshot.data();
  if (!record || record.key !== key || record.schemaVersion !== 1 || !/^[a-f0-9]{64}$/.test(record.version) || !Number.isInteger(record.chunkCount) || record.chunkCount < 1 || record.chunkCount > 100) {
    throw new Error(`Missing or invalid content: ${key}`);
  }
  return { version: record.version as string, chunkCount: record.chunkCount as number };
}, ["learning-manifest-v1"], cacheOptions);

// Cache each chunk separately: full shadowing catalogs exceed Next.js's 2 MB item limit.
const readChunk = unstable_cache(async (key: string, version: string, index: number) => {
  const ref = adminDb().collection("learningContent").doc(contentId(key)).collection("contentChunks").doc(`${version}-${index}`);
  const [chunk] = await adminDb().getAll(ref);
  const payload = chunk.data()?.payload;
  if (typeof payload !== "string") throw new Error(`Missing content chunk: ${key}`);
  return payload;
}, ["learning-chunk-v1"], cacheOptions);

// Only this adapter knows about Firestore. Callers use logical keys and plain JSON.
export async function readContent<T>(key: string): Promise<T> {
  contentId(key);
  let provider = process.env.CONTENT_SOURCE ?? "local";
  if (usesEntities()) {
    try {
      return await readEntityDataset(key) as T;
    } catch (error) {
      if (!isAdminConfigError(error)) throw error;
      console.warn(`Firebase Admin is not configured; serving local content for ${key}`);
      provider = "local";
    }
  }
  if (provider === "local") {
    const relative = key.startsWith("study/") ? `app/${key}.json` : `app/data/${key}.json`;
    return JSON.parse(await readFile(path.join(process.cwd(), relative), "utf8")) as T;
  }
  if (provider !== "firestore") throw new Error("Invalid CONTENT_SOURCE");
  const record = await readManifest(key);
  const chunks = await Promise.all(Array.from({ length: record.chunkCount }, (_, i) => readChunk(key, record.version, i)));
  return decodeContent(record.version, chunks) as T;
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
