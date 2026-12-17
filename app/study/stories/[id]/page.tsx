import { notFound } from 'next/navigation';
import { getVocabularyDictionary } from '@/lib/content/dictionaries';
import { glossesForStory } from '@/lib/stories/gloss';
import { getStory } from '@/lib/stories/repository';
import { StoryReader } from '../story-reader';
import '../stories.css';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const story = await getStory((await params).id);
  return { title: story ? `${story.title} · Đọc truyện` : 'Không tìm thấy truyện' };
}
export default async function StoryPage({ params }: Props) {
  const story = await getStory((await params).id);
  if (!story) notFound();
  const dictionary = await getVocabularyDictionary().catch(() => ({}));
  return <StoryReader story={story} glosses={glossesForStory(story, dictionary)} />;
}
