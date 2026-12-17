import type { Story } from './model';
export function validateStory(input: unknown): Story {
  const fail = (): never => { throw new Error('Truyện chưa sẵn sàng: kiểm tra nội dung Hàn–Việt, mã đoạn, từ vựng và đáp án.'); };
  if (!input || typeof input !== 'object') return fail();
  const s = input as Story;
  const text = (v: unknown) => typeof v === 'string' && v.trim().length > 0;
  const id = (v: unknown) => typeof v === 'string' && /^[a-z0-9-]{1,80}$/.test(v);
  if (!id(s.id) || ![s.title, s.subtitle, s.description, s.source].every(text) || !Array.isArray(s.chapters) || !s.chapters.length || !Array.isArray(s.introduction) || !Array.isArray(s.words) || !Array.isArray(s.questions)) return fail();
  const chapterIds = new Set<string>(), paragraphIds = new Set<string>(), wordIds = new Set<string>();
  for (const chapter of s.chapters) {
    if (!chapter || !id(chapter.id) || chapterIds.has(chapter.id) || !text(chapter.title) || !Array.isArray(chapter.paragraphs) || !chapter.paragraphs.length) return fail();
    chapterIds.add(chapter.id);
  }
  for (const p of [...s.introduction, ...s.chapters.flatMap(c => c.paragraphs)]) {
    if (!p || !id(p.id) || paragraphIds.has(p.id) || !text(p.ko) || !/[가-힣]/.test(p.ko) || !text(p.vi)) return fail();
    paragraphIds.add(p.id);
  }
  for (const word of s.words) {
    if (!word || !id(word.id) || wordIds.has(word.id) || ![word.term, word.meaning, word.note].every(text) || !Array.isArray(word.forms) || !word.forms.length || !word.forms.every(text)) return fail();
    if (!s.chapters.some(c => c.paragraphs.some(p => word.forms.some(f => p.ko.includes(f))))) return fail();
    wordIds.add(word.id);
  }
  for (const q of s.questions) {
    if (!q || !text(q.question) || !text(q.explanation) || !Array.isArray(q.options) || q.options.length < 2 || !q.options.every(text) || !Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) return fail();
  }
  if (new TextEncoder().encode(JSON.stringify(s)).length > 700_000) throw new Error('Truyện quá lớn; tách thành nhiều tập dưới 700 KB.');
  return s;
}
