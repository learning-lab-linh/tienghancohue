import { doc, setDoc } from "firebase/firestore";
import { getFirebaseFirestore } from "./firebase";
import type { MemoryStorage } from "../app/study/remembered-terms";

export const rememberedTermMaxLength = 80;
export const rememberedPendingKey = "topik:remembered:pending:v1";

export const rememberedFlashcardScopes = ["flashcards-vocabulary", "flashcards-grammar"] as const;
export type RememberedFlashcardScope = (typeof rememberedFlashcardScopes)[number];

export type RememberedTermEvent = {
  id: string;
  term: string;
  scope: RememberedFlashcardScope;
  at: number;
};

function isRememberedFlashcardScope(value: unknown): value is RememberedFlashcardScope {
  return rememberedFlashcardScopes.includes(value as RememberedFlashcardScope);
}

export function createRememberedTermEvent(
  scope: RememberedFlashcardScope,
  term: string,
  at = Date.now(),
  id = crypto.randomUUID(),
): RememberedTermEvent | undefined {
  const trimmed = term.trim();
  if (!trimmed || trimmed.length > rememberedTermMaxLength) return undefined;
  if (!id || id.length > 80) return undefined;
  if (!Number.isFinite(at) || at <= 0) return undefined;
  return { id, term: trimmed, scope, at };
}

function parseRememberedTermEvent(value: unknown): RememberedTermEvent | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  if (typeof record.id !== "string" || typeof record.term !== "string" || typeof record.at !== "number") return undefined;
  if (!isRememberedFlashcardScope(record.scope)) return undefined;
  return createRememberedTermEvent(record.scope, record.term, record.at, record.id);
}

export function readPendingRememberedTermEvents(storage: MemoryStorage): RememberedTermEvent[] {
  try {
    const parsed = JSON.parse(storage.getItem(rememberedPendingKey) ?? "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const event = parseRememberedTermEvent(item);
      return event ? [event] : [];
    });
  } catch {
    return [];
  }
}

export function enqueueRememberedTermEvent(event: RememberedTermEvent, storage: MemoryStorage) {
  const pending = readPendingRememberedTermEvents(storage);
  if (pending.some((item) => item.id === event.id)) return pending;
  const next = [...pending, event];
  storage.setItem(rememberedPendingKey, JSON.stringify(next));
  return next;
}

export async function saveRememberedTerm(uid: string, event: RememberedTermEvent) {
  const firestore = getFirebaseFirestore();
  if (!firestore) throw new Error("Firebase chưa cấu hình");
  await setDoc(doc(firestore, "users", uid, "rememberedTerms", event.id), event);
}

export async function flushRememberedTermEvents(
  uid: string,
  storage: MemoryStorage,
  save: (uid: string, event: RememberedTermEvent) => Promise<void> = saveRememberedTerm,
) {
  const remaining: RememberedTermEvent[] = [];
  for (const event of readPendingRememberedTermEvents(storage)) {
    try {
      await save(uid, event);
    } catch {
      remaining.push(event);
    }
  }
  storage.setItem(rememberedPendingKey, JSON.stringify(remaining));
  return remaining;
}
