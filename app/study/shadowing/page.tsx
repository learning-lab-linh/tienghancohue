/* eslint-disable @next/next/no-img-element */
import { ShadowingLink as Link } from "@/components/shadowing-link";
import { ArrowLeft, Clock3, MessageCircle, Play, ArrowRight, Clapperboard, Headphones, Mic, Repeat2 } from "lucide-react";
import type { Metadata } from "next";
import { CatalogFooter, CatalogHeader } from "../../catalog-shell";
import { mascotAssets } from "../../mascot-assets";
import { ShadowingAuthGate } from "./shadowing-auth";
import { ShadowingSession } from "./shadowing-player";
import { categories, createLessonCatalog, type FilmEntry, type FilmEpisode, type Lesson, type LessonCategory } from "./lesson-catalog";
import { getShadowingLessons, getShadowingPlaylist } from "@/lib/content/shadowing";
type Catalog = ReturnType<typeof createLessonCatalog>;
import { timestamp } from "./timing";
import { shadowingPageSeo } from "@/lib/seo";
import home from "./shadowing-home.module.css";
import list from "./shadowing-list.module.css";
import cinema from "./shadowing-films.module.css";

const shadowingHero = mascotAssets.speakingHero;

type ShadowingSearch = { lesson?: string; cat?: string; film?: string; ep?: string };

export async function generateMetadata({ searchParams }: {
  searchParams: Promise<ShadowingSearch>;
}): Promise<Metadata> {
  const params = await searchParams;
  let seo = shadowingPageSeo({
    category: params.cat === "short" || params.cat === "film" ? params.cat : undefined,
  });
  try {
    const catalog = createLessonCatalog(await getShadowingLessons());
    const lesson = catalog.findLesson(params.lesson);
    const film = catalog.findFilm(params.film);
    seo = shadowingPageSeo({
      lesson: lesson ? { id: lesson.id, title: lesson.title, filmTitle: lesson.filmTitle } : undefined,
      film: film ? { id: film.id, title: film.title } : undefined,
      category: params.cat === "short" || params.cat === "film" ? params.cat : undefined,
    });
  } catch {
    // Keep the category/home snippet if Firestore is over quota.
  }
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.path },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: seo.path,
      type: "website",
    },
  };
}

export default async function ShadowingPage({ searchParams }: {
  searchParams: Promise<{ lesson?: string; cat?: string; film?: string; ep?: string }>;
}) {
  const catalog = createLessonCatalog(await getShadowingLessons());
  const { findLesson, findFilm, findFilmEpisode } = catalog;
  const params = await searchParams;
  const lesson = findLesson(params.lesson);
  if (lesson) return <ShadowingWatch catalog={catalog} lesson={lesson} />;

  const film = findFilm(params.film);
  if (film) {
    if (film.kind === "series") {
      const episode = findFilmEpisode(film.id, params.ep);
      if (episode?.lessons.length === 1) return <ShadowingWatch catalog={catalog} lesson={episode.lessons[0]} />;
      if (episode) return <EpisodeClips film={film} episode={episode} />;
      return <SeriesEpisodes film={film} />;
    }
    return <MovieClips film={film} />;
  }

  if (params.cat === "short" || params.cat === "film") {
    return <CategoryBrowse catalog={catalog} category={params.cat} />;
  }

  return <CategoryHome catalog={catalog} />;
}

