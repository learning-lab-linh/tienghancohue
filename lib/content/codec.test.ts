import { describe, expect, it } from "vitest";
import { encodeContent, decodeContent, contentId } from "./codec";

describe("portable content", () => {
  it("round-trips large Korean text and nested word timing arrays", () => {
    const value = { text: "한국어🙂".repeat(100000), times: [[{ start: 1, end: 2 }]] };
    const encoded = encodeContent(value);
    expect(encoded.chunks.length).toBeGreaterThan(1);
    expect(decodeContent(encoded.version, encoded.chunks)).toEqual(value);
    expect(encoded.chunks.every(c => Buffer.byteLength(c) < 900000)).toBe(true);
  });
  it("rejects incomplete or corrupt imports", () => {
    const encoded = encodeContent({ text: "한국어" });
    expect(() => decodeContent(encoded.version, [])).toThrow();
    expect(() => decodeContent(encoded.version, ["e30="])).toThrow();
  });
  it("uses stable ids and rejects paths outside content", () => {
    expect(contentId("exams/102/topik-i-reading")).toBe(contentId("exams/102/topik-i-reading"));
    expect(() => contentId("../secrets/key")).toThrow();
  });
});
