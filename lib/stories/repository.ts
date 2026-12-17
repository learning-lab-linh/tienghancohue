import 'server-only';
import { unstable_cache } from 'next/cache';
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
  return localStory(id);
}, ['reading-story-v1'], { revalidate: 300, tags: ['reading-stories'] });
export const getStories = unstable_cache(async (): Promise<StorySummary[]> => {
  const story = await localStory('truyen-ma-355');
  if (!story) return [];
  const { id, title, subtitle, description, source } = story;
  return [{ id, title, subtitle, description, source, chapterCount: story.chapters.length, paragraphCount: story.chapters.reduce((n, c) => n + c.paragraphs.length, 0) }];
}, ['reading-stories-v1'], { revalidate: 300, tags: ['reading-stories'] });
