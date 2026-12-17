import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { catalogNavItems, getCatalogHeaderHeroClass, getCatalogMode, modeNavItems } from "./catalog-nav";

const shell = readFileSync(join(process.cwd(), "app/catalog-shell.tsx"), "utf8");

describe("catalog header navigation", () => {
  it("exposes the two product modes without changing legacy destinations", () => {
    expect(modeNavItems).toEqual([
      { key: "exam", label: "TOPIK Exam", href: "/" },
      { key: "learn", label: "TOPIK Learn", href: "/study" },
    ]);
    expect(getCatalogMode("exams")).toBe("exam");
    expect(getCatalogMode("study")).toBe("learn");
    expect(getCatalogMode("flashcards")).toBe("learn");
  });

  it("exposes the primary drawer destinations", () => {
    expect(catalogNavItems.map(({ label, href }) => ({ label, href }))).toEqual([
      { label: "기출문제", href: "/" },
      { label: "학습", href: "/study" },
      { label: "단어장", href: "/statistics?kind=vocabulary" },
      { label: "FLASHCARD", href: "/study/flashcards" },
    ]);
  });

  it("marks nested-page heroes as compact", () => {
    expect(getCatalogHeaderHeroClass("study", true)).toContain("is-compact");
    expect(getCatalogHeaderHeroClass("study", false)).not.toContain("is-compact");
  });

  it("closes every catalog page with a TOPIK footer and useful destinations", () => {
    expect(shell).toContain('aria-label="Liên kết chân trang"');
    expect(shell).toContain('href: "/"');
    expect(shell).toContain('href: "/study"');
    expect(shell).toContain('href: "/study/games"');
    expect(shell).toContain('href: "/study/grammar-games"');
    expect(shell).toContain('href: "/study/hanja"');
    expect(shell).toContain('href: "/study/hanja/library"');
    expect(shell).toContain('href: "/downloads"');
    expect(shell).toContain('href: "/donate"');
    expect(shell).toContain('alt="교육부 국립국제교육원"');
    expect(shell).toContain("Developed by");
    expect(shell).toContain("catalog-footer-link");
    expect(shell).toContain("→");
    expect(shell).toContain("CatalogModeSwitcher");
  });

  it("keeps secondary study tools behind progressive disclosure on mobile", () => {
    const mobileNav = readFileSync(join(process.cwd(), "app/catalog-mobile-nav.tsx"), "utf8");
    const studyPage = readFileSync(join(process.cwd(), "app/study/page.tsx"), "utf8");

    expect(mobileNav).toContain('className="catalog-drawer-more"');
    expect(mobileNav).toContain("studyNavItems.slice(0, 5)");
    expect(studyPage).toContain('className="study-today"');
    expect(studyPage).toContain("Chọn một việc nhỏ để tiến bộ");
  });

  it("shows a header login button for visitors who are signed out", () => {
    const menu = readFileSync(join(process.cwd(), "components/account-menu.tsx"), "utf8");

    expect(shell).toContain("<AccountMenu />");
    expect(menu).toContain("Đăng nhập");
    expect(menu).toContain("signInWithGoogle");
    expect(menu).toContain("header-login");
  });
});
