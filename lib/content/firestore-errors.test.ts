import { afterEach, describe, expect, it } from "vitest";
import {
  firestoreQuotaBackoffActive,
  isFirestoreQuotaError,
  rememberFirestoreQuota,
  resetFirestoreQuotaBackoff,
} from "./firestore-errors";

afterEach(() => resetFirestoreQuotaBackoff());

describe("isFirestoreQuotaError", () => {
  it("detects the Admin SDK quota shape from the homepage crash", () => {
    expect(isFirestoreQuotaError(Object.assign(new Error("Quota exceeded."), { code: 8, details: [] }))).toBe(true);
    expect(isFirestoreQuotaError({ code: "resource-exhausted", message: "RESOURCE_EXHAUSTED" })).toBe(true);
    expect(isFirestoreQuotaError(new Error("Exam not found"))).toBe(false);
    expect(isFirestoreQuotaError(null)).toBe(false);
  });

  it("remembers quota exhaustion so later requests skip Firestore", () => {
    expect(firestoreQuotaBackoffActive()).toBe(false);
    rememberFirestoreQuota(60_000);
    expect(firestoreQuotaBackoffActive()).toBe(true);
  });
});
