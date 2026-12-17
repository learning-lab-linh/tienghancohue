import 'server-only';
import { unstable_cache } from 'next/cache';
import { adminDb } from '@/lib/admin/server';
import type { Story, StorySummary } from './model';

function validStoryId(id: string) { return /^[a-z0-9-]{1,80}$/.test(id); }
// The JSON is an import backup/offline development adapter, never a production fallback.
async function localStory(id: string): Promise<Story | null> {
  if (!validStoryId(id)) return null;
  const { readFile } = await import('node:fs/promises');
  try { return JSON.parse(await readFile(`${process.cwd()}/data/imports/stories/${id}.json`, 'utf8')) as Story; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}
export const getStory = unstable_cache(async (id: string): Promise<Story | null> => {
  if (!validStoryId(id)) return null;
  if (process.env.CONTENT_SOURCE === 'local' && process.env.NODE_ENV !== 'production') return localStory(id);
  const ref = adminDb().collection('readingStories').doc(id);
  const meta = await ref.get();
  if (!meta.exists || meta.data()?.published !== true) return null;
  const content = await ref.collection('content').doc('main').get();
  if (!content.exists) throw new Error('Missing story content');
  return content.data() as Story;
}, ['reading-story-v1'], { revalidate: 300, tags: ['reading-stories'] });
export const getStories = unstable_cache(async (): Promise<StorySummary[]> => {
  if (process.env.CONTENT_SOURCE === 'local' && process.env.NODE_ENV !== 'production') {
    const story = await localStory('truyen-ma-355');
    if (!story) return [];
    const { id, title, subtitle, description, source } = story;
    return [{ id, title, subtitle, description, source, chapterCount: story.chapters.length, paragraphCount: story.chapters.reduce((n, c) => n + c.paragraphs.length, 0) }];
  }
  const result = await adminDb().collection('readingStories').where('published', '==', true).limit(100).get();
  return result.docs.map(doc => { const d = doc.data(); return { id: doc.id, title: d.title, subtitle: d.subtitle, description: d.description, source: d.source, chapterCount: d.chapterCount, paragraphCount: d.paragraphCount } as StorySummary; });
}, ['reading-stories-v1'], { revalidate: 300, tags: ['reading-stories'] });
