type ReadingExplanationInput = {
  question?: string;
  type?: string;
  context?: string | string[] | null;
  insertSentence?: string;
  correctText: string;
  options?: string[];
};

const clean = (value: string) =>
  value
    .replace(/<br\s*\/?>/gi, " ")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

function readingTip(question: string, type: string) {
  const prompt = `${question} ${type}`.toLowerCase();

  if (/맞지 않|틀린|not_same|incorrect/.test(prompt)) {
    return "Khoanh từ phủ định trong đề, rồi đối chiếu lần lượt tên, số, thời gian và hành động; chọn phương án duy nhất trái với bài.";
  }
  if (/순서|sequence|배열/.test(prompt)) {
    return "Tìm câu mở đầu không cần ngữ cảnh trước; sau đó nối đại từ, từ chỉ thời gian và từ liên kết để xác định thứ tự.";
  }
  if (/들어갈 곳|insert|삽입/.test(prompt)) {
    return "Đọc câu ngay trước và sau từng vị trí; ghép nơi mà chủ ngữ, đại từ và mạch nguyên nhân–kết quả nối liền tự nhiên nhất.";
  }
  if (/\(\s*\)|빈칸|fill|들어갈 말/.test(prompt)) {
    return "Chỉ đọc cụm ngay trước và sau chỗ trống trước; loại đáp án sai ngữ pháp, rồi kiểm tra nghĩa của cả câu.";
  }
  if (/중심 생각|주제|제목|무엇에 대한|main|topic|title/.test(prompt)) {
    return "Ưu tiên câu đầu, câu cuối và từ được lặp lại; chọn đáp án bao quát toàn đoạn, không chọn một chi tiết nhỏ.";
  }
  if (/같은 것|맞는 것|내용과 같|same|correct/.test(prompt)) {
    return "Gạch từ khóa trong từng đáp án và quét đoạn để tìm câu tương ứng; kiểm tra kỹ số lượng, thời gian và từ phủ định.";
  }
  if (/이유|목적|태도|심정|reason|purpose/.test(prompt)) {
    return "Tìm từ nối chỉ nguyên nhân hoặc mục đích và chú ý câu kết; đó thường là nơi chứa đáp án.";
  }
  if (/image|그림/.test(prompt)) {
    return "Đối chiếu lần lượt người, đồ vật, vị trí và hành động trong hình; loại ngay hình sai một chi tiết rõ ràng.";
  }
  return "Đọc câu hỏi trước, gạch 2–3 từ khóa rồi quét đoạn để tìm phần chứa cùng ý; loại các đáp án thêm hoặc đổi dữ kiện.";
}

const topicMeanings: Array<{
  answer: RegExp;
  words: Record<string, string>;
  category: string;
}> = [
  {
    answer: /가족/,
    words: {
      가족: "gia đình",
      누나: "chị gái của nam",
      언니: "chị gái của nữ",
      동생: "em",
      형: "anh trai của nam",
      오빠: "anh trai của nữ",
      어머니: "mẹ",
      엄마: "mẹ",
      아버지: "bố",
      아빠: "bố",
      부모: "bố mẹ",
    },
    category: "các thành viên trong gia đình",
  },
  {
    answer: /나이/,
    words: { 나이: "tuổi", 살: "tuổi", 열다섯: "mười lăm", 열일곱: "mười bảy" },
    category: "tuổi tác",
  },
  {
    answer: /과일/,
    words: { 과일: "trái cây", 사과: "táo", 수박: "dưa hấu", 배: "lê", 포도: "nho" },
    category: "trái cây",
  },
  {
    answer: /직업/,
    words: { 직업: "nghề nghiệp", 회사원: "nhân viên công ty", 의사: "bác sĩ", 선생님: "giáo viên" },
    category: "nghề nghiệp",
  },
  {
    answer: /요일/,
    words: { 월요일: "thứ Hai", 화요일: "thứ Ba", 수요일: "thứ Tư", 목요일: "thứ Năm", 금요일: "thứ Sáu" },
    category: "thứ trong tuần",
  },
  {
    answer: /날씨|계절/,
    words: { 날씨: "thời tiết", 봄: "mùa xuân", 여름: "mùa hè", 가을: "mùa thu", 겨울: "mùa đông" },
    category: "thời tiết hoặc mùa",
  },
  {
    answer: /시간/,
    words: { 시간: "thời gian", 시: "giờ", 분: "phút", 오전: "buổi sáng", 오후: "buổi chiều" },
    category: "thời gian",
  },
  {
    answer: /운동/,
    words: { 운동: "thể thao", 축구: "bóng đá", 야구: "bóng chày", 수영: "bơi" },
    category: "thể thao",
  },
  {
    answer: /음식/,
    words: { 음식: "đồ ăn", 밥: "cơm", 김치: "kimchi", 먹다: "ăn" },
    category: "ăn uống",
  },
];

