import { afterEach, describe, expect, it, vi } from "vitest";
import { isAwsSdkNodeVersionWarning, ignoreAwsSdkNodeVersionWarning } from "./aws-node-warning";

describe("isAwsSdkNodeVersionWarning", () => {
  it("matches the AWS SDK Node 20 overlay warning", () => {
    const message =
      "The AWS SDK for JavaScript (v3) versions published after the first week of January 2027 will require node >=22. You are running node v20.20.2.";
    expect(isAwsSdkNodeVersionWarning(message, "NodeVersionSupportWarning")).toBe(true);
    expect(isAwsSdkNodeVersionWarning(Object.assign(new Error(message), { name: "NodeVersionSupportWarning" }))).toBe(true);
    expect(isAwsSdkNodeVersionWarning(new Error("Quota exceeded."))).toBe(false);
  });
});

describe("ignoreAwsSdkNodeVersionWarning", () => {
  it("swallows only the AWS SDK Node version warning", () => {
    const original = process.emitWarning;
    const seen: unknown[] = [];
    process.emitWarning = ((warning: unknown, ...args: unknown[]) => {
      seen.push(warning);
      return original.call(process, warning as string, ...(args as []));
    }) as typeof process.emitWarning;
    try {
      ignoreAwsSdkNodeVersionWarning();
      process.emitWarning("keep this");
      process.emitWarning("The AWS SDK for JavaScript (v3) will require node >=22.", "NodeVersionSupportWarning");
      expect(seen).toEqual(["keep this"]);
    } finally {
      process.emitWarning = original;
    }
  });
});
