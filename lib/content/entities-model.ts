export const entityKinds = {
  exams: "Đề thi", questions: "Câu hỏi", films: "Phim", lessons: "Bài / tập luyện",
  captions: "Câu phụ đề", vocabulary: "Từ vựng", hanja: "Hán–Hàn",
  antonyms: "Cặp trái nghĩa", synonyms: "Nhóm đồng nghĩa", grammar: "Mẫu ngữ pháp",
} as const;
export type EntityKind = keyof typeof entityKinds;
export type EntityData = Record<string, unknown>;
export type LearningEntity = { id: string; data: EntityData; revision: number; deleted: boolean; updatedAt: number };
export type EntityScope = { kind: EntityKind; parent?: string };
export type ExamCatalogEntry = { id: string; year: number; sections: string[] };

export function entityKind(value: unknown): EntityKind {
  if (typeof value !== "string" || !Object.hasOwn(entityKinds, value)) throw new Error("Loại nội dung không hợp lệ.");
  return value as EntityKind;
}
export function entityId(value: unknown): string {
  if (typeof value !== "string" || !/^[a-zA-Z0-9_-]{1,120}$/.test(value)) throw new Error("Mã chỉ gồm chữ không dấu, số, gạch ngang hoặc gạch dưới (tối đa 120 ký tự).");
  return value;
}
export function entityCollection({ kind, parent }: EntityScope): string {
  if (kind === "questions" || kind === "captions") {
    return `learning${kind === "questions" ? "Exams" : "Lessons"}/${entityId(parent)}/${kind}`;
  }
  return `learning${kind[0].toUpperCase()}${kind.slice(1)}`;
}
export const entityTag = (scope: EntityScope) => `learning:${entityCollection(scope)}`;
export const examDocumentId = (id: string, level: string, section: string) =>
  `${id}-${level === "TOPIK I" ? "topik-i" : "topik-ii"}-${section === "읽기" || section === "reading" ? "reading" : "listening"}`;

export function entityTitle(kind: EntityKind, data: EntityData) {
  if (kind === "questions") return `Câu ${data.num} · ${String(data.question ?? "").slice(0, 90)}`;
  if (kind === "captions") return `${data.start}s · ${String(data.korean ?? "").slice(0, 100)}`;
  return String(data.title ?? data.term ?? data.korean ?? data.headword ?? "Chưa đặt tên");
}

const text = (v: unknown, required = true) => typeof v === "string" && (!required || v.trim().length > 0);
const finite = (v: unknown) => typeof v === "number" && Number.isFinite(v);
export function safeMediaReference(v: unknown) {
  if (!text(v)) return false;
  const value = v as string;
  return /^\/(?!\/)[^\s\\]*$/.test(value) || /^https:\/\/[^\s\\]+$/.test(value);
}

