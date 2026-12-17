import Link from 'next/link';
import { ArrowRight, BookOpen, Languages, Bookmark } from 'lucide-react';
import { CatalogHeader, CatalogFooter } from '@/app/catalog-shell';
import { getStories } from '@/lib/stories/repository';
import './stories.css';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Đọc truyện Hàn–Việt', description: 'Luyện đọc tiếng Hàn qua truyện song ngữ, lưu từ vựng và tiếp tục từ đoạn đang đọc.', alternates: { canonical: '/study/stories' } };
export default async function StoriesPage() {
  const stories = await getStories();
  return <main className="catalog-page"><CatalogHeader active="study" title="Đọc truyện Hàn–Việt" subtitle="Một câu chuyện hay. Một cách học tự nhiên." compact />
    <section className="stories-library story-theme">
      <div className="story-library-heading"><p className="story-eyebrow">이야기로 배우는 한국어 · GÓC ĐỌC TRUYỆN</p><h2>Đọc vì tò mò.<br /><em>Nhớ nhờ câu chuyện.</em></h2><p>Đọc từng chặng nhỏ, mở bản dịch khi cần và giữ lại những từ bạn muốn nhớ.</p></div>
      <div className="story-benefits"><span><BookOpen size={18} /> Chặng đọc ngắn</span><span><Languages size={18} /> Song ngữ Hàn–Việt</span><span><Bookmark size={18} /> Lưu vị trí & từ mới</span></div>
      {stories.length ? stories.map(story => <article className="story-book" key={story.id}>
        <Link className="story-cover" href={`/study/stories/${story.id}`} aria-label={`Đọc ${story.title}`}><span>괴담<br />이야기</span><strong>{story.title}</strong><small>HÀN — VIỆT</small></Link>
        <div><p className="story-eyebrow">TRUYỆN TÂM LINH · SONG NGỮ</p><h3>{story.title}</h3><p className="story-subtitle">{story.subtitle}</p><p>{story.description}</p><p className="story-meta">{story.chapterCount} chặng đọc · {story.paragraphCount} đoạn song ngữ</p><Link className="story-primary" href={`/study/stories/${story.id}`}>Mở truyện <ArrowRight size={18} /></Link></div>
      </article>) : <p>Thư viện đang được chuẩn bị. Truyện mới sẽ xuất hiện tại đây.</p>}
    </section><CatalogFooter /></main>;
}
