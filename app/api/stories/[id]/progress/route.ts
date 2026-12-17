import { requireUser } from '@/lib/require-user';
import { adminDb, body, failure, json } from '@/lib/admin/server';
import { AdminError } from '@/lib/admin/model';
import { getStory } from '@/lib/stories/repository';
import { applyReadingAction, emptyProgress, readingBounds, type ReadingProgress } from '@/lib/stories/model';

type Context = { params: Promise<{ id: string }> };
export async function GET(request: Request, context: Context) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    if (!/^[a-z0-9-]{1,80}$/.test(id)) throw new AdminError(400, 'Mã truyện không hợp lệ.');
    const doc = await adminDb().collection('users').doc(user.uid).collection('storyProgress').doc(id).get();
    return json({ progress: doc.exists ? doc.data()?.progress : emptyProgress() });
  } catch (error) { return failure(error); }
}
export async function POST(request: Request, context: Context) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    const story = await getStory(id);
    if (!story) throw new AdminError(404, 'Không tìm thấy truyện.');
    const action = await body(request);
    if (action.type === 'position' && !story.chapters.find(c => c.id === action.chapterId)?.paragraphs.some(p => p.id === action.paragraphId)) throw new AdminError(400, 'Đoạn không thuộc chặng đọc.');
    const ref = adminDb().collection('users').doc(user.uid).collection('storyProgress').doc(id);
    const progress = await adminDb().runTransaction(async tx => {
      const snapshot = await tx.get(ref);
      let next: ReadingProgress;
      try { next = applyReadingAction(snapshot.data()?.progress ?? emptyProgress(), action, readingBounds(story)); }
      catch { throw new AdminError(400, 'Thao tác đọc không hợp lệ.'); }
      tx.set(ref, { progress: next, updatedAt: Date.now() });
      return next;
    });
    return json({ progress });
  } catch (error) { return failure(error); }
}
