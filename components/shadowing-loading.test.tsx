import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ShadowingLink } from "./shadowing-link";
import ShadowingLoading from "@/app/study/shadowing/loading";
import ShadowingError from "@/app/study/shadowing/error";

const navigation = vi.hoisted(() => ({ pending: false }));
vi.mock("next/link", () => ({
  default: ({ children, ...props }: React.ComponentProps<"a">) => React.createElement("a", props, children),
  useLinkStatus: () => ({ pending: navigation.pending }),
}));
vi.mock("react-dom", async (importOriginal) => ({
  ...await importOriginal<typeof import("react-dom")>(),
  createPortal: (children: React.ReactNode) => children,
}));

beforeEach(() => {
  navigation.pending = false;
  vi.stubGlobal("document", { body: {} });
});
afterEach(() => vi.unstubAllGlobals());

describe("Shadowing loading feedback", () => {
  const renderLink = () => renderToStaticMarkup(React.createElement(ShadowingLink, {
    href: "/study/shadowing",
  }, "Shadowing"));

  it("keeps the normal link accessible without a loading overlay while idle", () => {
    expect(renderLink()).toContain('href="/study/shadowing"');
    expect(renderLink()).not.toContain('role="status"');
  });

  it("shows the mascot and a clear message as soon as the router reports a pending navigation", () => {
    navigation.pending = true;
    const html = renderLink();
    expect(html).toContain('role="status"');
    expect(html).toContain("/mascots/loading.webp");
    expect(html).toContain("Đang tải Shadowing…");
    expect(html).toContain("navigation-loading-overlay");
  });

  it("removes feedback when navigation finishes or is cancelled, without a timeout", () => {
    navigation.pending = true;
    expect(renderLink()).toContain('role="status"');
    navigation.pending = false;
    expect(renderLink()).not.toContain('role="status"');
  });

  it("keeps visible feedback in the route fallback while the server loads data", () => {
    const html = renderToStaticMarkup(React.createElement(ShadowingLoading));
    expect(html).toContain("Đang tải Shadowing…");
    expect(html).toContain("/mascots/loading.webp");
    expect(html).toContain('role="status"');
    expect(html).toContain("page-loading");
  });

  it("offers a retry and an exit when loading fails instead of showing a permanent spinner", () => {
    const html = renderToStaticMarkup(React.createElement(ShadowingError, { reset: vi.fn() }));
    expect(html).toContain('role="alert"');
    expect(html).toContain("Chưa tải được Shadowing");
    expect(html).toContain("Thử lại");
    expect(html).toContain('href="/study"');
    expect(html).not.toContain('aria-busy="true"');
  });
});
