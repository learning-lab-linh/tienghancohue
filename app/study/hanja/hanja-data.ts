import dictionaryData from "../../data/hanja-2236.json";

export type HanjaTopic = "Sơ cấp" | "Đời sống" | "Xã hội" | "Học thuật";
export type HanjaWord = { korean: string; sinoReading: string; meaning: string };
export type HanjaFamily = {
  id: string; syllable: string; sinoReadings: string[]; topic: HanjaTopic;
  topikLevel: "TOPIK I" | "TOPIK II"; words: HanjaWord[];
  example: { korean: string; vietnamese: string };
};

export const hanjaFamilies: HanjaFamily[] = [
  { id: "guk", syllable: "국", sinoReadings: ["Quốc", "Cục"], topic: "Sơ cấp", topikLevel: "TOPIK I",
    words: [{ korean: "국가", sinoReading: "Quốc gia", meaning: "quốc gia, đất nước" }, { korean: "국제", sinoReading: "Quốc tế", meaning: "quốc tế" }, { korean: "외국", sinoReading: "Ngoại quốc", meaning: "nước ngoài" }, { korean: "약국", sinoReading: "Dược cục", meaning: "hiệu thuốc" }],
    example: { korean: "제 국적은 베트남입니다.", vietnamese: "Quốc tịch của tôi là Việt Nam." } },
  { id: "ga", syllable: "가", sinoReadings: ["Ca", "Gia", "Khả", "Giá"], topic: "Sơ cấp", topikLevel: "TOPIK I",
    words: [{ korean: "국가", sinoReading: "Quốc ca", meaning: "quốc ca" }, { korean: "가족", sinoReading: "Gia tộc", meaning: "gia đình" }, { korean: "가능", sinoReading: "Khả năng", meaning: "có khả năng" }, { korean: "가치", sinoReading: "Giá trị", meaning: "giá trị" }],
    example: { korean: "협력이 가능합니다.", vietnamese: "Việc hợp tác là khả thi." } },
  { id: "gwan", syllable: "관", sinoReadings: ["Quan", "Quán", "Quản"], topic: "Đời sống", topikLevel: "TOPIK I",
    words: [{ korean: "관심", sinoReading: "Quan tâm", meaning: "sự quan tâm" }, { korean: "관찰", sinoReading: "Quan sát", meaning: "quan sát" }, { korean: "도서관", sinoReading: "Đồ thư quán", meaning: "thư viện" }, { korean: "관리", sinoReading: "Quản lý", meaning: "quản lý" }],
    example: { korean: "시간을 관리하는 법을 배워요.", vietnamese: "Tôi học cách quản lý thời gian." } },
  { id: "dae", syllable: "대", sinoReadings: ["Đại", "Đối", "Đài", "Đới"], topic: "Sơ cấp", topikLevel: "TOPIK I",
    words: [{ korean: "대학", sinoReading: "Đại học", meaning: "trường đại học" }, { korean: "대부분", sinoReading: "Đại bộ phận", meaning: "phần lớn" }, { korean: "대답", sinoReading: "Đối đáp", meaning: "câu trả lời" }, { korean: "무대", sinoReading: "Vũ đài", meaning: "sân khấu" }],
    example: { korean: "질문에 대답해 주세요.", vietnamese: "Hãy trả lời câu hỏi." } },
  { id: "si", syllable: "시", sinoReadings: ["Thị", "Thời", "Thi"], topic: "Đời sống", topikLevel: "TOPIK I",
    words: [{ korean: "시장", sinoReading: "Thị trường", meaning: "chợ, thị trường" }, { korean: "도시", sinoReading: "Đô thị", meaning: "thành phố" }, { korean: "시간", sinoReading: "Thời gian", meaning: "thời gian" }, { korean: "시험", sinoReading: "Thí nghiệm", meaning: "kỳ thi, bài kiểm tra" }],
    example: { korean: "시험 시간이 부족했어요.", vietnamese: "Tôi đã thiếu thời gian làm bài thi." } },
  { id: "jeon", syllable: "전", sinoReadings: ["Tiền", "Toàn", "Truyền", "Điện"], topic: "Xã hội", topikLevel: "TOPIK II",
    words: [{ korean: "이전", sinoReading: "Dĩ tiền", meaning: "trước đây" }, { korean: "전체", sinoReading: "Toàn thể", meaning: "toàn bộ" }, { korean: "전통", sinoReading: "Truyền thống", meaning: "truyền thống" }, { korean: "전화", sinoReading: "Điện thoại", meaning: "điện thoại" }],
    example: { korean: "한국의 전통문화를 배웁니다.", vietnamese: "Tôi học văn hóa truyền thống Hàn Quốc." } },
  { id: "jang", syllable: "장", sinoReadings: ["Trường", "Trưởng", "Chương", "Trang"], topic: "Xã hội", topikLevel: "TOPIK II",
    words: [{ korean: "시장", sinoReading: "Thị trường", meaning: "chợ, thị trường" }, { korean: "회장", sinoReading: "Hội trưởng", meaning: "chủ tịch hội" }, { korean: "운동장", sinoReading: "Vận động trường", meaning: "sân vận động" }, { korean: "문장", sinoReading: "Văn chương", meaning: "câu văn" }],
    example: { korean: "문장을 순서대로 배열하세요.", vietnamese: "Hãy sắp xếp các câu văn theo thứ tự." } },
  { id: "jeong", syllable: "정", sinoReadings: ["Chính", "Định", "Tình", "Tĩnh"], topic: "Xã hội", topikLevel: "TOPIK II",
    words: [{ korean: "정치", sinoReading: "Chính trị", meaning: "chính trị" }, { korean: "결정", sinoReading: "Quyết định", meaning: "quyết định" }, { korean: "감정", sinoReading: "Cảm tình", meaning: "cảm xúc" }, { korean: "안정", sinoReading: "An định", meaning: "ổn định" }],
    example: { korean: "중요한 결정을 내렸어요.", vietnamese: "Tôi đã đưa ra một quyết định quan trọng." } },
  { id: "gi", syllable: "기", sinoReadings: ["Kỳ", "Khí", "Cơ", "Ký", "Kỹ"], topic: "Học thuật", topikLevel: "TOPIK II",
    words: [{ korean: "기간", sinoReading: "Kỳ gian", meaning: "thời hạn, khoảng thời gian" }, { korean: "기분", sinoReading: "Khí phân", meaning: "tâm trạng" }, { korean: "기회", sinoReading: "Cơ hội", meaning: "cơ hội" }, { korean: "기술", sinoReading: "Kỹ thuật", meaning: "kỹ thuật, công nghệ" }],
    example: { korean: "좋은 기회를 놓치지 마세요.", vietnamese: "Đừng bỏ lỡ cơ hội tốt." } },
  { id: "sa", syllable: "사", sinoReadings: ["Sự", "Sĩ", "Sư", "Xã", "Sử"], topic: "Học thuật", topikLevel: "TOPIK II",
    words: [{ korean: "사실", sinoReading: "Sự thật", meaning: "sự thật" }, { korean: "역사", sinoReading: "Lịch sử", meaning: "lịch sử" }, { korean: "교사", sinoReading: "Giáo sư", meaning: "giáo viên" }, { korean: "회사", sinoReading: "Hội xã", meaning: "công ty" }],
    example: { korean: "한국 역사를 공부하고 있어요.", vietnamese: "Tôi đang học lịch sử Hàn Quốc." } },
  { id: "ja", syllable: "자", sinoReadings: ["Giả", "Tử", "Tự", "Tư"], topic: "Học thuật", topikLevel: "TOPIK II",
    words: [{ korean: "기자", sinoReading: "Ký giả", meaning: "phóng viên" }, { korean: "여자", sinoReading: "Nữ tử", meaning: "phụ nữ" }, { korean: "한자", sinoReading: "Hán tự", meaning: "chữ Hán" }, { korean: "투자", sinoReading: "Đầu tư", meaning: "đầu tư" }],
    example: { korean: "한자어를 알면 어휘가 쉬워져요.", vietnamese: "Biết từ Hán-Hàn giúp học từ vựng dễ hơn." } },
  { id: "in", syllable: "인", sinoReadings: ["Nhân", "Ấn", "Dẫn"], topic: "Học thuật", topikLevel: "TOPIK II",
    words: [{ korean: "인간", sinoReading: "Nhân gian", meaning: "con người" }, { korean: "개인", sinoReading: "Cá nhân", meaning: "cá nhân" }, { korean: "원인", sinoReading: "Nguyên nhân", meaning: "nguyên nhân" }, { korean: "인상", sinoReading: "Ấn tượng", meaning: "ấn tượng" }],
    example: { korean: "문제의 원인을 찾아야 합니다.", vietnamese: "Cần phải tìm nguyên nhân của vấn đề." } },
];

