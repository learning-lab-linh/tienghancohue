import { describe, expect, it } from "vitest";
import {
  gradePictureExercise,
  pictureCategories,
  pictureLevels,
  toPublicPictureLesson,
  validatePictureLesson,
  type PictureLesson,
} from "./model";
import { pictureLessons } from "./data";

describe("picture learning content contract", () => {
  it("ships five valid reviewed seed lessons across the requested scenarios", () => {
    expect(pictureLessons).toHaveLength(5);
    expect(pictureLessons.every(validatePictureLesson)).toBe(true);
    expect(new Set(pictureLessons.map((lesson) => lesson.category)).size).toBeGreaterThan(3);
    expect(pictureLevels).toContain(1);
    expect(pictureCategories).toContain("가족");
  });

  it("removes protected answers and model content from the public lesson payload", () => {
    const publicLesson = toPublicPictureLesson(pictureLessons[0]);
    const serialized = JSON.stringify(publicLesson);

    expect(serialized).not.toContain('"answer"');
    expect(serialized).not.toContain('"acceptedAnswers"');
    expect(serialized).not.toContain(pictureLessons[0].modelDescription.korean);
    expect(publicLesson.stages[0].exercise.options).toHaveLength(3);
  });

  it("grades only after submission and accepts configured alternatives", () => {
    const lesson = pictureLessons[0];
    const exercise = lesson.stages[0].exercise;
    expect(gradePictureExercise(exercise, "요리하고 있습니다").correct).toBe(false);
    expect(gradePictureExercise(exercise, "산책하고 있습니다").correct).toBe(true);

    const ordering = lesson.stages[3].exercise;
    expect(gradePictureExercise(ordering, "아버지와 딸이 공원에서 강아지를 데리고 산책하고 있습니다").correct).toBe(true);
  });

  it("rejects unsafe or incomplete lesson records", () => {
    const invalid = { ...pictureLessons[0], image: "javascript:alert(1)" } as PictureLesson;
    expect(validatePictureLesson(invalid)).toBe(false);
  });
});
