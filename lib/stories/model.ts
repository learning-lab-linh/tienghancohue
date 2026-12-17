export type Paragraph = { id: string; ko: string; vi: string };
export type StoryWord = { id: string; term: string; forms: string[]; meaning: string; note: string };
export type StoryQuestion = { question: string; options: string[]; correct: number; explanation: string };
export type StoryChapter = { id: string; title: string; paragraphs: Paragraph[] };
export type Story = {
  id: string; title: string; subtitle: string; description: string; source: string;
  introduction: Paragraph[]; chapters: StoryChapter[]; words: StoryWord[]; questions: StoryQuestion[];
};
export type StorySummary = Pick<Story, 'id' | 'title' | 'subtitle' | 'description' | 'source'> & { chapterCount: number; paragraphCount: number };
export type ReadingProgress = { chapterId: string; paragraphId: string; completedChapters: string[]; savedWordIds: string[]; quizAnswers: Record<string, number> };
export type ReadingAction =
  | { type: 'position'; chapterId: string; paragraphId: string }
  | { type: 'complete'; chapterId: string }
  | { type: 'word'; wordId: string; saved: boolean }
  | { type: 'quiz'; question: number; answer: number };
export type ReadingBounds = { chapterIds: string[]; paragraphIds: string[]; wordIds: string[]; quizOptions: number[] };
export const emptyProgress = (): ReadingProgress => ({ chapterId: '', paragraphId: '', completedChapters: [], savedWordIds: [], quizAnswers: {} });

export function parseBilingualText(text: string): Paragraph[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (!lines.length || lines.length % 2) throw new Error('Mỗi đoạn tiếng Hàn phải có một đoạn tiếng Việt đi kèm.');
  return Array.from({ length: lines.length / 2 }, (_, i) => {
    const [ko, vi] = lines.slice(i * 2, i * 2 + 2);
    if (!/[가-힣]/.test(ko) || !/[a-zA-ZÀ-ỹ]/.test(vi)) throw new Error(`Sai cặp ngôn ngữ tại đoạn ${i + 1}.`);
    return { id: `p${String(i + 1).padStart(4, '0')}`, ko, vi };
  });
}

export function readingBounds(story: Story): ReadingBounds {
  return { chapterIds: story.chapters.map(c => c.id), paragraphIds: story.chapters.flatMap(c => c.paragraphs.map(p => p.id)), wordIds: story.words.map(w => w.id), quizOptions: story.questions.map(q => q.options.length) };
}

export function applyReadingAction(current: ReadingProgress, input: unknown, bounds: ReadingBounds): ReadingProgress {
  if (!input || typeof input !== 'object') throw new Error('Thao tác không hợp lệ.');
  const action = input as ReadingAction;
  switch (action.type) {
    case 'position':
      if (!bounds.chapterIds.includes(action.chapterId) || !bounds.paragraphIds.includes(action.paragraphId)) break;
      return { ...current, chapterId: action.chapterId, paragraphId: action.paragraphId };
    case 'complete':
      if (!bounds.chapterIds.includes(action.chapterId)) break;
      return { ...current, completedChapters: [...new Set([...current.completedChapters, action.chapterId])] };
    case 'word':
      if (!bounds.wordIds.includes(action.wordId) || typeof action.saved !== 'boolean') break;
      return { ...current, savedWordIds: action.saved ? [...new Set([...current.savedWordIds, action.wordId])] : current.savedWordIds.filter(id => id !== action.wordId) };
    case 'quiz':
      if (!Number.isInteger(action.question) || !Number.isInteger(action.answer) || action.question < 0 || action.question >= bounds.quizOptions.length || action.answer < 0 || action.answer >= bounds.quizOptions[action.question]) break;
      return { ...current, quizAnswers: { ...current.quizAnswers, [action.question]: action.answer } };
  }
  throw new Error('Thao tác hoặc vị trí đọc không hợp lệ.');
}
