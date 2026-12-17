export type ManagedQuestion = { num: number; question: string; options: string[]; points: number; context?: string; image?: string; images?: string[]; optionImages?: string[]; group?: { title?: string; image?: string; context?: string }; type?: string };
export type ManagedExam = { questions: ManagedQuestion[]; answers: Record<string, number> };
export function parseExamContent(body: string): ManagedExam {
  const fail = () => { throw new Error("Đề thi cần 1–100 câu hỏi, mỗi câu có 4 lựa chọn, điểm dương và đáp án từ 1 đến 4."); };
  let data: ManagedExam;
  try { data = JSON.parse(body); } catch { return fail(); }
  if (!data || !Array.isArray(data.questions) || data.questions.length < 1 || data.questions.length > 100 || !data.answers || typeof data.answers !== "object") return fail();
  const nums = new Set<number>();
  const safeMedia = (url: unknown) => typeof url === "string" && /^\/(?!\/)[^\\\s]*$/.test(url);
  for (const q of data.questions) {
    if (q && typeof q === "object") {
      const legacy = q as unknown as Record<string, unknown>;
      if (!q.options && Array.isArray(legacy.sequences)) q.options = legacy.sequences as string[];
      if (q.context == null) q.context = "";
      if (Array.isArray(legacy.context) && legacy.context.every((s) => typeof s === "string")) q.context = legacy.context.join("\n");
    }
    if (!q || !Number.isInteger(q.num) || q.num < 1 || q.num > 100 || nums.has(q.num)
      || typeof q.question !== "string" || !Array.isArray(q.options) || q.options.length !== 4 || !q.options.every((s) => typeof s === "string")
      || !Number.isFinite(q.points) || q.points <= 0 || q.points > 100 || ![1, 2, 3, 4].includes(data.answers[String(q.num)])) return fail();
    if (q.context != null && typeof q.context !== "string") return fail();
    if (q.image != null && !safeMedia(q.image)) return fail();
    if (q.type === "image_choice" && !q.options.every(safeMedia)) return fail();
    for (const images of [q.images, q.optionImages]) if (images != null && (!Array.isArray(images) || !images.every(safeMedia))) return fail();
    if (q.group != null && (typeof q.group !== "object" || (q.group.title != null && typeof q.group.title !== "string") || (q.group.context != null && typeof q.group.context !== "string") || (q.group.image != null && !safeMedia(q.group.image)))) return fail();
    nums.add(q.num);
  }
  return data;
}
