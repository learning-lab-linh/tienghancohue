import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("external application shell accessibility", () => {
  it("declares Vietnamese as the primary language and offers a skip link", () => {
    const layout = projectFile("app/layout.tsx");

    expect(layout).toContain('<html lang="vi">');
    expect(layout).toContain('className="skip-link"');
    expect(layout).toContain('href="#main-content"');
    // Router-owned loading must not be covered by a click-triggered blocking overlay.
    expect(layout).not.toContain("<NavigationLoading />");
    expect(layout).toContain("<DelayedLoginPrompt>");
    expect(projectFile("components/delayed-login-prompt.tsx")).toContain("onAuthStateChanged");
    expect(projectFile("components/delayed-login-prompt.tsx")).toContain("remainingLoginPromptDelay");
    expect(projectFile("app/loading.tsx")).toContain("MascotLoading");
    expect(projectFile("components/mascot-loading.tsx")).toContain("/brand/tienghancohue-logo.jpg");
  });

  it("announces the current primary navigation destination", () => {
    const navigation = projectFile("app/catalog-mobile-nav.tsx");

    expect(navigation).toContain('aria-current={active === item.key ? "page" : undefined}');
  });

  it("moves primary navigation and header utilities into an accessible drawer", () => {
    const shell = projectFile("app/catalog-shell.tsx");
    const mobileNav = projectFile("app/catalog-mobile-nav.tsx");

    expect(shell).toContain("<CatalogMobileNav active={active} />");
    expect(shell).toContain("<AccountMenu />");
    expect(shell).not.toContain("<InstallAppHint />");
    expect(shell).not.toContain("<GoalGuideMenu />");
    expect(shell).not.toContain("catalog-exam-select");
    expect(mobileNav).toContain('aria-haspopup="dialog"');
    expect(mobileNav).toContain('aria-label="Điều hướng chính trên điện thoại"');
    expect(mobileNav).toContain('aria-current={active === item.key ? "page" : undefined}');
    expect(mobileNav).toContain("dialogRef.current?.showModal()");
    expect(mobileNav).toContain("<InstallAppHint onBeforeOpen={closeDrawer} />");
    expect(mobileNav).toContain("<GoalGuideMenu onBeforeOpen={closeDrawer} showLabel />");
    expect(mobileNav).toContain("<MemoryTipsMenu onBeforeOpen={closeDrawer} />");
    expect(mobileNav).toContain("flashcards: Layers3");
    expect(projectFile("app/catalog-nav.ts")).toContain('href: "/study/flashcards"');
  });

  it("offers an accessible super-memory tips utility", () => {
    const memoryTips = projectFile("app/memory-tips-menu.tsx");

    expect(memoryTips).toContain('aria-haspopup="dialog"');
    expect(memoryTips).toContain("Mẹo siêu trí nhớ");
    expect(memoryTips).toContain('aria-labelledby="memory-tips-title"');
    expect(memoryTips).toContain("Ôn cách quãng");
    expect(memoryTips).toContain("Tự kiểm tra");
  });

  it("keeps study destinations visible on the study page and in every drawer", () => {
    const studyPage = projectFile("app/study/page.tsx");
    const drawer = projectFile("app/catalog-mobile-nav.tsx");

    expect(studyPage).toContain('className="study-welcome"');
    expect(studyPage).toContain('className="study-mode-grid"');
    expect(studyPage).not.toContain("{/* <section className=\"study-welcome\"");
    expect(drawer).toContain('aria-label="Điều hướng học tập"');
    expect(drawer).not.toContain('active === "study" &&');
    expect(drawer).toContain("Luyện theo dạng");
    expect(studyPage).toContain('href="/study/ibt"');
    expect(drawer).toContain('href: "/study/ibt"');
    expect(drawer).toContain("Ôn thi IBT");
    expect(drawer).toContain("Dạng câu & cách giải");
    expect(drawer).toContain("Từ Hán–Hàn");
    expect(drawer).toContain("Thư viện Hán–Hàn");
    expect(drawer).toContain('href: "/study/hanja/library"');
    expect(drawer).toContain("Học ngữ pháp");
    expect(drawer).toContain("Game từ vựng");
    expect(drawer).toContain('href: "/study/games"');
    expect(drawer).toContain("Game ngữ pháp");
    expect(drawer).toContain('href: "/study/grammar-games"');
  });

  it("does not repeat study navigation inside practice mode", () => {
    const practicePage = projectFile("app/study/practice/page.tsx");

    expect(practicePage).not.toContain("practice-mode-links");
    expect(practicePage).not.toContain('aria-label="Các mode học tập"');
  });

  it("opens an exam picker before analyzing a specific exam", () => {
    const drawer = projectFile("app/catalog-mobile-nav.tsx");
    const analyzePage = projectFile("app/study/analyze/page.tsx");

    expect(drawer).toContain('href: "/study/analyze"');
    expect(drawer).not.toContain('href: "/study/analyze?exam=102');
    expect(analyzePage).toContain('className="analysis-exam-list"');
    expect(analyzePage).toContain("Chọn đề muốn phân tích");
  });

  it("keeps the app installation label visible inside the drawer on small screens", () => {
    const styles = projectFile("app/globals.css");
    const installGuide = projectFile("app/install-app-hint.tsx");

    expect(installGuide).toContain("<span>Hướng dẫn cài app</span>");
    expect(styles).toContain(".catalog-drawer-utilities .install-hint-trigger span");
    expect(styles).toContain("position: static;");
    expect(styles).toContain("width: auto;");
    expect(styles).toContain("clip: auto;");
  });

  it("gives Hanja search fields stable browser metadata", () => {
    const learning = projectFile("app/study/hanja/hanja-learning.tsx");
    const library = projectFile("app/study/hanja/hanja-dictionary-browse.tsx");

    expect(learning).toContain('name="hanja-family-search"');
    expect(library).toContain('name="hanja-dictionary-search"');
    expect(learning.match(/type="search"/g)).toHaveLength(1);
    expect(library.match(/type="search"/g)).toHaveLength(1);
    expect(learning.match(/autoComplete="off"/g)).toHaveLength(1);
    expect(library.match(/autoComplete="off"/g)).toHaveLength(1);
    expect(learning).toContain('aria-label="Chọn họ từ Hán–Hàn"');
    expect(learning).toContain("Bài tiếp theo");
  });

  it("does not render the redundant statistics filter form", () => {
    const statisticsPage = projectFile("app/statistics/page.tsx");

    expect(statisticsPage).not.toContain('className="statistics-filters"');
    expect(statisticsPage).not.toContain('type="submit">Xem kết quả');
  });

  it("provides an accessible vocabulary flashcard experience", () => {
    const page = projectFile("app/study/flashcards/page.tsx");
    const session = projectFile("app/study/flashcards/flashcard-session.tsx");

    expect(page).toContain('active="flashcards"');
    expect(page).toContain('href="/study/flashcards?kind=grammar"');
    expect(session).toContain('aria-label="Lật thẻ để xem nghĩa"');
    expect(session).toContain("aria-pressed");
    expect(session).toContain("CÂU VÍ DỤ");
    expect(session).toContain("Đã nhớ từ này");
    expect(session).toContain("Đã nhớ mẫu này");
  });

  it("does not publish two competing favicon.ico files", () => {
    const faviconPaths = ["app/favicon.ico", "public/favicon.ico"]
      .filter((path) => existsSync(join(process.cwd(), path)));

    expect(faviconPaths).toHaveLength(1);
  });
});
