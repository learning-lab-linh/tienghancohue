import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { gameAuthView, gameLoginNotice } from "./game-auth";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("game login gate", () => {
  it("asks unsigned visitors to log in before they can play", () => {
    expect(gameAuthView("unknown")).toBe("loading");
    expect(gameAuthView("signedOut")).toBe("login");
    expect(gameAuthView("signedIn")).toBe("play");
    expect(gameLoginNotice).toBe("Bạn vui lòng đăng nhập để có trải nghiệm tốt hơn");
  });

  it("wraps the vocabulary games behind the login notice", () => {
    const page = projectFile("app/study/games/[game]/page.tsx");
    const gate = projectFile("app/study/games/game-auth-gate.tsx");
    expect(page).toContain("<GameAuthGate>");
    expect(page).toContain("</GameAuthGate>");
    expect(gate).toContain("<LoginGate");
    expect(gate).toContain("{gameLoginNotice}");
    expect(projectFile("components/login-gate.tsx")).toContain("signInWithGoogle");
    expect(projectFile("components/login-gate.tsx")).toContain("Tiếp tục với Google");
    expect(projectFile("components/login-gate.tsx")).toContain("signInWithEmailPassword");
    expect(projectFile("components/login-gate.tsx")).toContain("Tạo tài khoản");
    expect(projectFile("components/login-gate.tsx")).toContain("Mở trong trình duyệt");
    expect(projectFile("components/login-gate.tsx")).toContain("isEmbeddedBrowser");
  });

  it("presents login as a welcoming two-panel experience", () => {
    const gate = projectFile("components/login-gate.tsx");
    expect(gate).toContain("mascotAssets.loginHero");
    expect(gate).toContain("login-gate-visual");
    expect(gate).toContain("login-gate-card");
    expect(gate).toContain("Tiến độ được đồng bộ");
  });
});
