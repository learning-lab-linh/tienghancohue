export type ExamLevel = "TOPIK I" | "TOPIK II";
export type ExamSection = "reading" | "listening";

export type ExamTextRecord = {
  examId: string;
  level: ExamLevel;
  section: ExamSection;
  questionNumber: number;
  text: string;
  groupHeading?: string;
};

export type StatisticReference = Omit<ExamTextRecord, "text" | "groupHeading">;

export type StatisticItem = {
  term: string;
  count: number;
  examCount: number;
  meaning?: string;
  references: StatisticReference[];
};

const ignoredWords = new Set([
  "가장", "같은", "것을", "고르십시오", "다음", "듣고", "들은", "내용과",
  "알맞은", "읽고", "있는", "있습니다", "없습니다", "합니다", "대한", "대해",
  "남자는", "남자가", "남자의", "여자는", "여자가", "여자의", "그리고", "그러나",
  "그래서", "무엇에", "사람은", "사람이", "때문에", "위해", "통해", "수가",
  "남자", "여자", "저는", "제가", "것이", "것이다", "한다", "하는", "있다",
  "내용", "들어갈", "맞는", "중심", "윗글", "글의", "말로", "생각으로",
]);

export const grammarPatterns = [
  { term: "-느라고", meaning: "vì mải làm nên", expressions: [/\S+느라고/g] },
  { term: "-더라도", meaning: "dù, cho dù", expressions: [/\S+더라도/g] },
  { term: "-(으)ㄹ 텐데", meaning: "chắc là, lẽ ra", expressions: [/\S+(?:을|ㄹ)\s+텐데/g] },
  { term: "-아/어 놓다", meaning: "làm sẵn và giữ trạng thái", expressions: [/\S+(?:아|어|해)\s+놓(?:다|았|었|고|으면)/g] },
  { term: "-곤 하다", meaning: "thường hay", expressions: [/\S+곤\s+(?:하|했)/g] },
  { term: "-는 법이다", meaning: "vốn dĩ, lẽ thường", expressions: [/\S+는\s+법이/g] },
  { term: "-는 김에", meaning: "nhân tiện", expressions: [/\S+는\s+김에/g] },
  { term: "-기만 하다", meaning: "chỉ làm", expressions: [/\S+기만\s+(?:하|했)/g] },
  { term: "-(으)ㄹ 줄 알다/모르다", meaning: "biết/không biết cách", expressions: [/\S+(?:을|ㄹ)\s+줄\s+(?:알|모르)/g] },
  { term: "-기가 어렵다", meaning: "khó làm", expressions: [/\S+기가\s+어렵/g] },
  { term: "-고 나서", meaning: "sau khi", expressions: [/\S+고\s+나서/g] },
  { term: "-(으)ㄴ/는 바람에", meaning: "vì một tình huống bất ngờ", expressions: [/\S+(?:는|ㄴ|은)\s+바람에/g] },
  { term: "-(으)ㄹ 수밖에 없다", meaning: "không còn cách nào khác ngoài", expressions: [/\S+(?:을|ㄹ)\s+수밖에\s+없/g] },
  { term: "-(으)려고", meaning: "định, để", expressions: [/\S+(?:으려고|려고)/g] },
  { term: "-기 때문에", meaning: "bởi vì", expressions: [/\S+기\s+때문에/g] },
  { term: "-(으)ㄴ/는 대신에", meaning: "thay vì, đổi lại", expressions: [/\S+(?:는|ㄴ|은)\s+대신에/g] },
  { term: "-(으)ㄴ/는 반면에", meaning: "trái lại, trong khi", expressions: [/\S+(?:는|ㄴ|은)\s+반면에/g] },
  { term: "-(으)ㄴ/는 탓에", meaning: "do, tại (kết quả xấu)", expressions: [/\S+(?:는|ㄴ|은)\s+탓에/g] },
  { term: "-(으)ㄹ지도 모르다", meaning: "có lẽ, có thể", expressions: [/\S+(?:을|ㄹ)지도\s+모르/g] },
  { term: "-(으)ㄴ 적이 있다", meaning: "đã từng", expressions: [/\S+(?:은|ㄴ)\s+적이\s+있/g] },
  { term: "-아/어 보다", meaning: "thử làm", expressions: [/\S+(?:아|어|해)\s*보(?:다|세요|십시오|니까|면|고|지|았|었)/g] },
  { term: "-아/어야 하다", meaning: "phải", expressions: [/\S+(?:아야|어야|해야)\s*(?:하|되)/g] },
  { term: "-(으)면 되다", meaning: "chỉ cần", expressions: [/\S+(?:으면|면)\s+되/g] },
  { term: "-는 동안", meaning: "trong khi", expressions: [/\S+는\s+동안/g] },
  { term: "-(으)ㄹ 때", meaning: "khi", expressions: [/\S+(?:을|ㄹ)\s+때/g] },
  { term: "-다가", meaning: "đang làm thì, rồi chuyển sang", expressions: [/\S+다가/g] },
  { term: "-거나", meaning: "hoặc", expressions: [/\S+거나/g] },
  { term: "-아/어도 되다", meaning: "được phép", expressions: [/\S+(?:아도|어도|해도)\s+되/g] },
  { term: "-(으)ㄹ 리가 없다", meaning: "không thể nào", expressions: [/\S+(?:을|ㄹ)\s+리가\s+없/g] },
  { term: "-(으)ㄹ 뻔하다", meaning: "suýt nữa", expressions: [/\S+(?:을|ㄹ)\s+뻔(?:하|했)/g] },
  { term: "-(으)ㄴ/는 척하다", meaning: "giả vờ", expressions: [/\S+(?:은|ㄴ|는)\s+척(?:하|했)/g] },
  { term: "-(으)ㄴ/는 셈이다", meaning: "coi như", expressions: [/\S+(?:은|ㄴ|는)\s+셈이/g] },
  { term: "-(으)ㄴ/는 대로", meaning: "theo như, ngay khi", expressions: [/\S+(?:은|ㄴ|는)\s+대로/g] },
  { term: "-(으)ㄴ/는 데다가", meaning: "hơn nữa", expressions: [/\S+(?:은|ㄴ|는)\s+데다가/g] },
  { term: "-(으)ㄹ 뿐만 아니라", meaning: "không những mà còn", expressions: [/\S+(?:을|ㄹ)\s+뿐만\s+아니라/g] },
  { term: "-(으)ㄴ/는 데 비해", meaning: "so với", expressions: [/\S+(?:은|ㄴ|는)\s+데\s+비해/g] },
  { term: "-(으)ㄴ/는 만큼", meaning: "đến mức, tương xứng", expressions: [/\S+(?:은|ㄴ|는)\s+만큼/g] },
  { term: "-(으)ㄹ수록", meaning: "càng… càng", expressions: [/\S+(?:을수록|ㄹ수록)/g] },
  { term: "-(으)ㄴ/는지", meaning: "liệu, không biết rằng", expressions: [/\S+(?:은지|ㄴ지|는지)/g] },
  { term: "-(으)ㄹ까 봐", meaning: "sợ rằng", expressions: [/\S+(?:을까|ㄹ까)\s+봐/g] },
  { term: "-(으)ㄹ 정도로", meaning: "đến mức", expressions: [/\S+(?:을|ㄹ)\s+정도로/g] },
  { term: "-(으)ㄴ 채로", meaning: "trong trạng thái vẫn", expressions: [/\S+(?:은|ㄴ)\s+채로/g] },
  { term: "-자마자", meaning: "ngay sau khi", expressions: [/\S+자마자/g] },
  { term: "-고 말다", meaning: "cuối cùng đã", expressions: [/\S+고\s+말(?:다|았|었)/g] },
  { term: "-기는 하지만", meaning: "tuy… nhưng", expressions: [/\S+기는\s+하지만/g] },
  { term: "-는 편이다", meaning: "thuộc loại, khá là", expressions: [/\S+는\s+편이/g] },
  { term: "-(으)ㄹ 만하다", meaning: "đáng, có thể", expressions: [/\S+(?:을|ㄹ)\s+만(?:하|했)/g] },
  { term: "-(으)ㄹ 필요가 있다", meaning: "cần phải", expressions: [/\S+(?:을|ㄹ)\s+필요가\s+있/g] },
  { term: "-도록", meaning: "để, cho đến mức", expressions: [/\S+도록/g] },
  { term: "-다 보니", meaning: "làm mãi rồi nhận ra", expressions: [/\S+다\s+보니/g] },
  { term: "-다 보면", meaning: "nếu cứ làm thì", expressions: [/\S+다\s+보면/g] },
  { term: "-고 보니", meaning: "sau khi làm mới thấy", expressions: [/\S+고\s+보니/g] },
  { term: "-(으)ㄴ/는다고 하다", meaning: "nói rằng", expressions: [/\S+(?:는다고|ㄴ다고|다고)\s+하/g] },
  { term: "-냐고 하다", meaning: "hỏi rằng", expressions: [/\S+냐고\s+하/g] },
  { term: "-자고 하다", meaning: "rủ rằng", expressions: [/\S+자고\s+하/g] },
  { term: "-(으)라고 하다", meaning: "bảo, yêu cầu rằng", expressions: [/\S+(?:으라고|라고)\s+하/g] },
  { term: "-(으)ㄴ/는 것 같다", meaning: "có vẻ như", expressions: [/\S+(?:은|ㄴ|는|을|ㄹ)\s+것\s+같/g] },
  { term: "-아/어지다", meaning: "trở nên", expressions: [/\S+(?:아지|어지|해지)/g] },
  { term: "-게 되다", meaning: "trở thành, được dẫn đến", expressions: [/\S+게\s+되/g] },
  { term: "-게 하다", meaning: "làm cho, khiến", expressions: [/\S+게\s+하/g] },
  { term: "-아/어 버리다", meaning: "làm mất/xong hẳn", expressions: [/\S+(?:아|어|해)\s+버리/g] },
  { term: "-(으)ㄴ 지", meaning: "kể từ khi", expressions: [/\S+(?:은|ㄴ)\s+지\s+\S+(?:되|지났)/g] },
  { term: "-(으)ㄴ 덕분에", meaning: "nhờ vào", expressions: [/\S+\s+덕분에/g] },
  { term: "-기 마련이다", meaning: "chắc chắn, vốn dĩ", expressions: [/\S+기\s+마련이/g] },
  { term: "-기 나름이다", meaning: "tùy vào cách", expressions: [/\S+기\s+나름이/g] },
  { term: "-기 쉽다", meaning: "dễ có khả năng", expressions: [/\S+기\s+쉽/g] },
  { term: "-기 위해서", meaning: "để, nhằm", expressions: [/\S+기\s+위해서?/g] },
  { term: "-기로 하다", meaning: "quyết định", expressions: [/\S+기로\s+(?:하|했)/g] },
  { term: "-기로 되어 있다", meaning: "được quy định/sắp xếp là", expressions: [/\S+기로\s+되어\s+있/g] },
  { term: "-기에", meaning: "vì, xét thấy", expressions: [/\S+기에/g] },
  { term: "-길래", meaning: "vì thấy rằng", expressions: [/\S+길래/g] },
  { term: "-는 데", meaning: "trong việc, nhưng", expressions: [/\S+는\s+데(?:\s|[,.])/g] },
  { term: "-는 데도", meaning: "mặc dù", expressions: [/\S+(?:는데도|는\s+데도)/g] },
  { term: "-는 데 반해", meaning: "trái với", expressions: [/\S+는\s+데\s+반해/g] },
  { term: "-는 한", meaning: "chừng nào còn", expressions: [/\S+는\s+한(?:\s|,)/g] },
  { term: "-는 한편", meaning: "mặt khác, đồng thời", expressions: [/\S+는\s+한편/g] },
  { term: "-는 가운데", meaning: "trong lúc, giữa lúc", expressions: [/\S+는\s+가운데/g] },
  { term: "-는 셈 치다", meaning: "coi như", expressions: [/\S+는\s+셈\s+치/g] },
  { term: "-는 이상", meaning: "một khi đã", expressions: [/\S+는\s+이상/g] },
  { term: "-는지 알다/모르다", meaning: "biết/không biết liệu", expressions: [/\S+는지\s+(?:알|모르)/g] },
  { term: "-다가도", meaning: "đang… rồi lại", expressions: [/\S+다가도/g] },
  { term: "-다가는", meaning: "nếu cứ tiếp tục thì", expressions: [/\S+다가는/g] },
  { term: "-다기보다", meaning: "thay vì nói rằng", expressions: [/\S+다기보다/g] },
  { term: "-다는 점", meaning: "điểm là", expressions: [/\S+다는\s+점/g] },
  { term: "-다는 것은", meaning: "việc… có nghĩa là", expressions: [/\S+다는\s+것은/g] },
  { term: "-다면", meaning: "nếu như", expressions: [/\S+다면/g] },
  { term: "-다면서", meaning: "nghe nói rằng; vừa… vừa", expressions: [/\S+다면서/g] },
  { term: "-다니까", meaning: "đã bảo rằng", expressions: [/\S+다니까/g] },
  { term: "-더니/-았/었더니", meaning: "sau khi/chứng kiến rồi", expressions: [/\S+더니/g] },
  { term: "-던데", meaning: "tôi thấy rằng", expressions: [/\S+던데/g] },
  { term: "-던 것 같다", meaning: "hình như trước đây", expressions: [/\S+던\s+것\s+같/g] },
  { term: "-았/었던", meaning: "đã từng (hồi tưởng)", expressions: [/\S+(?:았던|었던|했던)/g] },
  { term: "-았/었으면", meaning: "nếu đã; giá mà", expressions: [/\S+(?:았으면|었으면|했으면)/g] },
  { term: "-아/어 봤자", meaning: "dù có làm cũng", expressions: [/\S+(?:아|어|해)\s*봤자/g] },
  { term: "-아/어 가지고", meaning: "vì/rồi nên", expressions: [/\S+(?:아|어|해)\s+가지고/g] },
  { term: "-아/어야", meaning: "phải, chỉ khi", expressions: [/\S+(?:아야|어야|해야)(?:\s|[,.])/g] },
  { term: "-아/어서는 안 되다", meaning: "không được", expressions: [/\S+서는\s+안\s+(?:되|돼|된)/g] },
  { term: "-아/어도", meaning: "dù, cho dù", expressions: [/\S+(?:아도|어도|해도)(?:\s|[,.])/g] },
  { term: "-아/어 보이다", meaning: "trông có vẻ", expressions: [/\S+(?:아|어|해)\s+보이/g] },
  { term: "-아/어 가다/오다", meaning: "tiếp diễn theo hướng đi/đến", expressions: [/\S+(?:아|어|해)\s+(?:가|오)(?:다|고|는|면)/g] },
  { term: "-(으)ㄹ 걸 그랬다", meaning: "lẽ ra nên", expressions: [/\S+(?:을|ㄹ)\s+걸\s+그랬/g] },
  { term: "-(으)ㄹ 뿐이다", meaning: "chỉ là", expressions: [/\S+(?:을|ㄹ)\s+뿐이/g] },
  { term: "-(으)ㄹ 뿐더러", meaning: "không những mà còn", expressions: [/\S+(?:을|ㄹ)\s+뿐더러/g] },
  { term: "-(으)ㄹ 겸", meaning: "nhân tiện, kết hợp", expressions: [/\S+(?:을|ㄹ)\s+겸/g] },
  { term: "-(으)ㄹ 법하다", meaning: "cũng đáng/có thể", expressions: [/\S+(?:을|ㄹ)\s+법(?:하|했)/g] },
  { term: "-(으)ㄹ까 말까", meaning: "phân vân có nên", expressions: [/\S+(?:을까|ㄹ까)\s+말까/g] },
  { term: "-(으)ㄹ 수 있다", meaning: "có thể", expressions: [/\S+(?:을|ㄹ)\s+수\s+있/g] },
  { term: "-(으)ㄹ 수 없다", meaning: "không thể", expressions: [/\S+(?:을|ㄹ)\s+수\s+없/g] },
  { term: "-(으)ㄹ 테니까", meaning: "vì sẽ/chắc là", expressions: [/\S+\s+테니까/g] },
  { term: "-(으)ㄹ까 하다", meaning: "đang định", expressions: [/\S+(?:을까|ㄹ까)\s+하/g] },
  { term: "-(으)ㄹ까 싶다", meaning: "nghĩ rằng có lẽ", expressions: [/\S+(?:을까|ㄹ까)\s+싶/g] },
  { term: "-(으)나 마나", meaning: "làm hay không cũng vậy", expressions: [/\S+(?:으나|나)\s+마나/g] },
  { term: "-(으)려다가", meaning: "định làm rồi", expressions: [/\S+(?:으려다가|려다가)/g] },
  { term: "-(으)려면", meaning: "nếu muốn", expressions: [/\S+(?:으려면|려면)/g] },
  { term: "-(으)려던 참이다", meaning: "đúng lúc đang định", expressions: [/\S+(?:으려던|려던)\s+참이/g] },
  { term: "-(으)므로", meaning: "bởi vì", expressions: [/\S+(?:으므로|므로)/g] },
  { term: "-(으)ㅁ에도 불구하고", meaning: "mặc dù", expressions: [/\S+(?:음에도|ㅁ에도)\s+불구하고/g] },
  { term: "-(으)면서", meaning: "trong khi, vừa… vừa", expressions: [/\S+(?:으면서|면서)/g] },
  { term: "-(으)며", meaning: "và, đồng thời", expressions: [/\S+(?:으며|며)(?:\s|,)/g] },
  { term: "-(으)니까", meaning: "vì, khi", expressions: [/\S+(?:으니까|니까)/g] },
  { term: "-거든요", meaning: "bởi vì (giải thích)", expressions: [/\S+거든요/g] },
  { term: "-잖아요", meaning: "như đã biết mà", expressions: [/\S+잖아요/g] },
  { term: "-네요", meaning: "cảm thán khi nhận ra", expressions: [/\S+네요/g] },
  { term: "-군요", meaning: "thì ra", expressions: [/\S+군요/g] },
  { term: "-는구나", meaning: "thì ra là", expressions: [/\S+는구나/g] },
  { term: "-았/었더라면", meaning: "giá mà đã", expressions: [/\S+(?:았더라면|었더라면|했더라면)/g] },
  { term: "아무리 -아/어도", meaning: "dù có… đến đâu", expressions: [/아무리\s+\S+도/g] },
  { term: "얼마나 -(으)ㄴ/는지", meaning: "biết bao, rất", expressions: [/얼마나\s+\S+(?:은지|ㄴ지|는지)/g] },
  { term: "어찌나 -(으)ㄴ/는지", meaning: "quá… đến mức", expressions: [/어찌나\s+\S+(?:은지|ㄴ지|는지)/g] },
  { term: "-기는커녕", meaning: "đừng nói đến", expressions: [/\S+기는커녕/g] },
  { term: "-느니 차라리", meaning: "thà… còn hơn", expressions: [/\S+느니\s+차라리/g] },
  { term: "-(으)ㄴ/는 것은 물론", meaning: "không chỉ… mà còn", expressions: [/\S+(?:은|ㄴ|는)\s+것은\s+물론/g] },
  { term: "-(으)ㄹ락 말락 하다", meaning: "lúc như sắp… lúc không", expressions: [/\S+(?:을락|ㄹ락)\s+말락\s+하/g] },
  { term: "-(으)ㄹ 따름이다", meaning: "chỉ còn/đơn thuần", expressions: [/\S+(?:을|ㄹ)\s+따름이/g] },
  { term: "-(으)ㄴ/는 반면", meaning: "trong khi, trái lại", expressions: [/\S+(?:은|ㄴ|는)\s+반면/g] },
  { term: "-(으)ㄴ/는 탓이다", meaning: "là do, tại", expressions: [/\S+(?:은|ㄴ|는)\s+탓이/g] },
  { term: "-(으)ㄴ 나머지", meaning: "vì quá… nên", expressions: [/\S+(?:은|ㄴ)\s+나머지/g] },
  { term: "-(으)ㄴ 끝에", meaning: "sau cùng, sau một quá trình", expressions: [/\S+(?:은|ㄴ)\s+끝에/g] },
  { term: "-(으)ㄴ 셈이다", meaning: "coi như", expressions: [/\S+(?:은|ㄴ)\s+셈이/g] },
  { term: "-고도", meaning: "dù đã… nhưng", expressions: [/\S+고도(?:\s|[,.])/g] },
  { term: "-고서", meaning: "sau khi", expressions: [/\S+고서(?:\s|[,.])/g] },
  { term: "-고서는", meaning: "sau khi/đã… thì", expressions: [/\S+고서는/g] },
  { term: "-고자", meaning: "nhằm, định", expressions: [/\S+고자/g] },
  { term: "-자니", meaning: "định làm thì", expressions: [/\S+자니/g] },
  { term: "-자면", meaning: "nếu muốn/nếu nói", expressions: [/\S+자면/g] },
  { term: "-다시피", meaning: "gần như; như đã", expressions: [/\S+다시피/g] },
  { term: "-다 못해", meaning: "quá mức đến nỗi", expressions: [/\S+다\s+못해/g] },
  { term: "-는 둥 마는 둥", meaning: "làm qua loa", expressions: [/\S+는\s+둥\s+마는\s+둥/g] },
  { term: "-는 척 마는 척", meaning: "làm như có như không", expressions: [/\S+는\s+척\s+마는\s+척/g] },
] as const;

