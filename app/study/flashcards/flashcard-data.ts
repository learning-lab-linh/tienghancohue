import { grammarExamplesByTerm } from "./grammar-examples";

export type FlashcardSource = {
  term: string;
  meaning?: string;
  partOfSpeech?: string;
  count: number;
};

export type FlashcardExample = {
  korean: string;
  vietnamese: string;
  highlight?: string;
};

export type VocabularyFlashcard = {
  term: string;
  meaning: string;
  examples: FlashcardExample[];
  count: number;
};

export type GrammarFlashcard = {
  term: string;
  meaning: string;
  examples: FlashcardExample[];
  count: number;
};

export type FlashcardKind = "vocabulary" | "grammar";

type GrammarPattern = {
  term: string;
  meaning: string;
  expressions: readonly RegExp[];
};

export type { GrammarPattern };

type UsageContext =
  | "place"
  | "food"
  | "person"
  | "time"
  | "study"
  | "work"
  | "health"
  | "transport"
  | "weather"
  | "communication"
  | "verb"
  | "adjective"
  | "adverb"
  | "general";

const instructionPattern = /고르십시오|무엇입니까|알맞은 것|다음을|빈칸|중심 내용|들은 내용|윗글|보기/;
const particlePattern = /(에서|에게|으로|까지|부터|처럼|보다|을|를|은|는|이|가|에|의|도|만|와|과|로)$/;