const ignoredWords = new Set([
  "저는", "제가", "우리는", "사람", "있습니다", "없습니다", "합니다", "됩니다",
  "그리고", "그런데", "그러나", "그래서", "따라서", "대한", "다음", "가장",
  "알맞은", "고르십시오", "내용", "것입니다", "때문입니다",
]);

function stripParticle(word: string) {
  return word.replace(/(에서는|에게서|으로는|부터는|까지는|께서는|에게|에서|으로|부터|까지|처럼|보다|하고|이며|의|은|는|이|가|을|를|에|도|와|과|로|만)$/u, "");
}

function keywordsFor(source: string, answer: string) {
  const topic = topicMeanings.find((item) => item.answer.test(answer));
  if (topic) {
    const matched = Object.entries(topic.words)
      .filter(([word]) => source.includes(word))
      .slice(0, 3);
    if (matched.length) return { matched, category: topic.category };
  }

  const answerWords = new Set(
    (answer.match(/[가-힣]{2,}/g) ?? []).map(stripParticle).filter(Boolean),
  );
  const candidates = (source.match(/[가-힣]{2,}/g) ?? [])
    .map((word) => ({ original: word, base: stripParticle(word) }))
    .filter(({ original, base }) => base.length >= 2 && !ignoredWords.has(original));
  const overlapping = candidates.filter(({ base }) =>
    [...answerWords].some((answerWord) => base.includes(answerWord) || answerWord.includes(base)),
  );
  const selected = (overlapping.length ? overlapping : candidates)
    .filter(({ base }, index, values) => values.findIndex((item) => item.base === base) === index)
    .slice(0, 3)
    .map(({ base }) => [base, ""] as [string, string]);
  return { matched: selected, category: "ý chính của đoạn" };
}

function teacherExplanation(question: string, type: string, source: string, answer: string) {
  const prompt = `${question} ${type}`.toLowerCase();
  const { matched, category } = keywordsFor(source, answer);
  const keywordText = matched.length
    ? matched.map(([word, meaning]) => `“${word}”${meaning ? ` (${meaning})` : ""}`).join(" và ")
    : "các dữ kiện chính trong đoạn";

  if (/무엇에 대한|중심 생각|주제|제목|main|topic|title/.test(prompt)) {
    return `Từ khóa là ${keywordText}. Các từ này cùng nói về ${category}, nên chủ đề bao quát nhất là “${answer}”. Dạng câu hỏi chủ đề cần chọn nhóm nghĩa chung, không chọn một chi tiết riêng lẻ.`;
  }
  if (/맞지 않|틀린|not_same|incorrect/.test(prompt)) {
    return `Từ khóa cần đối chiếu là ${keywordText}. Khi so từng dữ kiện với đoạn văn, phương án “${answer}” là phương án không khớp; đây chính là yêu cầu phủ định “맞지 않는 것”.`;
  }
  if (/같은 것|맞는 것|내용과 같|same|correct/.test(prompt)) {
    return `Từ khóa đối chiếu là ${keywordText}. Nội dung của phương án “${answer}” giữ nguyên dữ kiện trong bài, trong khi các phương án nhiễu thường đổi thời gian, số lượng, đối tượng hoặc trạng thái phủ định.`;
  }
  if (/\(\s*\)|빈칸|fill|들어갈 말/.test(prompt)) {
    return `Hãy nhìn cụm từ quanh chỗ trống, đặc biệt ${keywordText}. Xét cả quan hệ ngữ pháp lẫn nghĩa của câu, “${answer}” là lựa chọn nối vào tự nhiên và hoàn chỉnh nhất.`;
  }
  if (/순서|sequence|배열/.test(prompt)) {
    return `Các dấu hiệu nối mạch là ${keywordText}. Dựa vào quan hệ trước–sau, đại từ và từ nối, thứ tự hợp lý là “${answer}”.`;
  }
  if (/들어갈 곳|insert|삽입/.test(prompt)) {
    return `Các từ nối mạch quanh vị trí cần chèn là ${keywordText}. Câu được chèn phải nối tự nhiên với cả câu trước lẫn câu sau, vì vậy vị trí đúng là “${answer}”.`;
  }
  return `Từ khóa cần chú ý là ${keywordText}. Đối chiếu trực tiếp các từ khóa này với yêu cầu của đề cho thấy “${answer}” là đáp án phù hợp nhất.`;
}

export function buildReadingGuidance({
  question = "",
  type = "",
  context,
  insertSentence = "",
  correctText,
}: ReadingExplanationInput) {
  const source = clean(
    [
      insertSentence,
      ...(Array.isArray(context) ? context : context ? [context] : []),
    ]
      .filter(Boolean)
      .join(" "),
  );
  const answer = clean(correctText);
  const evidence = teacherExplanation(clean(question), type, source, answer);

  return {
    explanation: evidence,
    tip: readingTip(clean(question), type),
  };
}
