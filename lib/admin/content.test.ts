import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const state = vi.hoisted(() => ({ docs: new Map<string, Record<string, unknown>>(), id: 0 }));
function collection(path: string) {
  return { doc: (id = `auto-${++state.id}`) => ref(`${path}/${id}`) };
}
function ref(path: string): { id: string; path: string; collection: typeof collection } {
  return { id: path.split("/").at(-1)!, path, collection: (name: string) => collection(`${path}/${name}`) };
}
vi.mock("./server", () => ({ validId: (id: string) => id, adminDb: () => ({ collection,
  runTransaction: async (callback: (t: unknown) => Promise<unknown>) => {
    const writes: (() => void)[] = [];
    const result = await callback({
      get: async (r: { path: string }) => ({ data: () => state.docs.get(r.path) }),
      set: (r: { path: string }, data: Record<string, unknown>) => writes.push(() => state.docs.set(r.path, data)),
      delete: (r: { path: string }) => writes.push(() => state.docs.delete(r.path)),
    });
    writes.forEach((write) => write()); return result;
  },
}) }));
import { saveContent } from "./content";
const input = { id: "lesson", title: "학교", kind: "vocabulary", body: "Trường học", url: "", status: "published", version: 0 };
describe("CMS publication lifecycle", () => {
  beforeEach(() => { state.docs.clear(); state.id = 0; });
  it("keeps published content unchanged while editing a new draft", async () => {
    await saveContent("admin", input);
    await saveContent("admin", { ...input, version: 1, status: "draft", body: "Bản mới" });
    expect(state.docs.get("publishedContent/lesson")?.body).toBe("Trường học");
    expect(state.docs.get("adminContent/lesson")?.body).toBe("Bản mới");
    expect(state.docs.get("adminContent/lesson")?.publishedVersion).toBe(1);
  });
  it("rejects stale edits without publishing or auditing a change", async () => {
    await saveContent("admin", input);
    const before = state.docs.size;
    await expect(saveContent("admin", { ...input, body: "Stale" })).rejects.toMatchObject({ status: 409 });
    expect(state.docs.size).toBe(before);
    expect(state.docs.get("publishedContent/lesson")?.body).toBe("Trường học");
  });
  it("unpublishes without losing history and allows republication", async () => {
    await saveContent("admin", input);
    await saveContent("admin", { ...input, version: 1, status: "hidden" });
    expect(state.docs.has("publishedContent/lesson")).toBe(false);
    expect(state.docs.get("adminContent/lesson/versions/1")?.body).toBe("Trường học");
    await saveContent("admin", { ...input, version: 2 });
    expect(state.docs.get("publishedContent/lesson")?.version).toBe(3);
    expect([...state.docs.values()].filter((v) => v.action === "content.published")).toHaveLength(2);
  });
});
