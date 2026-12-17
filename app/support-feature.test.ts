import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("support and error reporting", () => {
  it("mounts an accessible contact dialog in the application shell", () => {
    const layout = projectFile("app/layout.tsx");
    const support = projectFile("components/support-center.tsx");

    expect(layout).toContain("<SupportCenter />");
    expect(support).toContain('aria-haspopup="dialog"');
    expect(support).toContain('aria-labelledby="contact-dialog-title"');
    expect(support).toContain("0774 209 999");
    expect(support).toContain('href="tel:0774209999"');
    expect(projectFile("app/globals.css")).toMatch(/\.support-center-dialog[\s\S]{0,280}margin:\s*auto/);
  });

  it("writes authenticated reports to a protected Firestore collection", () => {
    const storage = projectFile("lib/support-reports.ts");
    const rules = projectFile("firestore.rules");

    expect(storage).toContain('collection(firestore, "supportMessages")');
    expect(storage).toContain("serverTimestamp()");
    expect(storage).toContain("slice(0, 120)");
    expect(storage).toContain("slice(0, 320)");
    expect(rules).toContain("match /supportMessages/{messageId}");
    expect(rules).toContain("data.uid == request.auth.uid");
    expect(rules).toContain("data.createdAt is timestamp");
    expect(rules).toContain("allow read: if isAdmin()");
    expect(rules).toContain("allow delete: if false;");
  });
});