function CategoryHome({ catalog }: { catalog: Catalog }) {
  const { listFilms, lessonsByCategory } = catalog;
  return <main id="main-content" className={`catalog-page ${home.page}`}>
    <CatalogHeader active="study" compact title="Shadowing" subtitle="Nghe một chút. Nói tự nhiên hơn mỗi ngày."
      heroAsset={shadowingHero} />
    <div className={home.content}>
      <section className={home.intro} aria-labelledby="shadowing-home-title">
        <div><span className={home.eyebrow}><Headphones size={14} /> GÓC LUYỆN NGHE & NÓI</span>
          <h2 id="shadowing-home-title">Nghe thật kỹ.<br />Nói thật <em>tự nhiên.</em></h2>
          <p>Bắt nhịp tiếng Hàn qua những câu chuyện gần gũi.<br className={home.desktopBreak} /> Chọn nội dung bạn thích, nghe và thử nói theo nhé.</p>
        </div>
        <div className={home.invitation}><span lang="ko">같이 말해 볼까요?</span><p>Cùng mình luyện nói nhé!</p><div className={home.soundwave} aria-hidden>{[12, 22, 34, 18, 42, 28, 16, 32, 22, 12].map((height, i) => <i key={i} style={{ height }} />)}</div></div>
      </section>
      <section aria-labelledby="choose-shadowing">
        <div className={home.sectionHeading}><h3 id="choose-shadowing">Hôm nay bạn muốn luyện gì?</h3><span>Chọn cách học của bạn</span></div>
        <ul className={home.choices}>
          {categories.map((category) => {
            const film = category.id === "film";
            const count = film ? listFilms().length : lessonsByCategory("short").length;
            return <li key={category.id}><Link href={category.href} className={`${home.choice} ${film ? home.film : home.short}`}>
              <div className={home.cardTop}><span className={home.icon}>{film ? <Clapperboard size={27} /> : <Headphones size={27} />}</span><span className={home.badge}>{count} {film ? "phim" : "bài luyện"}</span></div>
              <span className={home.cardEyebrow}>{film ? "ĐẮM MÌNH TRONG HỘI THOẠI" : "MỘT KHOẢNG NGHỈ THẬT CÓ ÍCH"}</span>
              <h4>{category.title}</h4>
              <p>{film ? "Học cách nói tự nhiên qua từng đoạn thoại trong phim. Nghe cảm xúc, bắt nhịp nhân vật." : "Radio và những clip ngắn, vừa đủ cho một lần luyện. Bắt đầu nhẹ nhàng, tiến bộ từng câu."}</p>
              <span className={home.cardBottom}>{film ? "Khám phá phim" : "Chọn bài luyện"}<ArrowRight size={19} /></span>
            </Link></li>;
          })}
        </ul>
      </section>
      <section className={home.guide} aria-labelledby="shadowing-how"><div className={home.guideTitle}><span className={home.eyebrow}>BẮT ĐẦU THẬT ĐƠN GIẢN</span><h3 id="shadowing-how">Ba bước, một câu nói tự tin hơn.</h3></div>
        <ol>{[{ icon: <Headphones size={18} />, title: "Nghe mẫu", text: "Lắng nghe phát âm và nhịp điệu." }, { icon: <Mic size={18} />, title: "Nói theo", text: "Nhắc lại từng câu bằng giọng của bạn." }, { icon: <Repeat2 size={18} />, title: "Lặp lại", text: "Luyện thêm đến khi thấy tự nhiên." }].map((step, i) => <li key={step.title}><span className={home.stepIcon}>{step.icon}</span><div><h4><span>0{i + 1}</span> {step.title}</h4><p>{step.text}</p></div></li>)}</ol>
      </section>
    </div>
    <CatalogFooter title="Shadowing" description="Nghe từng câu thoại, xem bản dịch và luyện nói theo nhịp điệu." />
  </main>;
}

