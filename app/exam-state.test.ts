import { describe, expect, it } from "vitest";
import {
  answerStorageKey,
  remainingSeconds,
  reviewChoiceClass,
  scoreExam,
  timerStorageKey,
} from "./exam-state";
import { isSupportedExam } from "./exam-registry";
import topik102IListening from "./data/exams/102/topik-i-listening.json";
import topik102IReading from "./data/exams/102/topik-i-reading.json";
import topik102IIListening from "./data/exams/102/topik-ii-listening.json";
import topik102IIReading from "./data/exams/102/topik-ii-reading.json";
import topik96IListening from "./data/exams/96/topik-i-listening.json";
import topik96IReading from "./data/exams/96/topik-i-reading.json";
import topik96IIListening from "./data/exams/96/topik-ii-listening.json";
import topik96IIReading from "./data/exams/96/topik-ii-reading.json";
import topik91IListening from "./data/exams/91/topik-i-listening.json";
import topik91IReading from "./data/exams/91/topik-i-reading.json";
import topik91IIListening from "./data/exams/91/topik-ii-listening.json";
import topik91IIReading from "./data/exams/91/topik-ii-reading.json";
import topik83IListening from "./data/exams/83/topik-i-listening.json";
import topik83IReading from "./data/exams/83/topik-i-reading.json";
import topik83IIListening from "./data/exams/83/topik-ii-listening.json";
import topik83IIReading from "./data/exams/83/topik-ii-reading.json";
import topik64IListening from "./data/exams/64/topik-i-listening.json";
import topik64IReading from "./data/exams/64/topik-i-reading.json";
import topik64IIListening from "./data/exams/64/topik-ii-listening.json";
import topik64IIReading from "./data/exams/64/topik-ii-reading.json";
import topik60IListening from "./data/exams/60/topik-i-listening.json";
import topik60IReading from "./data/exams/60/topik-i-reading.json";
import topik60IIListening from "./data/exams/60/topik-ii-listening.json";
import topik60IIReading from "./data/exams/60/topik-ii-reading.json";
import topik52IListening from "./data/exams/52/topik-i-listening.json";
import topik52IReading from "./data/exams/52/topik-i-reading.json";
import topik52IIListening from "./data/exams/52/topik-ii-listening.json";
import topik52IIReading from "./data/exams/52/topik-ii-reading.json";
import topik47IListening from "./data/exams/47/topik-i-listening.json";
import topik47IReading from "./data/exams/47/topik-i-reading.json";
import topik47IIListening from "./data/exams/47/topik-ii-listening.json";
import topik47IIReading from "./data/exams/47/topik-ii-reading.json";
import topik41IListening from "./data/exams/41/topik-i-listening.json";
import topik41IReading from "./data/exams/41/topik-i-reading.json";
import topik41IIListening from "./data/exams/41/topik-ii-listening.json";
import topik41IIReading from "./data/exams/41/topik-ii-reading.json";
import topik37IListening from "./data/exams/37/topik-i-listening.json";
import topik37IReading from "./data/exams/37/topik-i-reading.json";
import topik37IIListening from "./data/exams/37/topik-ii-listening.json";
import topik37IIReading from "./data/exams/37/topik-ii-reading.json";
import topik36IListening from "./data/exams/36/topik-i-listening.json";
import topik36IReading from "./data/exams/36/topik-i-reading.json";
import topik36IIListening from "./data/exams/36/topik-ii-listening.json";
import topik36IIReading from "./data/exams/36/topik-ii-reading.json";
import topik35IListening from "./data/exams/35/topik-i-listening.json";
import topik35IReading from "./data/exams/35/topik-i-reading.json";
import topik35IIListening from "./data/exams/35/topik-ii-listening.json";
import topik35IIReading from "./data/exams/35/topik-ii-reading.json";

describe("exam state", () => {
  it("namespaces answers and timer by exam, level, and section", () => {
    expect(answerStorageKey("102", "TOPIK I", "듣기")).toBe(
      "topik-102:TOPIK I:듣기:answers",
    );
    expect(timerStorageKey("102", "TOPIK II", "읽기")).toBe(
      "topik-102:TOPIK II:읽기:deadline",
    );
  });

  it("restores time from a deadline without allowing a negative value", () => {
    expect(remainingSeconds(10_500, 10_000)).toBe(1);
    expect(remainingSeconds(10_000, 10_000)).toBe(0);
    expect(remainingSeconds(9_000, 10_000)).toBe(0);
  });

  it("scores correct, wrong, and unanswered questions", () => {
    expect(scoreExam({ 1: 2, 2: 4 }, [2, 3, 1])).toEqual({
      correct: 1,
      wrong: 1,
      unanswered: 1,
    });
  });

  it("uses distinct review colors for correct, wrong, and unanswered choices", () => {
    expect(reviewChoiceClass(2, 2, 2)).toBe("review-correct");
    expect(reviewChoiceClass(1, 2, 1)).toBe("review-wrong");
    expect(reviewChoiceClass(undefined, 2, 2)).toBe("review-unanswered");
  });
});

