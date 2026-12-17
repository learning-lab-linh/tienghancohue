import { describe, expect, it } from 'vitest';
import { parseBilingualText, applyReadingAction, emptyProgress } from './model';

describe('bilingual import', () => {
  it('preserves paired paragraphs and ignores blank lines/BOM', () => {
    expect(parseBilingualText('\uFEFF안녕하세요.\nXin chào.\n\n이야기입니다.\nMột câu chuyện.')).toEqual([
      { id: 'p0001', ko: '안녕하세요.', vi: 'Xin chào.' }, { id: 'p0002', ko: '이야기입니다.', vi: 'Một câu chuyện.' },
    ]);
  });
  it('rejects missing translations and reversed language pairs', () => {
    expect(() => parseBilingualText('이야기\n')).toThrow();
    expect(() => parseBilingualText('Tiếng Việt\n한국어')).toThrow();
  });
});
const bounds = { chapterIds: ['c01', 'c02'], paragraphIds: ['p0001', 'p0002'], wordIds: ['story'], quizOptions: [3, 3] };
describe('reading state', () => {
  it('merges completed chapters and validates positions', () => {
    const first = applyReadingAction(emptyProgress(), { type: 'complete', chapterId: 'c01' }, bounds);
    expect(applyReadingAction(first, { type: 'complete', chapterId: 'c01' }, bounds).completedChapters).toEqual(['c01']);
    expect(() => applyReadingAction(first, { type: 'position', chapterId: 'evil', paragraphId: 'p0001' }, bounds)).toThrow();
  });
  it('saves and removes known vocabulary only', () => {
    const saved = applyReadingAction(emptyProgress(), { type: 'word', wordId: 'story', saved: true }, bounds);
    expect(saved.savedWordIds).toEqual(['story']);
    expect(applyReadingAction(saved, { type: 'word', wordId: 'story', saved: false }, bounds).savedWordIds).toEqual([]);
    expect(() => applyReadingAction(saved, { type: 'word', wordId: 'unknown', saved: true }, bounds)).toThrow();
  });
  it('rejects forged quiz scores and invalid answer indexes', () => {
    expect(() => applyReadingAction(emptyProgress(), { type: 'quiz', question: 0, answer: 3 }, bounds)).toThrow();
    expect(applyReadingAction(emptyProgress(), { type: 'quiz', question: 0, answer: 1 }, bounds).quizAnswers).toEqual({ '0': 1 });
  });
});