export function filterHanjaFamilies(families: HanjaFamily[], query: string) {
  const normalized = query.trim().toLocaleLowerCase("vi");
  if (!normalized) return families;
  return families.filter((family) => [family.syllable, family.topic, ...family.sinoReadings, ...family.words.flatMap((word) => [word.korean, word.sinoReading, word.meaning])].some((value) => value.toLocaleLowerCase("vi").includes(normalized)));
}

export function buildHanjaQuestion(families: HanjaFamily[], familyId: string) {
  const family = families.find((item) => item.id === familyId) ?? families[0];
  const word = family.words[0];
  const distractors = families.filter((item) => item.id !== family.id).slice(0, 3).map((item) => item.words[0].meaning);
  const options = [word.meaning, ...distractors];
  const offset = family.id.length % options.length;
  return { word: word.korean, sinoReading: word.sinoReading, answer: word.meaning, options: [...options.slice(offset), ...options.slice(0, offset)] };
}

export function formatHanjaPrompt(word: string) {
  return `${word} nghĩa là gì?`;
}

export type HanjaDictionaryEntry = { index: number; korean: string; sinoVietnamese: string; suspicious?: boolean };
export type HanjaGameWord = { term: string; reading: string };
export type HanjaCompound = { korean: string; sinoReading: string; meaning?: string };