function cleanText(text: string) {
  return text.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ");
}

function normalizeVocabularyToken(token: string) {
  const particle = token.match(/(에서|에게|으로|까지|부터|처럼|보다|을|를|은|는|이|가|에|의|도|만|와|과|로)$/)?.[0];
  if (!particle) return token;
  const stem = token.slice(0, -particle.length);
  return stem.length >= 2 ? stem : token;
}

function referenceOf(record: ExamTextRecord): StatisticReference {
  return {
    examId: record.examId,
    level: record.level,
    section: record.section,
    questionNumber: record.questionNumber,
  };
}

function addOccurrence(
  target: Map<string, StatisticItem>,
  term: string,
  record: ExamTextRecord,
  count: number,
  meaning?: string,
) {
  const item = target.get(term) ?? { term, count: 0, examCount: 0, meaning, references: [] };
  item.count += count;
  if (!item.references.some((reference) =>
    reference.examId === record.examId &&
    reference.level === record.level &&
    reference.section === record.section &&
    reference.questionNumber === record.questionNumber
  )) item.references.push(referenceOf(record));
  target.set(term, item);
}

function finalize(items: Map<string, StatisticItem>) {
  return [...items.values()]
    .map((item) => ({
      ...item,
      examCount: new Set(item.references.map((reference) => reference.examId)).size,
    }))
    .sort((a, b) => b.count - a.count || a.term.localeCompare(b.term, "ko"));
}

export function buildVocabularyStatistics(records: ExamTextRecord[]) {
  const items = new Map<string, StatisticItem>();
  for (const record of records) {
    const counts = new Map<string, number>();
    const tokens = cleanText(record.text).match(/[가-힣]{2,}/g) ?? [];
    for (const rawToken of tokens) {
      const token = normalizeVocabularyToken(rawToken);
      if (!ignoredWords.has(rawToken) && !ignoredWords.has(token)) {
        counts.set(token, (counts.get(token) ?? 0) + 1);
      }
    }
    for (const [term, count] of counts) addOccurrence(items, term, record, count);
  }
  return finalize(items);
}

export function buildGrammarStatistics(records: ExamTextRecord[]) {
  const items = new Map<string, StatisticItem>();
  for (const record of records) {
    const text = cleanText(record.text);
    for (const pattern of grammarPatterns) {
      const count = pattern.expressions.reduce(
        (total, expression) => total + [...text.matchAll(expression)].length,
        0,
      );
      if (count) addOccurrence(items, pattern.term, record, count, pattern.meaning);
    }
  }
  return finalize(items);
}

export function paginateStatistics<T>(items: T[], requestedPage: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page, totalPages };
}