function CategoryBrowse({ category, catalog }: { category: LessonCategory; catalog: Catalog }) {
  const { listFilms, lessonsByCategory } = catalog;
  if (category === "film") {
    const films = listFilms();
    return <main id="main-content" className={`catalog-page ${cinema.page}`}>
      <CatalogHeader active="study" compact title="Shadowing" subtitle="Chọn một phim để xem các đoạn luyện." heroAsset={shadowingHero} />
      <div className={cinema.content}>
        <Link className={cinema.back} href="/study/shadowing"><ArrowLeft size={15} /> Về góc Shadowing</Link>
        <section aria-labelledby="film-library-title">
          <div className={cinema.intro}><div><span className={cinema.eyebrow}><Clapperboard size={15} /> TIẾNG HÀN QUA ĐIỆN ẢNH</span>
            <h2 id="film-library-title">Một bộ phim.<br /><em>Nhiều cách để nói tự nhiên.</em></h2>
            <p>Lắng nghe cảm xúc trong từng lời thoại.<br />Chọn một phim và luyện nói cùng nhân vật, từng đoạn một.</p>
          </div><div className={cinema.ticket}><Clapperboard size={26} strokeWidth={1.4} /><span>GÓC ĐIỆN ẢNH</span><strong>Nghe. Cảm nhận. Nói theo.</strong><span className={cinema.ticketLine} /></div></div>
          <div className={cinema.sectionHeading}><h3>Thư viện phim <span>{films.length} phim</span></h3><p>Chọn câu chuyện bạn muốn khám phá</p></div>
          <ul className={cinema.films}>{films.map((entry, index) => <li key={entry.id}>
            <Link className={cinema.filmCard} href={`/study/shadowing?film=${entry.id}`}>
              <div className={cinema.poster}><img src={entry.poster} alt="" width={640} height={360} loading={index === 0 ? "eager" : "lazy"} /><span className={cinema.posterLabel}><Clapperboard size={13} /> {entry.kind === "series" ? "PHIM BỘ · SHADOWING" : "PHIM · SHADOWING"}</span><span className={cinema.frameNumber}>#{String(index + 1).padStart(2, "0")}</span></div>
              <div className={cinema.details}><span className={cinema.eyebrow}>NGHE HỘI THOẠI · LUYỆN NGỮ ĐIỆU</span><h4>{entry.title}</h4><p>{entry.kind === "series" ? "Phim bộ nhiều tập. Chọn một tập rồi luyện từng đoạn thoại." : "Khám phá từng đoạn thoại, xem bản dịch và luyện lại những câu bạn yêu thích."}</p>
                <div className={cinema.stats}>{entry.kind === "series" ? <span><Clapperboard size={17} /><strong>{entry.episodes.length}</strong> tập</span> : null}<span><MessageCircle size={17} /><strong>{entry.clipCount}</strong> đoạn luyện</span><span><Clock3 size={17} /><strong>{timestamp(entry.duration)}</strong> tổng thời lượng</span></div>
                <span className={cinema.openFilm}>{entry.kind === "series" ? "Chọn tập" : "Chọn đoạn luyện"} <ArrowRight size={18} /></span>
              </div>
            </Link>
          </li>)}</ul>
          {films.length === 0 && <p className={cinema.empty}>Thư viện phim đang được cập nhật. Bạn có thể <Link href="/study/shadowing?cat=short">luyện với Đoạn ngắn</Link> trước nhé.</p>}
        </section>
        <section className={cinema.guide} aria-labelledby="film-guide"><div><span className={cinema.eyebrow}>MỘT CÁCH HỌC GẦN GŨI HƠN</span><h3 id="film-guide">Đừng chỉ xem. Hãy thử nói cùng.</h3></div><ol>
          <li><span>01</span><div><h4>Chọn một đoạn</h4><p>Bắt đầu từ cuộc hội thoại bạn thấy thú vị.</p></div></li>
          <li><span>02</span><div><h4>Nghe cả cảm xúc</h4><p>Để ý cách nhấn giọng và những khoảng nghỉ.</p></div></li>
          <li><span>03</span><div><h4>Nói theo nhân vật</h4><p>Lặp lại từng câu cho đến khi thấy tự nhiên.</p></div></li>
        </ol></section>
      </div>
      <CatalogFooter title="Shadowing" description="Nghe từng câu thoại, xem bản dịch và luyện nói theo nhịp điệu." />
    </main>;
  }

  const shortLessons = lessonsByCategory("short");
  return <main id="main-content" className={`catalog-page ${home.page}`}>
    <CatalogHeader active="study" compact title="Shadowing" subtitle="Nghe một chút. Nói tự nhiên hơn mỗi ngày."
      heroAsset={shadowingHero} />
    <div className={list.content}>
      <Link className={list.back} href="/study/shadowing"><ArrowLeft size={15} /> Về góc Shadowing</Link>
      <section aria-labelledby="short-lessons-title">
        <div className={list.intro}><div><span className={home.eyebrow}><Headphones size={14} /> NGHE NGẮN · LUYỆN MỖI NGÀY</span>
          <h2 id="short-lessons-title">Một chút tiếng Hàn,<br /><em>một ngày nhiều cảm hứng.</em></h2>
          <p>Chọn một đoạn bạn thích. Đeo tai nghe và cùng nói theo nhé.</p></div>
          <div className={list.note}><Headphones size={20} /><p>Không cần vội.<br /><strong>Cứ bắt đầu từ một câu.</strong></p></div>
        </div>
        <div className={list.heading}><h3>Đoạn ngắn <span>{shortLessons.length} bài luyện</span></h3><span>Radio & những câu chuyện đời thường</span></div>
        <ul className={list.grid}>{shortLessons.map((lesson, index) => <li key={lesson.id}>
          <Link className={list.card} href={`/study/shadowing?lesson=${lesson.id}`}>
            <div className={list.art}><img src={lesson.poster} alt="" width={640} height={360} loading={index > 1 ? "lazy" : "eager"} />
              <span className={list.duration}><Clock3 size={12} />{timestamp(lesson.duration)}</span>
            </div>
            <div className={list.body}><span className={list.type}>NGHE & NÓI THEO</span><h4>{lesson.title}</h4>
              <div className={list.meta}><span><MessageCircle size={14} />{(lesson.sentenceCount ?? lesson.sentences.length)} câu luyện</span><span><Headphones size={14} />Có bản dịch Việt</span></div>
              <span className={list.cta}>Bắt đầu luyện <ArrowRight size={17} /></span>
            </div>
          </Link>
        </li>)}</ul>
      </section>
      <p className={list.tip}><Repeat2 size={18} /><span><strong>Mẹo nhỏ:</strong> Nghe hết một lượt để cảm nhận nhịp điệu, rồi chọn từng câu để luyện lại.</span></p>
    </div>
    <CatalogFooter title="Shadowing" description="Nghe từng câu thoại, xem bản dịch và luyện nói theo nhịp điệu." />
  </main>;
}

