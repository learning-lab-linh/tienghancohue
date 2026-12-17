import { describe, expect, it } from "vitest";
import { getMediaUrl, mediaBaseUrl, mediaObjectKey, needsSignedMedia, playbackMediaPath } from "./media";

describe("media object keys", () => {
  it("accepts shadowing and exam files and strips query/origin", () => {
    expect(mediaObjectKey("/shadowing/handsome-guys-full.mp4")).toBe("shadowing/handsome-guys-full.mp4");
    expect(mediaObjectKey("shadowing/agent-kim-reactivated-e01-full.mp4?v=76c62744")).toBe("shadowing/agent-kim-reactivated-e01-full.mp4");
    expect(mediaObjectKey("/shadowing/captions/lesson.json")).toBe("shadowing/captions/lesson.json");
    expect(mediaObjectKey("/exams/37/topik-i/listening/topik-i-37-listening.mp3")).toBe("exams/37/topik-i/listening/topik-i-37-listening.mp3");
  });
  it("rejects path escape and unknown prefixes", () => {
    expect(mediaObjectKey("../secrets/key.mp4")).toBeNull();
    expect(mediaObjectKey("shadowing/../exams/x.mp4")).toBeNull();
    expect(mediaObjectKey("/mascots/hero.png")).toBeNull();
    expect(mediaObjectKey("https://evil.example/shadowing/wake-up.mp4")).toBe("shadowing/wake-up.mp4");
  });
});

describe("playbackMediaPath", () => {
  it("keeps relative paths and strips the configured CDN origin", () => {
    expect(playbackMediaPath("/shadowing/wake-up.mp4", "")).toBe("/shadowing/wake-up.mp4");
    expect(playbackMediaPath("https://media.topik.today/shadowing/wake-up.mp4?v=1", "https://media.topik.today")).toBe("/shadowing/wake-up.mp4?v=1");
    expect(needsSignedMedia("https://media.topik.today")).toBe(true);
    expect(needsSignedMedia("")).toBe(false);
  });
});

describe("getMediaUrl", () => {
  it("keeps absolute http(s) URLs", () => {
    expect(getMediaUrl("https://cdn.example/exams/37/listening/a.mp3")).toBe("https://cdn.example/exams/37/listening/a.mp3");
    expect(getMediaUrl("http://localhost:8787/shadowing/wake-up.mp4", "https://media.topik.today")).toBe("http://localhost:8787/shadowing/wake-up.mp4");
  });

  it("serves local public paths when the media origin is empty", () => {
    expect(getMediaUrl("/exams/37/listening/topik-37-listening.mp3", "")).toBe("/exams/37/listening/topik-37-listening.mp3");
    expect(getMediaUrl("shadowing/handsome-guys-full.mp4", "")).toBe("/shadowing/handsome-guys-full.mp4");
  });

  it("prepends the media origin without duplicating slashes", () => {
    expect(getMediaUrl("/shadowing/wake-up.mp4", "https://media.topik.today")).toBe("https://media.topik.today/shadowing/wake-up.mp4");
    expect(getMediaUrl("exams/37/listening/topik-37-listening.mp3", "https://media.topik.today/")).toBe("https://media.topik.today/exams/37/listening/topik-37-listening.mp3");
    expect(getMediaUrl("///shadowing/wake-up.mp4", "https://media.topik.today///")).toBe("https://media.topik.today/shadowing/wake-up.mp4");
  });

  it("trims the configured origin", () => {
    expect(mediaBaseUrl(" https://media.topik.today/ ")).toBe("https://media.topik.today");
  });
});
