import type { Story } from './model';

export type DictionaryEntry = { headword: string; meaning: string; partOfSpeech?: string } | null;
export type ReadingGloss = { form: string; headword: string; meaning: string; note: string; wordId?: string };

const blockedPos = new Set(['조사', '어미', '접사']);
const posLabel: Record<string, string> = {
  명사: 'Danh từ', 동사: 'Động từ', 형용사: 'Tính từ', 부사: 'Trạng từ', 대명사: 'Đại từ',
  관형사: 'Định từ', 감탄사: 'Thán từ', 수사: 'Số từ', '의존 명사': 'Danh từ phụ thuộc',
  '보조 동사': 'Trợ động từ', '보조 형용사': 'Trợ tính từ',
};
const nounSuffixes = ['이었습니다', '였습니다', '이었는데', '였는데', '이었어요', '였어요', '으로부터', '에서는', '에서도', '에게는', '이라면', '처럼', '부터', '까지', '에서', '에게', '한테', '으로', '에는', '에도', '이랑', '이나', '께서', '들은', '들이', '들의', '입니다', '이에요', '예요', '은', '는', '이', '가', '을', '를', '과', '와', '도', '만', '의', '로', '께', '들'].sort((a, b) => b.length - a.length);
const verbSuffixes = ['셨습니다', '었습니다', '았습니다', '했습니다', '겠습니다', '합니다', '었어요', '았어요', '했어요', '겠어요', '었는데', '았는데', '했는데', '습니다', '하세요', '해요', '하는', '해서', '하면', '하고', '했다', '으면서', '으려고', '지만', '니까', '세요', '어요', '아요', '여요', '으시', '은', '는', '을', '시', '신', '고', '서', '면', '요', '다'].sort((a, b) => b.length - a.length);

type Index = { nouns: Map<string, Exclude<DictionaryEntry, null>>; stems: Map<string, Exclude<DictionaryEntry, null>> };

function peeled(token: string, suffixes: string[]) {
  const result: string[] = [];
  let rest = token;
  for (let step = 0; step < 3; step += 1) {
    const suffix = suffixes.find(item => rest.endsWith(item) && rest.length - item.length >= 1);
    if (!suffix) break;
    rest = rest.slice(0, -suffix.length);
    result.push(rest);
  }
  return result;
}

function buildIndex(dictionary: Record<string, DictionaryEntry>): Index {
  const nouns: Index['nouns'] = new Map();
  const stems: Index['stems'] = new Map();
  for (const [key, entry] of Object.entries(dictionary)) {
    if (!entry?.headword || !entry.meaning || blockedPos.has(entry.partOfSpeech ?? '')) continue;
    if (entry.headword.startsWith('-') || /\s/.test(entry.headword)) continue;
    const stem = entry.headword.endsWith('다') ? entry.headword.slice(0, -1) : '';
    if (key !== entry.headword && key !== stem) continue;
    if (key === entry.headword) nouns.set(key, entry);
    if (stem && (key === entry.headword || key === stem)) stems.set(stem, entry);
  }
  return { nouns, stems };
}

function lookup(token: string, index: Index) {
  const noun = index.nouns.get(token) ?? peeled(token, nounSuffixes).map(part => index.nouns.get(part)).find(entry => entry);
  if (noun) return noun;
  for (const stem of [token, ...peeled(token, verbSuffixes)]) {
    const entry = index.stems.get(stem);
    if (entry?.headword.endsWith('다') && entry.headword.slice(0, -1) === stem) return entry;
  }
  return null;
}

function tokensIn(text: string) {
  return text.split(/\s+/).map(part => part.replace(/[^\uac00-\ud7a3]/g, '')).filter(token => token.length >= 2);
}

export function glossesForStory(story: Story, dictionary: Record<string, DictionaryEntry>): ReadingGloss[] {
  const curated = story.words.flatMap(word => word.forms.map(form => ({
    form, headword: word.term, meaning: word.meaning, note: word.note, wordId: word.id,
  })));
  const forms = new Set(curated.map(item => item.form));
  const index = buildIndex(dictionary);
  const texts = [...story.introduction.map(item => item.ko), ...story.chapters.flatMap(chapter => chapter.paragraphs.map(item => item.ko))];
  const seen = new Set<string>();
  const lookedUp: ReadingGloss[] = [];
  for (const token of texts.flatMap(tokensIn)) {
    if (seen.has(token) || [...forms].some(form => form.length >= 2 && token.includes(form))) continue;
    seen.add(token);
    const entry = lookup(token, index);
    if (!entry) continue;
    lookedUp.push({ form: token, headword: entry.headword, meaning: entry.meaning, note: posLabel[entry.partOfSpeech ?? ''] ?? '' });
  }
  return [...curated, ...lookedUp];
}