function ChapterList({ lessons }: { lessons: Lesson[] }) {
  return <ol className={cinema.chapters}>
    {lessons.map((lesson, index) => (
      <li key={lesson.id}>
        <Link className={cinema.chapter} href={`/study/shadowing?lesson=${lesson.id}`}>
          <span className={cinema.chapterIndex}>{String(index + 1).padStart(2, "0")}</span>
          <span className={cinema.chapterStill}>
            <img src={lesson.poster} alt="" width={320} height={180} loading={index < 2 ? "eager" : "lazy"} />
          </span>
          <span className={cinema.chapterBody}>
            <strong>{lesson.title}</strong>
            <small>{timestamp(lesson.duration)} · {(lesson.sentenceCount ?? lesson.sentences.length)} câu thoại</small>
          </span>
          <span className={cinema.chapterPlay} aria-hidden><Play size={16} fill="currentColor" /></span>
        </Link>
      </li>
    ))}
  </ol>;
}

function SeriesEpisodes({ film }: { film: FilmEntry }) {
  const first = film.episodes[0];
  return <main className={`catalog-page ${cinema.page}`}>
    <CatalogHeader active="study" compact title="Shadowing" subtitle="Chọn một tập để luyện nghe và nói." heroAsset={shadowingHero} />
    <div className={cinema.content}>
      <Link className={cinema.back} href="/study/shadowing?cat=film"><ArrowLeft size={15} aria-hidden /> Về thư viện phim</Link>
      <section aria-labelledby="series-episodes-title">
        <div className={cinema.reelHero}>
          <div className={cinema.reelStill}>
            <img src={film.poster} alt="" width={640} height={360} fetchPriority="high" />
          </div>
          <div className={cinema.reelCopy}>
            <span className={cinema.eyebrow}><Clapperboard size={15} aria-hidden /> PHIM BỘ · CHỌN TẬP</span>
            <h2 id="series-episodes-title">{film.title}</h2>
            <p>Chọn một tập để xem phim và luyện từng câu thoại.</p>
            <div className={cinema.stats}>
              <span><Clapperboard size={17} aria-hidden /><strong>{film.episodes.length}</strong> tập</span>
              <span><MessageCircle size={17} aria-hidden /><strong>{film.lessons.reduce((total, lesson) => total + (lesson.sentenceCount ?? lesson.sentences.length), 0)}</strong> câu thoại</span>
              <span><Clock3 size={17} aria-hidden /><strong>{timestamp(film.duration)}</strong> tổng thời lượng</span>
            </div>
            {first ? <Link className={cinema.openFilm} href={`/study/shadowing?film=${film.id}&ep=${first.number}`}>Xem từ tập 1 <ArrowRight size={18} aria-hidden /></Link> : null}
          </div>
        </div>
        <div className={cinema.sectionHeading}>
          <h3>Các tập <span>{film.episodes.length} tập</span></h3>
          <p>Chạm một tập để bắt đầu luyện</p>
        </div>
        <ol className={cinema.episodes}>
          {film.episodes.map((episode) => {
            const still = episode.lessons[0]?.poster ?? film.poster;
            return <li key={episode.number}>
              <Link className={cinema.episodeLink} href={`/study/shadowing?film=${film.id}&ep=${episode.number}`}>
                <span className={cinema.chapterIndex}>{String(episode.number).padStart(2, "0")}</span>
                <span className={cinema.chapterStill}>
                  <img src={still} alt="" width={320} height={180} loading={episode.number > 2 ? "lazy" : "eager"} />
                </span>
                <span className={cinema.chapterBody}>
                  <strong>{episode.title}</strong>
                  <small>{timestamp(episode.duration)} · {episode.lessons.length === 1 ? "Trọn tập" : `${episode.lessons.length} đoạn luyện`}</small>
                </span>
                <span className={cinema.chapterPlay} aria-hidden><Play size={16} fill="currentColor" /></span>
              </Link>
            </li>;
          })}
        </ol>
      </section>
    </div>
    <CatalogFooter title="Shadowing" description="Nghe từng câu thoại, xem bản dịch và luyện nói theo nhịp điệu." />
  </main>;
}