export const verifiedHanjaDictionary: HanjaDictionaryEntry[] = dictionaryData.entries.filter(
  (entry) => !entry.suspicious && entry.index <= 2236,
);

export function compoundsForSyllable(
  entries: readonly HanjaDictionaryEntry[],
  syllable: string,
  meanings: readonly HanjaWord[] = [],
  includeExtended = false,
): HanjaCompound[] {
  const seen = new Set<string>();
  const compounds: HanjaCompound[] = [];

  for (const word of meanings) {
    const korean = word.korean.trim();
    if (!korean.includes(syllable) || korean.length < 2 || seen.has(korean)) continue;
    seen.add(korean);
    compounds.push({ korean, sinoReading: word.sinoReading, meaning: word.meaning });
  }

  for (const entry of entries) {
    if (entry.suspicious || (!includeExtended && entry.index > 2236)) continue;
    const korean = entry.korean.trim();
    if (!korean.includes(syllable) || korean.length < 2 || seen.has(korean)) continue;
    seen.add(korean);
    compounds.push({ korean, sinoReading: entry.sinoVietnamese.trim() });
  }

  return compounds;
}

export function buildHanjaGameWords(entries: readonly HanjaDictionaryEntry[] = dictionaryData.entries, includeExtended = false): HanjaGameWord[] {
  const seen = new Set<string>();
  const words: HanjaGameWord[] = [];
  for (const entry of entries) {
    if (entry.suspicious || (!includeExtended && entry.index > 2236)) continue;
    const term = entry.korean.trim();
    const reading = entry.sinoVietnamese.trim();
    if (term.length < 2 || !reading || seen.has(term)) continue;
    seen.add(term);
    words.push({ term, reading });
  }
  return words;
}

export const hanjaGameWords: readonly HanjaGameWord[] = buildHanjaGameWords();

function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLocaleLowerCase("vi").trim();
}

export function filterHanjaDictionary<T extends HanjaDictionaryEntry>(entries: T[], query: string) {
  const normalized = normalizeSearch(query);
  if (!normalized) return entries;
  return entries.filter((entry) => normalizeSearch(`${entry.korean} ${entry.sinoVietnamese}`).includes(normalized));
}

export function progressPercent(completedIds: string[], families: HanjaFamily[]) {
  const valid = new Set(completedIds.filter((id) => families.some((family) => family.id === id)));
  return families.length ? Math.round((valid.size / families.length) * 100) : 0;
}

export function nextHanjaFamilyId(families: HanjaFamily[], currentId: string) {
  if (!families.length) return "";
  const currentIndex = families.findIndex((family) => family.id === currentId);
  return families[(currentIndex + 1 + families.length) % families.length].id;
}
