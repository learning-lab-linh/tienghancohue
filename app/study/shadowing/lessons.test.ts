import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filmBrowseHref, findFilm, findFilmEpisode, findLesson, filmClipPosition, lessons, lessonsByCategory, listFilms, nextFilmClip, previousFilmClip } from "./lessons";
import handsomeGuysData from "./handsome-guys-data.json";
import radioShorts from "./radio-shorts.json";
import { activeSentenceIndex, usesAlignedWordTimes } from "./timing";

const coreShortIds = ["morning", "thanks", "best", "crisis"] as const;
const shortIds = [...coreShortIds, ...radioShorts.map((clip) => clip.id)];

describe("prepared shadowing lessons", () => {
  it("plays local media instead of YouTube", () => {
    expect(lessons.filter((lesson) => lesson.category === "short").map((lesson) => lesson.id)).toEqual(shortIds);
    expect(lessons.filter((lesson) => lesson.category === "film")).toHaveLength(33);
    for (const lesson of lessons) {
      expect(lesson.media, lesson.id).toMatch(/^(https?:\/\/[^/]+)?\/shadowing\/.+\.mp4(?:\?v=[a-z0-9-]+)?$/);
    }
  });

  it("splits short clips and films into browse categories", () => {
    expect(lessonsByCategory("short").map((lesson) => lesson.id)).toEqual(shortIds);
    expect(listFilms().map((film) => film.id)).toEqual([
      "handsome-guys",
      "teach-you-a-lesson",
      "agent-kim-reactivated",
      "hijack-1971",
      "miracle-in-cell-no-7",
      "exhuma",
      "ngay-khong-con-me",
      "our-sticky-love",
      "love-reset",
      "train-to-busan",
      "peninsula",
      "flu",
      "pandora",
      "a-taxi-driver",
      "fabricated-city",
      "gangster-cop-devil",
      "swindlers",
      "mercy-for-none",
    ]);
    expect(findFilm("handsome-guys")?.lessons.map((lesson) => lesson.id)).toEqual(["handsome-guys-full"]);
    expect(findFilm("handsome-guys")?.title).toBe("Đẹp Trai Thấy Sai Sai");
    expect(findFilm("hijack-1971")?.title).toBe("Vây Hãm Trên Không");
    expect(findFilm("miracle-in-cell-no-7")?.title).toBe("Điều Kỳ Diệu Ở Phòng Giam Số 7");
    expect(findFilm("miracle-in-cell-no-7")?.kind).toBe("movie");
    expect(findFilm("miracle-in-cell-no-7")?.lessons.map((lesson) => lesson.id)).toEqual(["miracle-in-cell-no-7-full"]);
    expect(findFilm("handsome-guys")?.clipCount).toBe(1);
    expect(findFilm("handsome-guys")?.poster).toBe("/shadowing/handsome-guys-poster.jpg");
    expect(findFilm("handsome-guys")?.kind).toBe("movie");
    expect(findFilm("handsome-guys")?.episodes).toEqual([]);
  });

  it("puts the mp4 moov atom at the front so short clips can start without a full download", () => {
    const present = shortIds.filter((id) => existsSync(`public/shadowing/${id}.mp4`));
    if (present.length === 0) return;
    for (const id of present) {
      const header = readFileSync(`public/shadowing/${id}.mp4`).subarray(0, 200_000);
      const moov = header.indexOf(Buffer.from("moov"));
      expect(moov, id).toBeGreaterThan(0);
      expect(moov, id).toBeLessThan(10_000);
    }
  });

  it("lists every lesson with a thumbnail poster", () => {
    for (const lesson of lessons) {
      expect(lesson.poster, lesson.id).toMatch(/^\/shadowing\/.+\.(jpg|jpeg|png|webp)$/);
    }
  });

  it("keeps the full Handsome Guys transcript on one continuous timeline", () => {
    const film = findLesson("handsome-guys-full")!;
    expect(film.duration).toBeGreaterThan(5980);
    expect(film.media).toMatch(/\/shadowing\/handsome-guys-full\.mp4$/);
    expect(film.sentences.length).toBe(handsomeGuysData.sentences.length);
  });

  it("opens a series episode from the film page before listing clips", () => {
    expect(findFilmEpisode("teach-you-a-lesson", 2)?.title).toBe("Tập 2");
    expect(findFilmEpisode("teach-you-a-lesson", "1")?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson")).toBeUndefined();
    expect(findFilmEpisode("handsome-guys", 1)).toBeUndefined();
    expect(filmBrowseHref(findLesson("teach-you-a-lesson-e02")!)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(findLesson("handsome-guys-full")!)).toBe("/study/shadowing?film=handsome-guys");
  });

  it("plays Teach You a Lesson episodes as one full video each with a continuous transcript", () => {
    const film = findFilm("teach-you-a-lesson");
    expect(film?.title).toBe("Bài Học Đáng Đời");
    expect(film?.kind).toBe("series");
    expect(film?.episodes.map((episode) => episode.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(findFilmEpisode("teach-you-a-lesson", 1)?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson", 2)?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson", 3)?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson", 4)?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson", 5)?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson", 6)?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson", 7)?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson", 8)?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson", 9)?.lessons).toHaveLength(1);
    expect(findFilmEpisode("teach-you-a-lesson", 10)?.lessons).toHaveLength(1);
    const first = findLesson("teach-you-a-lesson-e01")!;
    expect(first).toBeDefined();
    expect(first.title).toBe("Tập 1");
    expect(first.media).toMatch(/\/shadowing\/teach-you-a-lesson-e01\.mp4$/);
    expect(first.sentences).toHaveLength(796);
    expect(first.duration).toBeGreaterThan(2960);
    expect(first.sentences[82].start).toBeCloseTo(219.323, 3);
    expect(first.sentences.at(-1)!.start).toBeGreaterThan(45 * 60);
    const second = findLesson("teach-you-a-lesson-e02")!;
    expect(second.title).toBe("Tập 2");
    expect(second.media).toMatch(/\/shadowing\/teach-you-a-lesson-e02-full\.mp4$/);
    expect(second.sentences.length).toBeGreaterThan(850);
    expect(second.duration).toBeGreaterThan(3300);
    expect(second.sentences[0].korean.length).toBeGreaterThan(2);
    const third = findLesson("teach-you-a-lesson-e03")!;
    expect(third.title).toBe("Tập 3");
    expect(third.media).toMatch(/\/shadowing\/teach-you-a-lesson-e03-full\.mp4$/);
    expect(third.sentences).toHaveLength(1044);
    expect(third.duration).toBeGreaterThan(4200);
    expect(third.mediaTimingOffset).toBeCloseTo(0.144, 3);
    expect(third.sentences[0].korean.length).toBeGreaterThan(2);
    const fourth = findLesson("teach-you-a-lesson-e04")!;
    expect(fourth.title).toBe("Tập 4");
    expect(fourth.media).toMatch(/\/shadowing\/teach-you-a-lesson-e04-full\.mp4$/);
    expect(fourth.sentences).toHaveLength(1101);
    expect(fourth.duration).toBeGreaterThan(3800);
    expect(fourth.mediaTimingOffset).toBeCloseTo(0.144, 3);
    expect(fourth.sentences[0].korean.length).toBeGreaterThan(2);
    const fifth = findLesson("teach-you-a-lesson-e05")!;
    expect(fifth.title).toBe("Tập 5");
    expect(fifth.media).toMatch(/\/shadowing\/teach-you-a-lesson-e05-full\.mp4$/);
    expect(fifth.sentences).toHaveLength(962);
    expect(fifth.duration).toBeGreaterThan(3700);
    expect(fifth.mediaTimingOffset).toBeCloseTo(0.144, 3);
    expect(fifth.sentences[0].korean.length).toBeGreaterThan(2);
    const sixth = findLesson("teach-you-a-lesson-e06")!;
    expect(sixth.title).toBe("Tập 6");
    expect(sixth.media).toMatch(/\/shadowing\/teach-you-a-lesson-e06-full\.mp4$/);
    expect(sixth.sentences).toHaveLength(1144);
    expect(sixth.duration).toBeGreaterThan(3900);
    expect(sixth.mediaTimingOffset).toBeCloseTo(0.144, 3);
    expect(sixth.sentences[0].korean.length).toBeGreaterThan(2);
    const seventh = findLesson("teach-you-a-lesson-e07")!;
    expect(seventh.title).toBe("Tập 7");
    expect(seventh.media).toMatch(/\/shadowing\/teach-you-a-lesson-e07-full\.mp4$/);
    expect(seventh.sentences).toHaveLength(989);
    expect(seventh.duration).toBeGreaterThan(3600);
    expect(seventh.mediaTimingOffset).toBeCloseTo(0.144, 3);
    expect(seventh.sentences[0].korean.length).toBeGreaterThan(2);
    const eighth = findLesson("teach-you-a-lesson-e08")!;
    expect(eighth.title).toBe("Tập 8");
    expect(eighth.media).toMatch(/\/shadowing\/teach-you-a-lesson-e08-full\.mp4$/);
    expect(eighth.sentences).toHaveLength(825);
    expect(eighth.duration).toBeGreaterThan(3300);
    expect(eighth.mediaTimingOffset).toBeCloseTo(0.144, 3);
    expect(eighth.sentences[0].korean.length).toBeGreaterThan(2);
    const ninth = findLesson("teach-you-a-lesson-e09")!;
    expect(ninth.title).toBe("Tập 9");
    expect(ninth.media).toMatch(/\/shadowing\/teach-you-a-lesson-e09-full\.mp4$/);
    expect(ninth.sentences).toHaveLength(1091);
    expect(ninth.duration).toBeGreaterThan(3800);
    expect(ninth.mediaTimingOffset).toBeCloseTo(0.144, 3);
    expect(ninth.sentences[0].korean.length).toBeGreaterThan(2);
    const tenth = findLesson("teach-you-a-lesson-e10")!;
    expect(tenth.title).toBe("Tập 10");
    expect(tenth.media).toMatch(/\/shadowing\/teach-you-a-lesson-e10-full\.mp4$/);
    expect(tenth.sentences).toHaveLength(801);
    expect(tenth.duration).toBeGreaterThan(3400);
    expect(tenth.mediaTimingOffset).toBeCloseTo(0.144, 3);
    expect(tenth.sentences[0].korean.length).toBeGreaterThan(2);
    expect(filmBrowseHref(first)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(second)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(third)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(fourth)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(fifth)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(sixth)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(seventh)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(eighth)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(ninth)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(filmBrowseHref(tenth)).toBe("/study/shadowing?film=teach-you-a-lesson");
    expect(nextFilmClip(first)).toBeUndefined();
    expect(previousFilmClip(first)).toBeUndefined();
    expect(filmClipPosition(first)).toEqual({ index: 0, total: 1 });
    film!.lessons.forEach((clip) => {
      clip.sentences.forEach((sentence, sentenceIndex) => {
        for (const word of clip.wordTimes[sentenceIndex]) {
          expect(word.start).toBeGreaterThanOrEqual(sentence.start);
          expect(word.end).toBeGreaterThanOrEqual(word.start);
          expect(word.end).toBeLessThanOrEqual(sentence.end);
        }
      });
    });
  });

  it("plays Agent Kim Reactivated episode 1 as one full video with a continuous transcript", () => {
    const film = findFilm("agent-kim-reactivated");
    expect(film?.title).toBe("Đặc Vụ Kim Tái Khởi Động");
    expect(film?.kind).toBe("series");
    expect(film?.episodes.map((episode) => episode.number)).toEqual([1]);
    const lesson = findLesson("agent-kim-reactivated-e01")!;
    expect(lesson.title).toBe("Tập 1");
    expect(lesson.media).toMatch(/\/shadowing\/agent-kim-reactivated-e01-full\.mp4\?v=76c62744$/);
    expect(lesson.sentences).toHaveLength(1029);
    expect(lesson.duration).toBeGreaterThan(4000);
    expect(lesson.sentences[0].korean.length).toBeGreaterThan(1);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=agent-kim-reactivated");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
    film!.lessons.forEach((clip) => {
      clip.sentences.forEach((sentence, sentenceIndex) => {
        for (const word of clip.wordTimes[sentenceIndex]) {
          expect(word.start).toBeGreaterThanOrEqual(sentence.start);
          expect(word.end).toBeGreaterThanOrEqual(word.start);
          expect(word.end).toBeLessThanOrEqual(sentence.end);
        }
      });
    });
  });

  it("finds a lesson only when an id is given", () => {
    expect(findLesson()).toBeUndefined();
    expect(findLesson("morning")?.title).toBe("Biết ơn mỗi buổi sáng");
    expect(findLesson("missing")).toBeUndefined();
  });

  it("advances to the next clip of the same film and stops on the last clip", () => {
    const only = findLesson("handsome-guys-full");
    expect(only && nextFilmClip(only)).toBeUndefined();
    expect(findLesson("morning") && nextFilmClip(findLesson("morning")!)).toBeUndefined();
    expect(findLesson("teach-you-a-lesson-e01") && nextFilmClip(findLesson("teach-you-a-lesson-e01")!)).toBeUndefined();
  });

  it("names the previous clip and the position inside a film", () => {
    const only = findLesson("handsome-guys-full");
    expect(only && previousFilmClip(only)).toBeUndefined();
    expect(only && filmClipPosition(only)).toEqual({ index: 0, total: 1 });
    expect(findLesson("morning") && filmClipPosition(findLesson("morning")!)).toBeUndefined();
    expect(findLesson("teach-you-a-lesson-e01") && filmClipPosition(findLesson("teach-you-a-lesson-e01")!)).toEqual({
      index: 0,
      total: 1,
    });
  });

  for (const lesson of lessons) {
    it(`${lesson.id}: has ordered, playable sentences and matching word timing`, () => {
      expect(lesson.sentences.length).toBeGreaterThan(0);
      expect(lesson.wordTimes).toHaveLength(lesson.sentences.length);
      lesson.sentences.forEach((sentence, index) => {
        expect(sentence.start).toBeGreaterThanOrEqual(index ? lesson.sentences[index - 1].end : 0);
        expect(sentence.end).toBeGreaterThan(sentence.start);
        expect(sentence.end).toBeLessThanOrEqual(lesson.duration);
        expect(lesson.wordTimes[index]).toHaveLength(sentence.korean.split(" ").length);
        expect(activeSentenceIndex(lesson.sentences, sentence.start)).toBe(index);
        expect(sentence.vietnamese.length).toBeGreaterThan(0);
      });
    });
  }

  it("translates 연 in the Churchill quote as kite, not flag", () => {
    const quote = findLesson("crisis")?.sentences.find((sentence) => sentence.korean.includes("연은 순풍이"));
    expect(quote?.vietnamese).toMatch(/diều/i);
    expect(quote?.vietnamese).not.toMatch(/cờ/i);
  });

  it("keeps the crisis parable punchline as inevitability, not a confused question", () => {
    const lesson = findLesson("crisis");
    const saint = lesson?.sentences.find((sentence) => sentence.korean.includes("성자"));
    const punchlines = lesson?.sentences.filter((sentence) => sentence.korean.includes("그럴 수밖에")) ?? [];
    expect(saint?.vietnamese).toMatch(/thánh nhân/i);
    expect(punchlines).toHaveLength(2);
    for (const line of punchlines) {
      expect(line.vietnamese).toMatch(/chẳng còn cách nào khác/i);
      expect(line.vietnamese).not.toMatch(/chẳng lẽ/i);
    }
  });

  it("fixes Soniox homonyms in other radio shorts", () => {
    const bloom = findLesson("best")?.sentences.find((sentence) => sentence.korean.includes("인생이 피나"));
    expect(bloom?.vietnamese).toMatch(/nở/i);
    expect(bloom?.vietnamese).not.toMatch(/máu/i);
    const korea = findLesson("election-ad")?.sentences.find((sentence) => sentence.korean.includes("고대를"));
    expect(korea?.vietnamese).toMatch(/Korea/i);
    expect(korea?.vietnamese).not.toMatch(/thời đại/i);
    const slide = findLesson("child-heart")?.sentences.find((sentence) => sentence.korean.includes("미끄럼틀"));
    expect(slide?.vietnamese).toMatch(/cầu trượt/i);
    expect(slide?.vietnamese).not.toMatch(/trượt tuyết/i);
    const bed = findLesson("child-heart")?.sentences.find((sentence) => sentence.korean.includes("잠자리가"));
    expect(bed?.vietnamese).toMatch(/^Tôi có chỗ/i);
    const flower = findLesson("comfort-words")?.sentences.find((sentence) => sentence.korean.includes("꽃이"));
    expect(flower?.korean).toMatch(/못 됐어/);
    expect(flower?.vietnamese).toMatch(/đóa hoa/i);
  });

  it("plays Miracle in Cell No. 7 as one full video with a continuous transcript", () => {
    const film = findFilm("miracle-in-cell-no-7");
    const lesson = findLesson("miracle-in-cell-no-7-full")!;
    expect(film?.title).toBe("Điều Kỳ Diệu Ở Phòng Giam Số 7");
    expect(film?.poster).toBe("/shadowing/miracle-in-cell-no-7-poster.jpg");
    expect(lesson.media).toMatch(/\/shadowing\/miracle-in-cell-no-7-full\.mp4$/);
    expect(lesson.duration).toBeGreaterThan(7360);
    expect(lesson.sentences.length).toBe(2248);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(7000);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=miracle-in-cell-no-7");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it("plays Exhuma as one full video with a continuous transcript", () => {
    const film = findFilm("exhuma");
    const lesson = findLesson("exhuma-full")!;
    expect(film?.title).toBe("Quật Mộ Trùng Ma");
    expect(film?.kind).toBe("movie");
    expect(film?.poster).toBe("/shadowing/exhuma-poster.jpg");
    expect(lesson.media).toMatch(/\/shadowing\/exhuma-full\.mp4$/);
    expect(lesson.duration).toBeGreaterThan(7700);
    expect(lesson.sentences).toHaveLength(1450);
    expect(lesson.mediaTimingOffset).toBeCloseTo(0.13, 2);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(7000);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=exhuma");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it("plays Our Sticky Love episode 1 as one full video with a continuous transcript", () => {
    const film = findFilm("our-sticky-love");
    const lesson = findLesson("our-sticky-love-e01")!;
    expect(film?.title).toBe("Kẹo Ngọt Tình Yêu");
    expect(film?.kind).toBe("series");
    expect(film?.episodes.map((episode) => episode.number)).toEqual([1]);
    expect(film?.poster).toBe("/shadowing/our-sticky-love-poster.jpg");
    expect(lesson.title).toBe("Tập 1");
    expect(lesson.media).toMatch(/\/shadowing\/our-sticky-love-e01-full\.mp4$/);
    expect(lesson.sentences).toHaveLength(651);
    expect(lesson.mediaTimingOffset).toBeCloseTo(0.145, 3);
    expect(lesson.duration).toBeGreaterThan(2900);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(2800);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=our-sticky-love");
    expect(findFilmEpisode("our-sticky-love", 1)?.lessons).toHaveLength(1);
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it("plays Mercy For None episodes 1 through 7 as full videos with continuous transcripts", () => {
    const film = findFilm("mercy-for-none");
    const episodes = [1, 2, 3, 4, 5, 6, 7].map((number) => findLesson(`mercy-for-none-e0${number}`)!);
    const [first, second, third, fourth, fifth, sixth, seventh] = episodes;
    expect(film?.title).toBe("Không Dung Thứ");
    expect(film?.kind).toBe("series");
    expect(film?.episodes.map((episode) => episode.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(film?.poster).toBe("/shadowing/mercy-for-none-poster.jpg");
    expect(episodes.map((lesson) => lesson.title)).toEqual(["Tập 1", "Tập 2", "Tập 3", "Tập 4", "Tập 5", "Tập 6", "Tập 7"]);
    expect(episodes.map((lesson) => lesson.media)).toEqual([
      expect.stringMatching(/\/shadowing\/mercy-for-none-e01-full\.mp4$/),
      expect.stringMatching(/\/shadowing\/mercy-for-none-e02-full\.mp4$/),
      expect.stringMatching(/\/shadowing\/mercy-for-none-e03-full\.mp4$/),
      expect.stringMatching(/\/shadowing\/mercy-for-none-e04-full\.mp4$/),
      expect.stringMatching(/\/shadowing\/mercy-for-none-e05-full\.mp4$/),
      expect.stringMatching(/\/shadowing\/mercy-for-none-e06-full\.mp4$/),
      expect.stringMatching(/\/shadowing\/mercy-for-none-e07-full\.mp4$/),
    ]);
    expect(episodes.map((lesson) => lesson.sentences.length)).toEqual([333, 554, 356, 338, 361, 355, 342]);
    for (const lesson of episodes) expect(lesson.mediaTimingOffset).toBeCloseTo(0.144, 3);
    expect(first.duration).toBeGreaterThan(2200);
    expect(second.duration).toBeGreaterThan(2300);
    expect(third.duration).toBeGreaterThan(1850);
    expect(fourth.duration).toBeGreaterThan(1700);
    expect(fifth.duration).toBeGreaterThan(2150);
    expect(sixth.duration).toBeGreaterThan(2300);
    expect(seventh.duration).toBeGreaterThan(2550);
    for (const lesson of episodes) expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(first.sentences.at(-1)!.start).toBeGreaterThan(2100);
    expect(second.sentences.at(-1)!.start).toBeGreaterThan(2200);
    expect(third.sentences.at(-1)!.start).toBeGreaterThan(1800);
    expect(fourth.sentences.at(-1)!.start).toBeGreaterThan(1650);
    expect(fifth.sentences.at(-1)!.start).toBeGreaterThan(2100);
    expect(sixth.sentences.at(-1)!.start).toBeGreaterThan(2300);
    expect(seventh.sentences.at(-1)!.start).toBeGreaterThan(2500);
    expect(filmBrowseHref(first)).toBe("/study/shadowing?film=mercy-for-none");
    for (const number of [1, 2, 3, 4, 5, 6, 7]) {
      expect(findFilmEpisode("mercy-for-none", number)?.lessons).toHaveLength(1);
    }
    expect(nextFilmClip(first)).toBeUndefined();
    expect(previousFilmClip(seventh)).toBeUndefined();
    expect(filmClipPosition(first)).toEqual({ index: 0, total: 1 });
  });

  it("plays Love Reset as one full video with a continuous transcript", () => {
    const film = findFilm("love-reset");
    const lesson = findLesson("love-reset-full")!;
    expect(film?.title).toBe("Yêu Lại Vợ Ngầu");
    expect(film?.kind).toBe("movie");
    expect(film?.poster).toBe("/shadowing/love-reset-poster.jpg");
    expect(lesson.media).toMatch(/\/shadowing\/love-reset-full\.mp4$/);
    expect(lesson.duration).toBeGreaterThan(6800);
    expect(lesson.sentences).toHaveLength(2102);
    expect(lesson.mediaTimingOffset).toBeCloseTo(0.146, 3);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(6600);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=love-reset");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it("plays Train to Busan as one full video with a continuous transcript", () => {
    const film = findFilm("train-to-busan");
    const lesson = findLesson("train-to-busan-full")!;
    expect(film?.title).toBe("Chuyến Tàu Sinh Tử");
    expect(film?.kind).toBe("movie");
    expect(film?.poster).toBe("/shadowing/train-to-busan-poster.jpg");
    expect(lesson.media).toMatch(/\/shadowing\/train-to-busan-full\.mp4$/);
    expect(lesson.duration).toBeGreaterThan(6700);
    expect(lesson.sentences).toHaveLength(1066);
    expect(lesson.mediaTimingOffset).toBeCloseTo(0.152, 3);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(6500);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=train-to-busan");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it("plays Peninsula as one full video with a continuous transcript", () => {
    const film = findFilm("peninsula");
    const lesson = findLesson("peninsula-full")!;
    expect(film?.title).toBe("Bán Đảo");
    expect(film?.kind).toBe("movie");
    expect(film?.poster).toBe("/shadowing/peninsula-poster.jpg");
    expect(lesson.media).toMatch(/\/shadowing\/peninsula-full\.mp4$/);
    expect(lesson.duration).toBeGreaterThan(6500);
    expect(lesson.sentences).toHaveLength(954);
    expect(lesson.mediaTimingOffset).toBeCloseTo(0.129, 3);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(6300);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=peninsula");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it("plays Flu as one full video with a continuous transcript", () => {
    const film = findFilm("flu");
    const lesson = findLesson("flu-full")!;
    expect(film?.title).toBe("Đại Dịch Cúm");
    expect(film?.kind).toBe("movie");
    expect(film?.poster).toBe("/shadowing/flu-poster.jpg");
    expect(lesson.media).toMatch(/\/shadowing\/flu-full\.mp4$/);
    expect(lesson.duration).toBeGreaterThan(7200);
    expect(lesson.sentences).toHaveLength(2367);
    expect(lesson.mediaTimingOffset).toBeCloseTo(0.134, 3);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(7200);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=flu");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it("plays Pandora as one full video with a continuous transcript", () => {
    const film = findFilm("pandora");
    const lesson = findLesson("pandora-full")!;
    expect(film?.title).toBe("Thảm Họa Hạt Nhân");
    expect(film?.kind).toBe("movie");
    expect(film?.poster).toBe("/shadowing/pandora-poster.jpg");
    expect(lesson.media).toMatch(/\/shadowing\/pandora-full\.mp4$/);
    expect(lesson.duration).toBeGreaterThan(7600);
    expect(lesson.sentences).toHaveLength(2912);
    expect(lesson.wordTimes).toHaveLength(2912);
    expect(lesson.mediaTimingOffset).toBeCloseTo(0.087, 3);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(7500);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=pandora");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it("plays A Taxi Driver as one full video with a continuous transcript", () => {
    const film = findFilm("a-taxi-driver");
    const lesson = findLesson("a-taxi-driver-full")!;
    expect(film?.title).toBe("Tài Xế Taxi");
    expect(film?.kind).toBe("movie");
    expect(film?.poster).toBe("/shadowing/a-taxi-driver-poster.jpg");
    expect(lesson.media).toMatch(/\/shadowing\/a-taxi-driver-full\.mp4$/);
    expect(lesson.duration).toBeGreaterThan(7900);
    expect(lesson.sentences).toHaveLength(1667);
    expect(lesson.wordTimes).toHaveLength(1667);
    expect(lesson.mediaTimingOffset).toBeCloseTo(0.098, 3);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(7700);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=a-taxi-driver");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it.each([
    { id: "fabricated-city", title: "Giả Tưởng Đô Thị", count: 1748, offset: 0.081, duration: 7290, last: 7200 },
    { id: "gangster-cop-devil", title: "Trùm, Cớm và Ác Quỷ", count: 1588, offset: 0.085, duration: 6260, last: 6200 },
    { id: "swindlers", title: "Vòng Xoáy Lừa Đảo", count: 1679, offset: 0.08, duration: 6690, last: 6600 },
  ])("plays $title as one full video with a continuous transcript", ({ id, title, count, offset, duration, last }) => {
    const film = findFilm(id);
    const lesson = findLesson(`${id}-full`)!;
    expect(film?.title).toBe(title);
    expect(film?.kind).toBe("movie");
    expect(film?.poster).toBe(`/shadowing/${id}-poster.jpg`);
    expect(lesson.media).toBe(`/shadowing/${id}-full.mp4`);
    expect(lesson.duration).toBeGreaterThan(duration);
    expect(lesson.sentences).toHaveLength(count);
    expect(lesson.wordTimes).toHaveLength(count);
    expect(lesson.mediaTimingOffset).toBeCloseTo(offset, 3);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(last);
    expect(filmBrowseHref(lesson)).toBe(`/study/shadowing?film=${id}`);
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });


  it("plays Ngày không còn mẹ as one full video with a continuous transcript", () => {
    const film = findFilm("ngay-khong-con-me");
    const lesson = findLesson("ngay-khong-con-me-full")!;
    expect(film?.title).toBe("Ngày không còn mẹ");
    expect(film?.kind).toBe("movie");
    expect(film?.poster).toBe("/shadowing/ngay-khong-con-me-poster.jpg");
    expect(lesson.media).toMatch(/\/shadowing\/ngay-khong-con-me-full\.mp4$/);
    expect(lesson.duration).toBeGreaterThan(6000);
    expect(lesson.sentences).toHaveLength(1377);
    expect(lesson.mediaTimingOffset ?? 0).toBeCloseTo(0, 2);
    expect(lesson.sentences[0].korean).toMatch(/[가-힣]/);
    expect(lesson.sentences.at(-1)!.start).toBeGreaterThan(5500);
    expect(filmBrowseHref(lesson)).toBe("/study/shadowing?film=ngay-khong-con-me");
    expect(nextFilmClip(lesson)).toBeUndefined();
    expect(previousFilmClip(lesson)).toBeUndefined();
    expect(filmClipPosition(lesson)).toEqual({ index: 0, total: 1 });
  });

  it("keeps Handsome Guys Vietnamese cues readable on the full film transcript", () => {
    const film = findLesson("handsome-guys-full")!;
    expect(film.sentences).toHaveLength(1284);
    expect(film.sentences[0].vietnamese).toMatch(/[A-Za-zÀ-ỹĂăÂâÊêÔôƠơƯư]/);
  });

  it("uses Soniox Korean and Vietnamese instead of the old subtitle files", () => {
    for (const id of ["morning", "thanks", "best", "crisis", "imperfect", "wake-up", "saving-habit", "handsome-guys-full", "teach-you-a-lesson-e01"] as const) {
      const lesson = findLesson(id);
      expect(lesson?.sentences.length, id).toBeGreaterThan(8);
      for (const sentence of lesson?.sentences ?? []) {
        expect(sentence.korean, id).toMatch(/[가-힣]/);
        expect(sentence.vietnamese, id).toMatch(/[A-Za-zÀ-ỹĂăÂâÊêÔôƠơƯư]/);
      }
    }
  });

  it("uses Soniox word intervals on most multi-word cues instead of even splits", () => {
    let multi = 0;
    let aligned = 0;
    for (const lesson of lessons) {
      lesson.sentences.forEach((sentence, index) => {
        const count = sentence.korean.split(" ").filter(Boolean).length;
        if (count < 2) return;
        multi += 1;
        if (usesAlignedWordTimes(lesson.wordTimes[index], count)) aligned += 1;
      });
    }
    expect(multi).toBeGreaterThan(100);
    expect(aligned / multi).toBeGreaterThan(0.85);
  });
});
