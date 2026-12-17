import { describe, expect, it } from 'vitest';
import story from '@/data/imports/stories/truyen-ma-355.json';
import { validateStory } from './validation';
describe('publication validation', () => {
  it('accepts the complete bilingual import with unique paragraphs', () => {
    const accepted = validateStory(story);
    expect(accepted.chapters.flatMap(c => c.paragraphs).length + accepted.introduction.length).toBe(576);
    expect(accepted.chapters).toHaveLength(24);
  });
  it('rejects untranslated drafts and duplicate paragraphs', () => {
    expect(() => validateStory({ status: 'needs-translation', paragraphs: [{ vi: 'Xin chào', ko: '' }] })).toThrow();
    const duplicate = structuredClone(story);
    duplicate.chapters[0].paragraphs[1].id = duplicate.chapters[0].paragraphs[0].id;
    expect(() => validateStory(duplicate)).toThrow();
    const untranslated = structuredClone(story);
    untranslated.chapters[0].paragraphs[0].ko = '';
    expect(() => validateStory(untranslated)).toThrow();
  });
  it('rejects invalid quiz answers and words absent from the text', () => {
    const invalid = structuredClone(story); invalid.questions[0].correct = 10;
    expect(() => validateStory(invalid)).toThrow();
    const absent = structuredClone(story); absent.words[0].forms = ['nonexistent'];
    expect(() => validateStory(absent)).toThrow();
  });
});
