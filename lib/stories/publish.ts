import 'server-only';
import { createHash } from 'node:crypto';
import { adminDb } from '@/lib/admin/server';
import { validateStory } from './validation';

export async function publishStory(input: unknown, apply: boolean) {
  const story = validateStory(input);
  const checksum = createHash('sha256').update(JSON.stringify(story)).digest('hex');
  const { id, title, subtitle, description, source } = story;
  const summary = { id, title, subtitle, description, source, chapterCount: story.chapters.length, paragraphCount: story.chapters.reduce((n, c) => n + c.paragraphs.length, 0) };
  if (!apply) return { ...summary, apply, checksum };
  const db = adminDb();
  const ref = db.collection('readingStories').doc(id);
  const content = ref.collection('content').doc('main');
  await db.runTransaction(async tx => {
    const existing = await tx.get(ref);
    if (existing.exists) {
      if (existing.data()?.checksum === checksum) return;
      throw new Error('Truyện đã tồn tại với nội dung khác. Không ghi đè; dùng mã truyện mới hoặc quy trình biên tập riêng.');
    }
    tx.create(ref, { ...summary, published: true, checksum, updatedAt: Date.now() });
    tx.create(content, story);
  });
  const verified = validateStory((await content.get()).data());
  // Firestore does not preserve object key order; compare canonical structures.
  if (canonical(verified) !== canonical(story)) throw new Error('Dữ liệu đọc lại không khớp bản nhập.');
  return { ...summary, apply, verified: true };
}
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`;
  return JSON.stringify(value);
}
