import { describe, expect, it } from "vitest";
import { victoryNotes } from "./game-celebration";

describe("game celebration", () => {
  it("uses a short ascending victory melody", () => {
    expect(victoryNotes.map((note) => note.frequency)).toEqual([523.25, 659.25, 783.99, 1046.5]);
    expect(victoryNotes.at(-1)?.delay).toBeLessThan(0.5);
  });
});
