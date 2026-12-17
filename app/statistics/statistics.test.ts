import { describe, expect, it } from "vitest";
import {
  buildGrammarStatistics,
  buildVocabularyStatistics,
  paginateStatistics,
  type ExamTextRecord,
} from "./statistics";
import { keepVocabularyWithMeanings } from "./vocabulary-meanings";

const records: ExamTextRecord[] = [
  {
    examId: "96",
    level: "TOPIK II",
    section: "reading",
    questionNumber: 1,
    text: "감기약을 먹고 나서 열이 내렸다. 감기약을 다시 먹었다.",
  },
  {
    examId: "91",
    level: "TOPIK II",
    section: "listening",
    questionNumber: 4,
    text: "비가 오는 바람에 경기가 취소되었다.",
  },
];

describe("statistics", () => {
  it("counts vocabulary occurrences and preserves question references", () => {
    const result = buildVocabularyStatistics(records);
    const medicine = result.find((item) => item.term === "감기약");

    expect(medicine?.count).toBe(2);
    expect(medicine?.examCount).toBe(1);
    expect(medicine?.references).toEqual([
      { examId: "96", level: "TOPIK II", section: "reading", questionNumber: 1 },
    ]);
  });

  it("groups grammar variants under their canonical pattern", () => {
    const result = buildGrammarStatistics(records);

    expect(result.find((item) => item.term === "-고 나서")?.count).toBe(1);
    expect(result.find((item) => item.term === "-(으)ㄴ/는 바람에")?.count).toBe(1);
  });

  it("recognizes common TOPIK grammar answer patterns", () => {
    const result = buildGrammarStatistics([{ ...records[0], text: "먹느라고 늦었다. 먹더라도 괜찮다. 먹을 텐데 준비해 놓았다. 운동하곤 했다. 가는 김에 만났다." }]);
    expect(result.map((item) => item.term)).toEqual(expect.arrayContaining([
      "-느라고", "-더라도", "-(으)ㄹ 텐데", "-아/어 놓다", "-곤 하다", "-는 김에",
    ]));
  });

  it("recognizes intermediate and advanced TOPIK grammar patterns", () => {
    const text = [
      "도와준 덕분에 끝냈다.",
      "실수하기 마련이다.",
      "건강을 지키기 위해서 운동한다.",
      "내일부터 공부하기로 했다.",
      "비가 오는데도 출발했다.",
      "계속 연습하다 보면 좋아진다.",
      "집에 갔더니 아무도 없었다.",
      "미리 예약했으면 좋았을 것이다.",
      "아무리 바빠도 식사는 해야 한다.",
      "지금 출발해야 늦지 않는다.",
      "여기에서는 담배를 피워서는 안 된다.",
      "그 사람이 올 테니까 기다리자.",
      "한국에 가려면 비자가 필요하다.",
      "막 전화하려던 참이었다.",
      "노력했음에도 불구하고 실패했다.",
    ].join(" ");
    const terms = buildGrammarStatistics([{ ...records[0], text }]).map((item) => item.term);
    expect(terms).toEqual(expect.arrayContaining([
      "-(으)ㄴ 덕분에", "-기 마련이다", "-기 위해서", "-기로 하다",
      "-는 데도", "-다 보면", "-더니/-았/었더니", "-았/었으면",
      "아무리 -아/어도", "-아/어야", "-아/어서는 안 되다",
      "-(으)ㄹ 테니까", "-(으)려면", "-(으)려던 참이다", "-(으)ㅁ에도 불구하고",
    ]));
  });

  it("paginates the complete statistics list without dropping later items", () => {
    const items = Array.from({ length: 205 }, (_, index) => ({
      term: `단어-${index + 1}`, count: 1, examCount: 1, references: [],
    }));
    const page = paginateStatistics(items, 3, 100);
    expect(page.items).toHaveLength(5);
    expect(page.items[0].term).toBe("단어-201");
    expect(page.totalPages).toBe(3);
  });

  it("removes vocabulary entries that do not have a Vietnamese meaning", () => {
    const items = [
      { term: "시간", count: 3, examCount: 2, references: [] },
      { term: "먹었다", count: 2, examCount: 1, references: [] },
    ];
    const result = keepVocabularyWithMeanings(items, (term) =>
      term === "시간" ? { headword: "시간", meaning: "thời gian" } : null,
    );

    expect(result).toEqual([
      { term: "시간", count: 3, examCount: 2, references: [], meaning: "thời gian", partOfSpeech: undefined },
    ]);
  });

  it("returns most frequent items first", () => {
    const result = buildVocabularyStatistics(records);
    expect(result[0]).toMatchObject({ term: "감기약", count: 2 });
  });
});
