export const rememberedStorageKey = "topik:remembered:v1";

export const rememberedScopes = [
  "games-quiz",
  "games-antonym",
  "games-synonym",
  "games-hanja",
  "games-grammar-meaning",
  "games-grammar-reverse",
  "games-grammar-example",
  "games-grammar-tip",
  "flashcards-vocabulary",
  "flashcards-grammar",
] as const;

export type RememberedScope = (typeof rememberedScopes)[number];
export type RememberedStore = Record<RememberedScope, string[]>;
export type MemoryStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export function emptyRememberedStore(): RememberedStore {
  return {
    "games-quiz": [],
    "games-antonym": [],
    "games-synonym": [],
    "games-hanja": [],
    "games-grammar-meaning": [],
    "games-grammar-reverse": [],
    "games-grammar-example": [],
    "games-grammar-tip": [],
    "flashcards-vocabulary": [],
    "flashcards-grammar": [],
  };
}

function uniqueTerms(values: unknown) {
  if (!Array.isArray(values)) return [];
  const terms: string[] = [];
  for (const value of values) {
    if (typeof value !== "string" || !value || terms.includes(value)) continue;
    terms.push(value);
  }
  return terms;
}

export function parseRememberedStore(raw: string | null): RememberedStore {
  const store = emptyRememberedStore();
  if (!raw) return store;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    for (const scope of rememberedScopes) store[scope] = uniqueTerms(parsed[scope]);
    return store;
  } catch {
    return store;
  }
}

export function rememberTermInStore(store: RememberedStore, scope: RememberedScope, term: string): RememberedStore {
  const next = uniqueTerms([...store[scope], term]);
  return { ...store, [scope]: next };
}

export function clearRememberedInStore(store: RememberedStore, scope: RememberedScope): RememberedStore {
  return { ...store, [scope]: [] };
}

export function readRememberedScope(scope: RememberedScope, storage: MemoryStorage) {
  return parseRememberedStore(storage.getItem(rememberedStorageKey))[scope];
}

export function writeRememberedTerm(scope: RememberedScope, term: string, storage: MemoryStorage) {
  const store = rememberTermInStore(parseRememberedStore(storage.getItem(rememberedStorageKey)), scope, term);
  storage.setItem(rememberedStorageKey, JSON.stringify(store));
  return store[scope];
}

export function clearRememberedScope(scope: RememberedScope, storage: MemoryStorage | RememberedStore): RememberedStore {
  if ("getItem" in storage) {
    const store = clearRememberedInStore(parseRememberedStore(storage.getItem(rememberedStorageKey)), scope);
    storage.setItem(rememberedStorageKey, JSON.stringify(store));
    return store;
  }
  return clearRememberedInStore(storage, scope);
}

export function remainingItems<T>(items: readonly T[], remembered: readonly string[], key: (item: T) => string) {
  const blocked = new Set(remembered);
  return items.filter((item) => !blocked.has(key(item)));
}

export function rememberedFlashcardCountLabel(count: number) {
  return `Đã nhớ ${Math.max(0, count)} từ`;
}
