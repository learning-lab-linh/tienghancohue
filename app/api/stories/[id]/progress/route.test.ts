import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
const state = vi.hoisted(() => ({ requireUser: vi.fn(), getStory: vi.fn(), get: vi.fn(), set: vi.fn(), collection: vi.fn(), doc: vi.fn(), transaction: vi.fn() }));
vi.mock('@/lib/require-user', () => ({ requireUser: state.requireUser }));
vi.mock('@/lib/stories/repository', () => ({ getStory: state.getStory }));
vi.mock('@/lib/admin/server', async () => {
  const { AdminError } = await import('@/lib/admin/model');
  return { adminDb: () => ({ collection: state.collection, runTransaction: state.transaction }), body: (r: Request) => r.json(), json: (data: unknown) => Response.json(data), failure: (e: unknown) => Response.json({ error: 'failed' }, { status: e instanceof AdminError ? e.status : 503 }) };
});
import { GET, POST } from './route';
import { AdminError } from '@/lib/admin/model';
import { emptyProgress } from '@/lib/stories/model';
const story = { chapters: [{ id: 'c01', paragraphs: [{ id: 'p01' }] }, { id: 'c02', paragraphs: [{ id: 'p02' }] }], words: [{ id: 'word' }], questions: [{ options: ['a', 'b'] }] };
const context = { params: Promise.resolve({ id: 'sample-story' }) };
function request(action: unknown) { return new Request('http://localhost/api/stories/sample-story/progress', { method: 'POST', body: JSON.stringify(action), headers: { 'Content-Type': 'application/json' } }); }
beforeEach(() => {
  vi.resetAllMocks();
  state.requireUser.mockResolvedValue({ uid: 'verified-owner' });
  state.getStory.mockResolvedValue(story);
  const ref = { collection: state.collection, doc: state.doc, get: state.get };
  state.collection.mockReturnValue(ref); state.doc.mockReturnValue(ref);
  state.get.mockResolvedValue({ exists: false, data: () => undefined });
  state.transaction.mockImplementation(fn => fn({ get: state.get, set: state.set }));
});
describe('story progress API', () => {
  it('rejects unauthenticated reads and writes before database access', async () => {
    state.requireUser.mockRejectedValue(new AdminError(401, 'login'));
    expect((await GET(new Request('http://localhost'), context)).status).toBe(401);
    expect((await POST(request({ type: 'complete', chapterId: 'c01' }), context)).status).toBe(401);
    expect(state.collection).not.toHaveBeenCalled();
  });
  it('uses only the verified UID and merges existing saved words in a transaction', async () => {
    state.get.mockResolvedValue({ exists: true, data: () => ({ progress: { ...emptyProgress(), savedWordIds: ['word'] } }) });
    const response = await POST(request({ type: 'complete', chapterId: 'c01', uid: 'other-user' }), context);
    expect(response.status).toBe(200);
    expect(state.doc).toHaveBeenCalledWith('verified-owner');
    expect(state.doc).not.toHaveBeenCalledWith('other-user');
    expect((await response.json()).progress).toMatchObject({ savedWordIds: ['word'], completedChapters: ['c01'] });
  });
  it('rejects cross-chapter positions and unknown vocabulary without writes', async () => {
    expect((await POST(request({ type: 'position', chapterId: 'c01', paragraphId: 'p02' }), context)).status).toBe(400);
    expect((await POST(request({ type: 'word', wordId: 'forged', saved: true }), context)).status).toBe(400);
    expect(state.set).not.toHaveBeenCalled();
  });
  it('returns empty state for new readers', async () => {
    expect(await (await GET(new Request('http://localhost'), context)).json()).toEqual({ progress: emptyProgress() });
  });
});
