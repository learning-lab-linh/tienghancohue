import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createRememberedTermEvent,
  enqueueRememberedTermEvent,
  flushRememberedTermEvents,
  readPendingRememberedTermEvents,
  rememberedPendingKey,
} from "./remembered-term-event";
import type { MemoryStorage } from "../app/study/remembered-terms";

function memoryStorage(initial: Record<string, string> = {}): MemoryStorage {
  const data = { ...initial };
  return {
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

describe("remembered term events", () => {
  it("builds a flashcard event with term, scope and timestamp", () => {
    expect(createRememberedTermEvent("flashcards-vocabulary", " 학교 ", 1_700_000_000_000, "evt-1")).toEqual({
      id: "evt-1",
      term: "학교",
      scope: "flashcards-vocabulary",
      at: 1_700_000_000_000,
    });
  });

  it("rejects empty or oversized terms", () => {
    expect(createRememberedTermEvent("flashcards-grammar", "   ", 1, "evt-2")).toBeUndefined();
    expect(createRememberedTermEvent("flashcards-vocabulary", "가".repeat(81), 1, "evt-3")).toBeUndefined();
  });

  it("queues events locally then flushes them to Firebase in order", async () => {
    const storage = memoryStorage();
    const first = createRememberedTermEvent("flashcards-vocabulary", "학교", 10, "evt-a")!;
    const second = createRememberedTermEvent("flashcards-grammar", "-고 나서", 20, "evt-b")!;
    enqueueRememberedTermEvent(first, storage);
    enqueueRememberedTermEvent(second, storage);

    expect(readPendingRememberedTermEvents(storage).map((event) => event.id)).toEqual(["evt-a", "evt-b"]);
    expect(storage.getItem(rememberedPendingKey)).toContain("학교");

    const saved: string[] = [];
    await flushRememberedTermEvents("user-1", storage, async (_uid, event) => {
      saved.push(`${_uid}:${event.id}:${event.term}`);
    });

    expect(saved).toEqual(["user-1:evt-a:학교", "user-1:evt-b:-고 나서"]);
    expect(readPendingRememberedTermEvents(storage)).toEqual([]);
  });

  it("keeps unsent events when Firebase write fails", async () => {
    const storage = memoryStorage();
    enqueueRememberedTermEvent(createRememberedTermEvent("flashcards-vocabulary", "시간", 1, "evt-ok")!, storage);
    enqueueRememberedTermEvent(createRememberedTermEvent("flashcards-vocabulary", "친구", 2, "evt-fail")!, storage);

    await flushRememberedTermEvents("user-1", storage, async (_uid, event) => {
      if (event.id === "evt-fail") throw new Error("offline");
    });

    expect(readPendingRememberedTermEvents(storage).map((event) => event.id)).toEqual(["evt-fail"]);
  });
});

describe("remembered term Firebase wiring", () => {
  it("saves flashcard mastery to an owner-only Firestore collection", () => {
    const session = readFileSync(join(process.cwd(), "app/study/flashcards/flashcard-session.tsx"), "utf8");
    const storage = readFileSync(join(process.cwd(), "lib/remembered-term-event.ts"), "utf8");
    const rules = readFileSync(join(process.cwd(), "firestore.rules"), "utf8");

    expect(session).toContain("enqueueRememberedTermEvent");
    expect(session).toContain("flushRememberedTermEvents");
    expect(session).toContain("onAuthStateChanged");
    expect(storage).toContain('doc(firestore, "users", uid, "rememberedTerms", event.id)');
    expect(storage).toContain("rememberedTerms");
    expect(rules).toContain("match /users/{userId}/rememberedTerms/{eventId}");
    expect(rules).toContain("flashcards-vocabulary");
    expect(rules).toContain("allow update, delete: if false;");
  });
});
