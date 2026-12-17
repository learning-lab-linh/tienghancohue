import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  absoluteUrl,
  buildSitemapEntries,
  defaultDescription,
  defaultKeywords,
  defaultTitle,
  ogImage,
  publicRoutes,
  robotsDisallow,
  shadowingPageSeo,
  siteUrl,
  websiteJsonLd,
} from "./seo";

describe("site SEO", () => {
  it("uses the production host and a Vietnamese search title", () => {
    expect(siteUrl).toMatch(/^https:\/\/topik\.today$/);
    expect(defaultTitle.toLowerCase()).toContain("luyện thi topik");
    expect(defaultTitle).toContain("TOPIK");
    expect(defaultDescription.toLowerCase()).toMatch(/topik i/);
    expect(defaultDescription.toLowerCase()).toMatch(/tiếng việt|tieng viet/);
    expect(defaultDescription).toMatch(/기출문제|shadowing/i);
    expect(defaultDescription).toMatch(/2025/);
    expect(defaultKeywords).toEqual(expect.arrayContaining([
      "luyện đề TOPIK miễn phí",
      "đề thi TOPIK 2025",
      "TOPIK 듣기",
      "한국어능력시험",
    ]));
    expect(ogImage.url).toBe("/mascots/hero-v2.webp");
  });

  it("lists crawlable landing pages and keeps exam sessions out of robots", () => {
    const paths = publicRoutes.map((route) => route.path);
    expect(paths).toEqual(expect.arrayContaining([
      "/",
      "/study",
      "/study/shadowing",
      "/study/shadowing?cat=film",
      "/downloads",
      "/study/games",
      "/study/grammar-games",
      "/writing",
    ]));
    expect(paths.some((path) => path.startsWith("/admin"))).toBe(false);
    expect(paths).not.toContain("/start");
    expect(robotsDisallow).toEqual(expect.arrayContaining([
      "/admin/",
      "/api/",
      "/start",
      "/result",
      "/review",
    ]));
  });

  it("builds absolute sitemap URLs for marketing pages and films", () => {
    const entries = buildSitemapEntries([{ id: "teach-you-a-lesson" }, { id: "exhuma" }]);
    const urls = entries.map((entry) => entry.url);
    expect(urls[0]).toBe("https://topik.today/");
    expect(urls).toContain("https://topik.today/study/shadowing");
    expect(urls).toContain("https://topik.today/study/shadowing?film=teach-you-a-lesson");
    expect(urls).toContain("https://topik.today/study/shadowing?film=exhuma");
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("describes shadowing film and lesson pages for search snippets", () => {
    expect(shadowingPageSeo({})).toEqual({
      title: "Shadowing tiếng Hàn — học nói qua video",
      description: "Nghe, nhắc lại và luyện từng câu tiếng Hàn với bản dịch tiếng Việt. Radio ngắn và phim Hàn cho luyện nói TOPIK.",
      path: "/study/shadowing",
    });
    expect(shadowingPageSeo({ category: "film" }).title).toMatch(/phim/i);
    expect(shadowingPageSeo({ film: { id: "teach-you-a-lesson", title: "Bài Học Đáng Đời" } })).toMatchObject({
      title: "Bài Học Đáng Đời — Shadowing tiếng Hàn",
      path: "/study/shadowing?film=teach-you-a-lesson",
    });
  });

  it("emits WebSite JSON-LD with Vietnamese and Korean names", () => {
    const data = websiteJsonLd();
    expect(data["@type"]).toBe("WebSite");
    expect(data.url).toBe("https://topik.today");
    expect(data.alternateName).toEqual(expect.arrayContaining(["Luyện thi TOPIK", "TOPIK 기출문제"]));
    expect(data.image).toBe("https://topik.today/mascots/hero-v2.webp");
    expect(data.publisher).toMatchObject({
      name: "TOPIK · Khánh Linh",
      logo: { url: "https://topik.today/brand/logo.png" },
    });
    expect(JSON.stringify(data)).not.toContain("</");
  });

  it("joins site paths without double slashes", () => {
    expect(absoluteUrl("/study")).toBe("https://topik.today/study");
    expect(absoluteUrl("study/shadowing")).toBe("https://topik.today/study/shadowing");
  });

  it("wires metadataBase, JSON-LD, robots and sitemap files", () => {
    const layout = readFileSync("app/layout.tsx", "utf8");
    expect(layout).toContain("metadataBase");
    expect(layout).toContain("application/ld+json");
    expect(layout).toContain("ogImage");
    expect(readFileSync("app/robots.ts", "utf8")).toContain("sitemap.xml");
    expect(readFileSync("app/sitemap.ts", "utf8")).toContain("buildSitemapEntries");
    expect(readFileSync("app/page.tsx", "utf8")).toContain("canonical");
  });
});