function EpisodeClips({ film, episode }: { film: FilmEntry; episode: FilmEpisode }) {
  const start = episode.lessons[0];
  return <main className={`catalog-page ${cinema.page}`}>
    <CatalogHeader active="study" compact title="Shadowing" subtitle="Chọn một đoạn thoại để luyện shadowing." heroAsset={shadowingHero} />
    <div className={cinema.content}>
      <Link className={cinema.back} href={`/study/shadowing?film=${film.id}`}><ArrowLeft size={15} aria-hidden /> Về danh sách tập</Link>
      <section aria-labelledby="episode-clips-title">
        <div className={cinema.reelHero}>
          <div className={cinema.reelStill}>
            <img src={film.poster} alt="" width={640} height={360} fetchPriority="high" />
          </div>
          <div className={cinema.reelCopy}>
            <span className={cinema.eyebrow}><Clapperboard size={15} aria-hidden /> {film.title}</span>
            <h2 id="episode-clips-title">{episode.title}</h2>
            <p>Các đoạn nối tiếp nhau trong tập này. Bắt đầu từ đầu, hoặc nhảy đúng đoạn bạn muốn luyện.</p>
            <div className={cinema.stats}>
              <span><MessageCircle size={17} aria-hidden /><strong>{episode.lessons.length}</strong> đoạn</span>
              <span><Clock3 size={17} aria-hidden /><strong>{timestamp(episode.duration)}</strong> tổng thời lượng</span>
            </div>
            {start ? <Link className={cinema.openFilm} href={`/study/shadowing?lesson=${start.id}`}>Xem từ đoạn 1 <ArrowRight size={18} aria-hidden /></Link> : null}
          </div>
        </div>
        <div className={cinema.sectionHeading}>
          <h3>Các đoạn <span>{episode.lessons.length} chương</span></h3>
          <p>Chạm một hàng để xem và luyện</p>
        </div>
        <ChapterList lessons={episode.lessons} />
      </section>
    </div>
    <CatalogFooter title="Shadowing" description="Nghe từng câu thoại, xem bản dịch và luyện nói theo nhịp điệu." />
  </main>;
}

function MovieClips({ film }: { film: FilmEntry }) {
  const start = film.lessons[0];
  return <main className={`catalog-page ${cinema.page}`}>
    <CatalogHeader active="study" compact title="Shadowing" subtitle="Chọn một đoạn thoại để luyện shadowing." heroAsset={shadowingHero} />
    <div className={cinema.content}>
      <Link className={cinema.back} href="/study/shadowing?cat=film"><ArrowLeft size={15} aria-hidden /> Về thư viện phim</Link>
      <section aria-labelledby="film-chapters-title">
        <div className={cinema.reelHero}>
          <div className={cinema.reelStill}>
            <img src={film.poster} alt="" width={640} height={360} fetchPriority="high" />
          </div>
          <div className={cinema.reelCopy}>
            <span className={cinema.eyebrow}><Clapperboard size={15} aria-hidden /> XEM LIỀN MẠCH HOẶC CHỌN ĐOẠN</span>
            <h2 id="film-chapters-title">{film.title}</h2>
            <p>Các đoạn nối tiếp nhau như một cuộn phim. Bắt đầu từ đầu, hoặc nhảy đúng đoạn bạn muốn luyện.</p>
            <div className={cinema.stats}>
              <span><MessageCircle size={17} aria-hidden /><strong>{film.clipCount}</strong> đoạn</span>
              <span><Clock3 size={17} aria-hidden /><strong>{timestamp(film.duration)}</strong> tổng thời lượng</span>
            </div>
            {start ? <Link className={cinema.openFilm} href={`/study/shadowing?lesson=${start.id}`}>Xem từ đoạn 1 <ArrowRight size={18} aria-hidden /></Link> : null}
          </div>
        </div>
        <div className={cinema.sectionHeading}>
          <h3>Các đoạn <span>{film.clipCount} chương</span></h3>
          <p>Chạm một hàng để xem và luyện</p>
        </div>
        <ChapterList lessons={film.lessons} />
      </section>
    </div>
    <CatalogFooter title="Shadowing" description="Nghe từng câu thoại, xem bản dịch và luyện nói theo nhịp điệu." />
  </main>;
}

async function ShadowingWatch({ lesson, catalog }: { lesson: Lesson; catalog: Catalog }) {
  const { filmClipPlaylist } = catalog;
  const clips = filmClipPlaylist(lesson);
  const playlist = await getShadowingPlaylist(clips.length ? clips : [lesson]);
  const current = playlist.find(clip => clip.id === lesson.id)!;
  return <ShadowingAuthGate>
    <ShadowingSession lesson={current} playlist={clips.length ? playlist : []} />
  </ShadowingAuthGate>;
}
