import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Story } from './model';
import { glossesForStory, type DictionaryEntry } from './gloss';

function storyWith(ko: string, words: Story['words'] = []): Story {
  return {
    id: 'sample', title: 'T', subtitle: 'S', description: 'D', source: 'N',
    introduction: [], chapters: [{ id: 'c1', title: 'C', paragraphs: [{ id: 'p1', ko, vi: 'Một câu.' }] }],
    words, questions: [],
  };
}
const dictionary: Record<string, DictionaryEntry> = {
  아버지: { headword: '아버지', meaning: 'cha, ba, bố', partOfSpeech: '명사' },
  재미있: { headword: '재미있다', meaning: 'thú vị', partOfSpeech: '형용사' },
  그리: { headword: '그리', meaning: 'chỗ đó', partOfSpeech: '부사' },
  일이: { headword: '일일이', meaning: 'từng cái', partOfSpeech: '부사' },
  눈이: { headword: '까막눈이', meaning: 'người mù chữ', partOfSpeech: '명사' },
  사람: { headword: '사람', meaning: 'con người', partOfSpeech: '명사' },
  시간: { headword: '시간', meaning: 'thời gian', partOfSpeech: '명사' },
};

describe('story vocabulary glosses', () => {
  it('keeps the root and meaning for a noun with a particle', () => {
    const gloss = glossesForStory(storyWith('아버지가 왔습니다.'), dictionary).find(item => item.form === '아버지가');
    expect(gloss).toMatchObject({ headword: '아버지', meaning: 'cha, ba, bố', note: 'Danh từ' });
  });
  it('resolves a conjugated adjective to its dictionary root', () => {
    const gloss = glossesForStory(storyWith('정말 재미있는 이야기입니다.'), dictionary).find(item => item.form === '재미있는');
    expect(gloss).toMatchObject({ headword: '재미있다', meaning: 'thú vị', note: 'Tính từ' });
  });
  it('does not attach a shorter unrelated headword', () => {
    const glosses = glossesForStory(storyWith('그리고 일이라고 눈이었습니다.'), dictionary);
    expect(glosses.map(item => item.headword)).not.toEqual(expect.arrayContaining(['그리', '일일이', '까막눈이']));
  });
  it('prefers the story note when a curated form is inside the word', () => {
    const words: Story['words'] = [{ id: 'time', term: '시간', forms: ['시간'], meaning: 'thời gian trong truyện', note: 'Khoảng thời gian của câu chuyện.' }];
    const glosses = glossesForStory(storyWith('시간이 없어요.', words), dictionary);
    const curated = glosses.find(item => item.wordId === 'time');
    expect(curated).toMatchObject({ form: '시간', headword: '시간', note: 'Khoảng thời gian của câu chuyện.' });
    expect(glosses.some(item => item.form === '시간이')).toBe(false);
  });
});

describe('published story coverage', () => {
  const story = JSON.parse(readFileSync('data/imports/stories/truyen-ma-355.json', 'utf8')) as Story;
  const vocabulary = JSON.parse(readFileSync('app/data/vocabulary-vi.json', 'utf8')) as Record<string, DictionaryEntry>;
  const glosses = glossesForStory(story, vocabulary);

  it('underlines far more words than the curated list', () => {
    expect(glosses.filter(item => !item.wordId).length).toBeGreaterThan(500);
  });
  it('keeps curated roots and rejects known false stems', () => {
    expect(glosses.find(item => item.wordId === 'hospital')).toMatchObject({ headword: '병원' });
    expect(glosses.some(item => item.form === '그리고' && item.headword === '그리')).toBe(false);
    expect(glosses.some(item => item.headword === '일일이' || item.headword === '까막눈이')).toBe(false);
    expect(glosses.some(item => item.headword === '아버지')).toBe(true);
    for (const gloss of glosses.filter(item => !item.wordId)) {
      const stem = gloss.headword.endsWith('다') ? gloss.headword.slice(0, -1) : gloss.headword;
      expect(gloss.form.startsWith(stem), `${gloss.form} → ${gloss.headword}`).toBe(true);
    }
  });
});
