import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("navigation loading lifecycle", () => {
  it("lets the router own loading instead of locking the page on every anchor click", () => {
    const layout = readFileSync("app/layout.tsx", "utf8");
    expect(layout).not.toContain("<NavigationLoading");
    const loading = readFileSync("app/loading.tsx", "utf8");
    expect(loading).toContain("MascotLoading");
  });
});