describe("102nd TOPIK data", () => {
  it.each([
    [topik102IListening, 30],
    [topik102IReading, 40],
    [topik102IIListening, 50],
    [topik102IIReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("stores TOPIK I reading as 1-40 so the UI can display 31-70", () => {
    expect(topik102IReading.questions.map((question) => question.num)).toEqual(
      Array.from({ length: 40 }, (_, index) => index + 1),
    );
  });

  it("uses the same TOPIK I reading question schema as the other exams", () => {
    expect(topik102IReading.questions.map((question) => question.type)).toEqual(
      topik91IReading.questions.map((question) => question.type),
    );

    const followups = topik102IReading.questions.filter(
      (question) => question.type === "followup",
    );
    expect(followups).toHaveLength(10);
    expect(
      followups.every(
        (question) => question.context === null && !("image" in question),
      ),
    ).toBe(true);
  });

  it("includes the four source sentences for both ordering questions", () => {
    const orderingQuestions = topik102IReading.questions.filter(
      (question) => question.type === "order",
    );

    expect(orderingQuestions).toHaveLength(2);
    expect(orderingQuestions.map((question) => question.context)).toEqual([
      [
        "(가) 저는 친구들과 함께 방송국을 구경하러 갔습니다.",
        "(나) 저는 뛰어가서 그 배우와 함께 사진을 찍었습니다.",
        "(다) 그때 제가 좋아하는 배우가 저쪽으로 지나갔습니다.",
        "(라) 우리는 방송국 일 층에서 안내 직원을 기다리고 있었습니다.",
      ],
      [
        "(가) 그것을 확인하는 방법은 아주 간단합니다.",
        "(나) 그럴 때는 정말 배가 고파서 그런 것인지 확인하는 게 좋습니다.",
        "(다) 싫어하는 음식을 생각해도 먹고 싶다면 정말 배가 고픈 것입니다.",
        "(라) 식사를 했는데도 금방 음식을 먹고 싶은 생각이 들 때가 있습니다.",
      ],
    ]);
  });

  it("matches the source text for the bicycle notice and final passage", () => {
    expect(topik102IReading.questions[33].options[2]).toBe(
      "새 주차장은 십일월부터 이용할 수 있습니다.",
    );
    expect(topik102IReading.questions[38].context).toContain(
      "파도가 심한 바다도 건넙니다.",
    );
  });

  it("registers exam 102", () => {
    expect(isSupportedExam("102")).toBe(true);
  });
});

describe("91st TOPIK data", () => {
  it.each([
    [topik91IListening, 30],
    [topik91IReading, 40],
    [topik91IIListening, 50],
    [topik91IIReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("registers exam 91", () => {
    expect(isSupportedExam("91")).toBe(true);
  });
});

describe("96th TOPIK data", () => {
  it.each([
    [topik96IListening, 30],
    [topik96IReading, 40],
    [topik96IIListening, 50],
    [topik96IIReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("registers exam 96 without accepting unknown exams", () => {
    expect(isSupportedExam("96")).toBe(true);
    expect(isSupportedExam("999")).toBe(false);
  });
});

describe("83rd TOPIK data", () => {
  it.each([
    [topik83IListening, 30],
    [topik83IReading, 40],
    [topik83IIListening, 50],
    [topik83IIReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("registers exam 83", () => {
    expect(isSupportedExam("83")).toBe(true);
  });
});

describe("64th TOPIK data", () => {
  it.each([
    [topik64IListening, 30],
    [topik64IReading, 40],
    [topik64IIListening, 50],
    [topik64IIReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("registers exam 64", () => {
    expect(isSupportedExam("64")).toBe(true);
  });
});

describe("60th TOPIK data", () => {
  it.each([
    [topik60IListening, 30],
    [topik60IReading, 40],
    [topik60IIListening, 50],
    [topik60IIReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("registers exam 60", () => {
    expect(isSupportedExam("60")).toBe(true);
  });
});

describe("52nd TOPIK data", () => {
  it.each([
    [topik52IListening, 30],
    [topik52IReading, 40],
    [topik52IIListening, 50],
    [topik52IIReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("registers exam 52", () => {
    expect(isSupportedExam("52")).toBe(true);
  });
});

describe("47th TOPIK data", () => {
  it.each([
    [topik47IListening, 30],
    [topik47IReading, 40],
    [topik47IIListening, 50],
    [topik47IIReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("registers exam 47", () => {
    expect(isSupportedExam("47")).toBe(true);
  });
});

describe("41st TOPIK data", () => {
  it.each([
    [topik41IListening, 30],
    [topik41IReading, 40],
    [topik41IIListening, 50],
    [topik41IIReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("registers exam 41", () => {
    expect(isSupportedExam("41")).toBe(true);
  });
});

describe.each([
  ["37", topik37IListening, topik37IReading, topik37IIListening, topik37IIReading],
  ["36", topik36IListening, topik36IReading, topik36IIListening, topik36IIReading],
  ["35", topik35IListening, topik35IReading, topik35IIListening, topik35IIReading],
])("%sth TOPIK data", (examId, iListening, iReading, iiListening, iiReading) => {
  it.each([
    [iListening, 30],
    [iReading, 40],
    [iiListening, 50],
    [iiReading, 50],
  ])("contains every question and answer", (data, count) => {
    expect(data.questions).toHaveLength(count);
    expect(Object.keys(data.answers)).toHaveLength(count);
    expect(data.questions.reduce((sum, question) => sum + question.points, 0)).toBe(100);
  });

  it("registers the exam", () => {
    expect(isSupportedExam(examId)).toBe(true);
  });
});