export function shuffleFlashcards<T>(cards: readonly T[], random: () => number = Math.random): T[] {
  const shuffled = [...cards];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function cleanExamText(text: string) {
  return text.replace(/<[^>]*>/g, " ").replace(/&(?:nbsp|lt|gt|amp);/gi, " ").replace(/\s+/g, " ").trim();
}

function splitExamSentences(text: string) {
  return cleanExamText(text)
    .split(/(?<=[.?!])\s+/)
    .map((sentence) => sentence.replace(/^[※*\d.\s]+/, "").trim())
    .filter((sentence) => sentence.length >= 8 && sentence.length <= 96 && !instructionPattern.test(sentence));
}

function scoreExamSentence(sentence: string, term: string) {
  let score = 0;
  if (sentence.includes(term)) score += 4;
  if (sentence.length >= 10 && sentence.length <= 48) score += 3;
  if (/^(저는|민수|오늘|내일|어제|지금|우리|친구|아파서)/.test(sentence)) score += 2;
  if (/(?:습니다|어요|아요|해요|였어요|갔어요|만났어요|있어요)$/.test(sentence)) score += 2;
  if (sentence.startsWith("…") || sentence.includes("( )")) score -= 4;
  return score;
}

function clipAroundTerm(sentence: string, term: string) {
  const index = sentence.indexOf(term);
  if (index < 0) return sentence.slice(0, 80).trim();
  const start = Math.max(0, index - 24);
  const end = Math.min(sentence.length, index + term.length + 40);
  return `${start > 0 ? "…" : ""}${sentence.slice(start, end).trim()}${end < sentence.length ? "…" : ""}`;
}

function bestExamSentence(term: string, texts: readonly string[]) {
  return bestExamSentences(term, texts, 1)[0];
}

function collectExamSentences(texts: readonly string[]) {
  const seen = new Set<string>();
  const sentences: string[] = [];
  for (const text of texts) {
    for (const sentence of splitExamSentences(text)) {
      if (seen.has(sentence)) continue;
      seen.add(sentence);
      sentences.push(sentence);
    }
  }
  return sentences;
}

function topRankedSentences(
  bucket: Map<string, number>,
  limit: number,
) {
  return [...bucket.entries()]
    .sort((left, right) => right[1] - left[1])
    .map(([sentence]) => sentence)
    .slice(0, limit);
}

export function buildVocabularyExampleIndex(texts: readonly string[], terms: readonly string[]) {
  const sentences = collectExamSentences(texts);
  const byTerm = new Map<string, Map<string, number>>();
  for (const term of terms) byTerm.set(term, new Map());

  for (const sentence of sentences) {
    for (const term of terms) {
      if (!sentence.includes(term)) continue;
      const candidate = sentence.length <= 80 ? sentence : clipAroundTerm(sentence, term);
      const score = scoreExamSentence(candidate, term);
      const bucket = byTerm.get(term)!;
      const current = bucket.get(candidate) ?? -Infinity;
      if (score > current) bucket.set(candidate, score);
    }
  }

  return new Map(
    terms.map((term) => [term, topRankedSentences(byTerm.get(term) ?? new Map(), 2)]),
  );
}

function bestExamSentences(term: string, texts: readonly string[], limit: number) {
  const ranked: Array<{ sentence: string; score: number }> = [];
  for (const text of texts) {
    for (const sentence of splitExamSentences(text)) {
      if (!sentence.includes(term)) continue;
      const candidate = sentence.length <= 80 ? sentence : clipAroundTerm(sentence, term);
      ranked.push({ sentence: candidate, score: scoreExamSentence(candidate, term) });
    }
  }
  ranked.sort((left, right) => right.score - left.score);
  const seen = new Set<string>();
  const results: string[] = [];
  for (const item of ranked) {
    if (seen.has(item.sentence)) continue;
    seen.add(item.sentence);
    results.push(item.sentence);
    if (results.length >= limit) break;
  }
  return results;
}

export function pickExampleSentence(term: string, texts: readonly string[]) {
  return bestExamSentence(term, texts);
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function primaryGloss(meaning: string) {
  return meaning.split(/[,;/]/)[0]!.trim();
}

function capitalize(value: string) {
  if (!value) return value;
  return value.charAt(0).toLocaleUpperCase("vi") + value.slice(1);
}

function lastHangul(word: string) {
  for (let index = word.length - 1; index >= 0; index -= 1) {
    if (/[가-힣]/.test(word[index]!)) return word[index]!;
  }
  return "";
}

function hasBatchim(word: string) {
  const hangul = lastHangul(word);
  const code = hangul.codePointAt(0);
  if (!hangul || code === undefined) return false;
  return (code - 0xac00) % 28 !== 0;
}

function objectParticle(term: string) {
  return hasBatchim(term) ? "을" : "를";
}

function subjectParticle(term: string) {
  return hasBatchim(term) ? "이" : "가";
}

function hashTerm(term: string) {
  let hash = 0;
  for (const char of term) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return hash;
}

function pickTemplate<T>(term: string, templates: readonly T[]) {
  return templates[hashTerm(term) % templates.length]!;
}

function inferUsageContext(meaning: string, partOfSpeech: string): UsageContext {
  const gloss = meaning.toLowerCase();
  if (partOfSpeech.includes("동사") || (/다$/.test(meaning) && !partOfSpeech.includes("명사"))) return "verb";
  if (partOfSpeech.includes("형용사")) return "adjective";
  if (partOfSpeech.includes("부사")) return "adverb";

  if (/trường|bệnh viện|công ty|cửa hàng|nhà|quán|chợ|ga|sân bay|ngân hàng|đảo|núi|biển|thành phố|nơi|chỗ|thư viện|siêu thị|nhà hàng/.test(gloss)) return "place";
  if (/ăn|uống|thức ăn|món|nước|cơm|bánh|trái|phở|thức/.test(gloss)) return "food";
  if (/bạn|người|anh|chị|em|bác sĩ|giáo viên|sinh viên|học sinh|mẹ|cha|ông|bà|vợ|chồng|đồng nghiệp/.test(gloss)) return "person";
  if (/thời gian|giờ|ngày|tuần|tháng|năm|hôm nay|hôm qua|ngày mai|buổi|lúc|khi/.test(gloss)) return "time";
  if (/học|bài|thi|đề|từ vựng|ngữ pháp|sách|kỳ thi|topik/.test(gloss)) return "study";
  if (/công việc|làm việc|lương|sếp|nhân viên|việc làm|tan ca|đi làm/.test(gloss)) return "work";
  if (/bệnh|đau|ốm|sức khỏe|thuốc|khám|sốt/.test(gloss)) return "health";
  if (/xe|bus|tàu|máy bay|đi lại|ga|sân bay|taxi|giao thông/.test(gloss)) return "transport";
  if (/thời tiết|trời|mưa|nắng|nóng|lạnh|gió|tuyết/.test(gloss)) return "weather";
  if (/hỏi|trả lời|nói|gọi|tin nhắn|điện thoại|hội thoại|thư|email|cuộc gọi/.test(gloss)) return "communication";
  return "general";
}

function heuristicTranslate(korean: string, meaning: string) {
  const gloss = primaryGloss(meaning);
  if (/갔어요/.test(korean) && /에/.test(korean)) return `Đã đi đến ${gloss}.`;
  if (/없습니다|없어요/.test(korean)) return `Không có ${gloss}.`;
  if (/있습니다|있어요/.test(korean)) return `Có ${gloss}.`;
  if (/일합니다|일해요/.test(korean)) return `Làm việc ở ${gloss}.`;
  if (/갑니다|가요|갔어요/.test(korean)) return `Đi đến ${gloss}.`;
  if (/좋습니다|좋아요/.test(korean)) return `${capitalize(gloss)} rất tốt.`;
  if (/옵니다/.test(korean)) return `${capitalize(gloss)} xảy ra.`;
  if (/춥습니다|추워요/.test(korean)) return "Trời lạnh.";
  if (/덥습니다|더워요/.test(korean)) return "Trời nóng.";
  if (/비가/.test(korean)) return "Trời mưa.";
  if (/만났어요|만나요/.test(korean)) return `Gặp ${gloss}.`;
  if (/의사입니다/.test(korean)) return `${capitalize(gloss)} là bác sĩ.`;
  if (/지키세요/.test(korean)) return `Hãy giữ ${gloss}.`;
  if (/삽니다|샀어요/.test(korean)) return `Mua ${gloss}.`;
  if (/먹었어요|먹어요|먹습니다/.test(korean)) return `Ăn ${gloss}.`;
  if (/마셨어요|마셔요|마십니다/.test(korean)) return `Uống ${gloss}.`;
  if (/아파서/.test(korean)) return `Vì đau nên đi ${gloss}.`;
  return undefined;
}

export function translateExampleSentence(korean: string, term: string, meaning: string) {
  const gloss = primaryGloss(meaning);
  const slotted = korean
    .replace(/[.?!…]+$/g, "")
    .trim()
    .replace(new RegExp(escapeRegex(term)), "□");
  if (!slotted.includes("□")) return heuristicTranslate(korean, meaning);

  const rules: Array<[RegExp, string]> = [
    [/^아파서 □에 갔어요$/, `Vì đau nên tôi đi ${gloss}.`],
    [/^저는 □에 갑니다$/, `Tôi đi đến ${gloss}.`],
    [/^내일 □에 가요$/, `Ngày mai tôi đến ${gloss}.`],
    [/^□에 갑니다$/, `Đi đến ${gloss}.`],
    [/^□에서 일합니다$/, `Làm việc ở ${gloss}.`],
    [/^□이 없습니다$/, `Không có ${gloss}.`],
    [/^□가 없습니다$/, `Không có ${gloss}.`],
    [/^오늘 □이 없어요$/, `Hôm nay không có ${gloss}.`],
    [/^오늘은 □가 좋습니다$/, `Hôm nay ${gloss} rất đẹp.`],
    [/^□가 좋습니다$/, `${capitalize(gloss)} rất tốt.`],
    [/^민수 씨의 □은 의사입니다$/, `${capitalize(gloss)} của anh Minsu là bác sĩ.`],
    [/^민수 씨의 □는 의사입니다$/, `${capitalize(gloss)} của anh Minsu là bác sĩ.`],
    [/^주말에 □을 만났어요$/, `Cuối tuần tôi gặp ${gloss}.`],
    [/^주말에 □를 만났어요$/, `Cuối tuần tôi gặp ${gloss}.`],
    [/^□을 꼭 지키세요$/, `Hãy giữ ${gloss}.`],
    [/^□를 꼭 지키세요$/, `Hãy giữ ${gloss}.`],
    [/^점심에 □을 먹었어요$/, `Buổi trưa tôi ăn ${gloss}.`],
    [/^점심에 □를 먹었어요$/, `Buổi trưa tôi ăn ${gloss}.`],
    [/^저는 □입니다$/, `Tôi là ${gloss}.`],
    [/^이것은 □입니다$/, `Đây là ${gloss}.`],
    [/^□입니다$/, `Là ${gloss}.`],
    [/^□이 있습니다$/, `Có ${gloss}.`],
    [/^□가 있습니다$/, `Có ${gloss}.`],
    [/^□을 배웁니다$/, `Học ${gloss}.`],
    [/^□를 배웁니다$/, `Học ${gloss}.`],
    [/^□을 삽니다$/, `Mua ${gloss}.`],
    [/^□를 삽니다$/, `Mua ${gloss}.`],
    [/^□에 있어요$/, `Ở ${gloss}.`],
    [/^□에서 만납니다$/, `Gặp nhau ở ${gloss}.`],
  ];

  return rules.find(([pattern]) => pattern.test(slotted))?.[1] ?? heuristicTranslate(korean, meaning);
}

const scenarioTemplates: Record<UsageContext, Array<(term: string, gloss: string) => FlashcardExample>> = {
  place: [
    (term, gloss) => ({ korean: `내일 ${term}에 가요.`, vietnamese: `Ngày mai tôi đến ${gloss}.` }),
    (term, gloss) => ({ korean: `${term}에서 일해요.`, vietnamese: `Làm việc ở ${gloss}.` }),
    (term, gloss) => ({ korean: `아파서 ${term}에 갔어요.`, vietnamese: `Vì đau nên tôi đi ${gloss}.` }),
  ],
  food: [
    (term, gloss) => ({ korean: `점심에 ${term}${objectParticle(term)} 먹었어요.`, vietnamese: `Buổi trưa tôi ăn ${gloss}.` }),
    (term, gloss) => ({ korean: `${term}${subjectParticle(term)} 정말 맛있어요.`, vietnamese: `${capitalize(gloss)} rất ngon.` }),
    (term, gloss) => ({ korean: `저는 ${term}${objectParticle(term)} 좋아해요.`, vietnamese: `Tôi thích ${gloss}.` }),
  ],
  person: [
    (term, gloss) => ({ korean: `주말에 ${term}${objectParticle(term)} 만났어요.`, vietnamese: `Cuối tuần tôi gặp ${gloss}.` }),
    (term, gloss) => ({ korean: `${term}와/과 함께 갔어요.`, vietnamese: `Tôi đi cùng ${gloss}.` }),
    (term, gloss) => ({ korean: `${term}에게 전화했어요.`, vietnamese: `Tôi gọi điện cho ${gloss}.` }),
  ],
  time: [
    (term, gloss) => ({ korean: `오늘 ${term}${subjectParticle(term)} 없어요.`, vietnamese: `Hôm nay không có ${gloss}.` }),
    (term, gloss) => ({ korean: `${term}${subjectParticle(term)} 더 필요해요.`, vietnamese: `Cần thêm ${gloss}.` }),
    (term, gloss) => ({ korean: `${term}${subjectParticle(term)} 없어서 못 갔어요.`, vietnamese: `Không có ${gloss} nên tôi không đi được.` }),
  ],
  study: [
    (term, gloss) => ({ korean: `매일 ${term}${objectParticle(term)} 공부해요.`, vietnamese: `Mỗi ngày tôi học ${gloss}.` }),
    (term, gloss) => ({ korean: `${term}${subjectParticle(term)} 어려워요.`, vietnamese: `${capitalize(gloss)} khó.` }),
    (term, gloss) => ({ korean: `시험 전에 ${term}${objectParticle(term)} 복습해요.`, vietnamese: `Trước kỳ thi tôi ôn ${gloss}.` }),
  ],
  work: [
    (term, gloss) => ({ korean: `오늘 ${term}${subjectParticle(term)} 많아요.`, vietnamese: `Hôm nay ${gloss} nhiều.` }),
    (term, gloss) => ({ korean: `${term}${subjectParticle(term)} 끝나고 집에 갔어요.`, vietnamese: `Sau ${gloss} tôi về nhà.` }),
    (term, gloss) => ({ korean: `회사에서 ${term}${objectParticle(term)} 합니다.`, vietnamese: `Làm ${gloss} ở công ty.` }),
  ],
  health: [
    (term, gloss) => ({ korean: `요즘 ${term}${subjectParticle(term)} 안 좋아요.`, vietnamese: `Dạo này ${gloss} không tốt.` }),
    (term, gloss) => ({ korean: `${term}${objectParticle(term)} 챙겨 먹어요.`, vietnamese: `Uống/ăn ${gloss} đều đặn.` }),
    (term, gloss) => ({ korean: `아파서 ${term}${objectParticle(term)} 샀어요.`, vietnamese: `Vì đau nên mua ${gloss}.` }),
  ],
  transport: [
    (term, gloss) => ({ korean: `${term}${objectParticle(term)} 타고 학교에 가요.`, vietnamese: `Đi ${gloss} đến trường.` }),
    (term, gloss) => ({ korean: `${term}${subjectParticle(term)} 늦었어요.`, vietnamese: `${capitalize(gloss)} bị trễ.` }),
    (term, gloss) => ({ korean: `매일 ${term}${objectParticle(term)} 이용해요.`, vietnamese: `Mỗi ngày dùng ${gloss}.` }),
  ],
  weather: [
    (term, gloss) => ({ korean: `오늘 ${term}${subjectParticle(term)} 좋지 않아요.`, vietnamese: `Hôm nay ${gloss} không tốt.` }),
    (term, gloss) => ({ korean: `내일 ${term}${subjectParticle(term)} 바뀔 거예요.`, vietnamese: `Ngày mai ${gloss} sẽ thay đổi.` }),
    (term, gloss) => ({ korean: `창밖 ${term}${subjectParticle(term)} 봤어요.`, vietnamese: `Nhìn ${gloss} ngoài cửa sổ.` }),
  ],
  communication: [
    (term, gloss) => ({ korean: `${term}${objectParticle(term)} 듣고 답했어요.`, vietnamese: `Nghe ${gloss} rồi trả lời.` }),
    (term, gloss) => ({ korean: `친구와 ${term}${objectParticle(term)} 나눴어요.`, vietnamese: `Trao đổi ${gloss} với bạn.` }),
    (term, gloss) => ({ korean: `${term}${subjectParticle(term)} 길어요.`, vietnamese: `${capitalize(gloss)} dài.` }),
  ],
  verb: [
    (term, gloss) => ({ korean: `내일 ${term}.`, vietnamese: `Ngày mai ${gloss}.` }),
    (term, gloss) => ({ korean: `친구와 함께 ${term}.`, vietnamese: `Cùng bạn ${gloss}.` }),
    (term, gloss) => ({ korean: `매일 아침에 ${term}.`, vietnamese: `Mỗi sáng ${gloss}.` }),
  ],
  adjective: [
    (term, gloss) => ({ korean: `오늘 날씨가 ${term}.`, vietnamese: `Hôm nay thời tiết ${gloss}.` }),
    (term, gloss) => ({ korean: `음식이 ${term}.`, vietnamese: `Đồ ăn ${gloss}.` }),
    (term, gloss) => ({ korean: `정말 ${term}.`, vietnamese: `Thật sự ${gloss}.` }),
  ],
  adverb: [
    (term, gloss) => ({ korean: `${term} 말해 주세요.`, vietnamese: `Hãy nói ${gloss}.` }),
    (term, gloss) => ({ korean: `${term} 공부해요.`, vietnamese: `Học ${gloss}.` }),
    (term, gloss) => ({ korean: `${term} 갑니다.`, vietnamese: `Đi ${gloss}.` }),
  ],
  general: [
    (term, gloss) => ({ korean: `이번 주에 ${term}${objectParticle(term)} 배웠어요.`, vietnamese: `Tuần này tôi học về ${gloss}.` }),
    (term, gloss) => ({ korean: `${term}${subjectParticle(term)} 정말 중요해요.`, vietnamese: `${capitalize(gloss)} rất quan trọng.` }),
    (term, gloss) => ({ korean: `시험에 ${term}${subjectParticle(term)} 자주 나와요.`, vietnamese: `${capitalize(gloss)} hay xuất hiện trong đề thi.` }),
  ],
};

function generatedExample(term: string, meaning: string, partOfSpeech = ""): FlashcardExample {
  const gloss = primaryGloss(meaning);
  const context = inferUsageContext(meaning, partOfSpeech);
  return pickTemplate(term, scenarioTemplates[context])(term, gloss);
}

function generatedExamples(term: string, meaning: string, partOfSpeech = "", count = 2): FlashcardExample[] {
  const gloss = primaryGloss(meaning);
  const context = inferUsageContext(meaning, partOfSpeech);
  const templates = scenarioTemplates[context];
  const examples: FlashcardExample[] = [];
  for (let offset = 0; examples.length < count && offset < templates.length; offset += 1) {
    const generated = templates[(hashTerm(term) + offset) % templates.length]!(term, gloss);
    if (examples.some((example) => example.korean === generated.korean)) continue;
    examples.push({ ...generated, highlight: term });
  }
  return examples;
}

export function buildFlashcardExamples(
  term: string,
  meaning: string,
  texts: readonly string[],
  partOfSpeech?: string,
  exampleIndex?: ReadonlyMap<string, readonly string[]>,
): FlashcardExample[] {
  const examKoreans = exampleIndex?.get(term) ?? bestExamSentences(term, texts, 2);
  const examples: FlashcardExample[] = examKoreans.flatMap((korean) => {
    const vietnamese = translateExampleSentence(korean, term, meaning);
    return vietnamese ? [{ korean, vietnamese, highlight: term }] : [];
  });

  for (const generated of generatedExamples(term, meaning, partOfSpeech, 3)) {
    if (examples.length >= 2) break;
    if (examples.some((example) => example.korean === generated.korean)) continue;
    examples.push(generated);
  }

  return examples.slice(0, 2);
}

export function buildFlashcardExample(
  term: string,
  meaning: string,
  examKorean?: string,
  partOfSpeech?: string,
): FlashcardExample {
  if (examKorean) {
    const vietnamese = translateExampleSentence(examKorean, term, meaning);
    if (vietnamese) return { korean: examKorean, vietnamese, highlight: term };
  }
  return generatedExamples(term, meaning, partOfSpeech, 1)[0] ?? generatedExample(term, meaning, partOfSpeech);
}

export function buildFlashcardDeck(
  items: FlashcardSource[],
  options?: { limit?: number },
): VocabularyFlashcard[] {
  const sortedItems = items
    .filter((item): item is FlashcardSource & { meaning: string } => Boolean(item.meaning?.trim()))
    .sort((left, right) => right.count - left.count);
  const selectedItems = options?.limit === undefined ? sortedItems : sortedItems.slice(0, options.limit);

  return selectedItems.map((item) => ({
    term: item.term,
    meaning: item.meaning.trim(),
    examples: [],
    count: item.count,
  }));
}

function grammarHighlight(korean: string, pattern: GrammarPattern) {
  for (const expression of pattern.expressions) {
    expression.lastIndex = 0;
    const match = korean.match(expression)?.[0];
    if (match) return match;
  }
  return pattern.term;
}

export function buildGrammarFlashcardExamples(pattern: GrammarPattern): FlashcardExample[] {
  return (grammarExamplesByTerm[pattern.term] ?? []).slice(0, 2).map((example) => ({
    ...example,
    highlight: grammarHighlight(example.korean, pattern),
  }));
}

export function buildGrammarFlashcardExample(pattern: GrammarPattern): FlashcardExample {
  return buildGrammarFlashcardExamples(pattern)[0] ?? {
    korean: "내일 학교에 가요.",
    vietnamese: "Ngày mai tôi đến trường.",
    highlight: pattern.term,
  };
}

export function buildGrammarFlashcardDeck(
  items: FlashcardSource[],
  options?: { limit?: number; patterns?: readonly GrammarPattern[] },
): GrammarFlashcard[] {
  const sortedItems = items
    .filter((item): item is FlashcardSource & { meaning: string } => Boolean(item.meaning?.trim()))
    .sort((left, right) => right.count - left.count);
  const selectedItems = options?.limit === undefined ? sortedItems : sortedItems.slice(0, options.limit);
  const patternByTerm = new Map((options?.patterns ?? []).map((pattern) => [pattern.term, pattern]));

  return selectedItems.map((item) => {
    const pattern = patternByTerm.get(item.term) ?? { term: item.term, meaning: item.meaning, expressions: [] as RegExp[] };
    return {
      term: item.term,
      meaning: item.meaning.trim(),
      examples: buildGrammarFlashcardExamples(pattern),
      count: item.count,
    };
  });
}