/** Validate one independent record, never a whole catalog or binary media. */
export function validateEntity(kind: EntityKind, raw: unknown): EntityData {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Nội dung phải là một mục dữ liệu.");
  const d = raw as EntityData;
  if (new TextEncoder().encode(JSON.stringify(d)).length > (kind === "questions" || kind === "captions" ? 60_000 : 8_000)) throw new Error("Nội dung mục quá lớn. Tách nội dung thành từng câu.");
  const fail = (message: string): never => { throw new Error(message); };
  for (const key of ["media", "source", "poster", "filmPoster", "captions", "audio", "image"]) {
    if (d[key] != null && d[key] !== "" && !safeMediaReference(d[key])) fail("Đường dẫn media phải là đường dẫn R2 hoặc URL HTTPS.");
  }
  if (kind === "exams") {
    if (!/^\d{1,8}$/.test(String(d.examId)) || !["TOPIK I", "TOPIK II"].includes(String(d.level)) || !["reading", "listening"].includes(String(d.section)) || !Number.isInteger(d.year) || Number(d.year) < 1990 || Number(d.year) > 2200) fail("Điền mã kỳ thi, năm, cấp độ và kỹ năng hợp lệ.");
  } else if (kind === "questions") {
    const choices = d.options ?? d.sequences;
    if (!Number.isInteger(d.num) || Number(d.num) < 1 || Number(d.num) > 100 || !finite(d.points) || Number(d.points) <= 0 || Number(d.points) > 100 || ![1, 2, 3, 4].includes(Number(d.answer)) || typeof d.answer !== "number" || !Array.isArray(choices) || choices.length !== 4 || !choices.every(v => text(v, false))) fail("Câu hỏi cần số thứ tự 1–100, điểm dương, 4 lựa chọn và đáp án 1–4.");
    if (d.question != null && !text(d.question, false)) fail("Câu hỏi phải là văn bản.");
    if (d.context != null && !text(d.context, false) && !(Array.isArray(d.context) && d.context.every(v => text(v, false)))) fail("Ngữ cảnh không hợp lệ.");
  } else if (kind === "films") {
    if (!text(d.title) || !safeMediaReference(d.poster)) fail("Phim cần tên và đường dẫn ảnh bìa R2.");
  } else if (kind === "lessons") {
    if (!text(d.title) || !["short", "film"].includes(String(d.category)) || !safeMediaReference(d.media) || !safeMediaReference(d.poster) || !finite(d.duration) || Number(d.duration) <= 0) fail("Bài luyện cần tên, loại, video R2, ảnh bìa và thời lượng dương.");
    if (d.category === "film") entityId(d.filmId);
    if (d.episode != null && (!Number.isInteger(d.episode) || Number(d.episode) < 1)) fail("Số tập phải là số nguyên dương.");
    if ("sentences" in d || "wordTimes" in d) fail("Thêm từng câu ở mục Câu phụ đề, không lưu toàn bộ phụ đề vào bài luyện.");
  } else if (kind === "captions") {
    if (!text(d.korean) || !text(d.vietnamese, false) || !finite(d.start) || !finite(d.end) || Number(d.start) < 0 || Number(d.end) <= Number(d.start)) fail("Câu phụ đề cần lời Hàn, bản dịch và mốc kết thúc lớn hơn mốc bắt đầu.");
    if (d.wordTimes != null && (!Array.isArray(d.wordTimes) || !d.wordTimes.every(w => w && finite(w.start) && finite(w.end) && w.start >= 0 && w.end >= w.start))) fail("Mốc từng từ không hợp lệ.");
  } else if (kind === "vocabulary") {
    if (!text(d.term) || !text(d.headword) || !text(d.meaning)) fail("Điền từ, từ gốc và nghĩa.");
  } else if (kind === "hanja") {
    if (!Number.isInteger(d.index) || Number(d.index) < 1 || !text(d.korean) || !text(d.sinoVietnamese)) fail("Điền số thứ tự, từ Hàn và âm Hán–Việt.");
  } else {
    if (!text(d.term) || !text(d.meaning)) fail("Điền mẫu/từ và nghĩa.");
    if (kind === "antonyms" && (!text(d.antonym) || !text(d.antonymMeaning))) fail("Điền từ trái nghĩa và nghĩa.");
    if (kind === "synonyms" && (!Array.isArray(d.synonyms) || !d.synonyms.length || !d.synonyms.every(v => text(v)) || !text(d.explanation, false))) fail("Điền danh sách mẫu đồng nghĩa và giải thích.");
    if (kind === "grammar" && (!Number.isInteger(d.id) || Number(d.id) < 1 || !text(d.tip, false) || !text(d.example, false))) fail("Điền số thứ tự, mẹo nhớ và ví dụ.");
  }
  return d;
}

export function examHasSection(exam: { sections?: readonly string[] }, level: string, section: string) {
  const slug = `${level === "TOPIK I" ? "topik-i" : "topik-ii"}-${section === "읽기" || section === "reading" ? "reading" : "listening"}`;
  return !exam.sections || exam.sections.includes(slug);
}
