import { notFound } from "next/navigation";
import { CatalogFooter, CatalogHeader } from "@/app/catalog-shell";
import { getPictureLesson } from "../data";
import { toPublicPictureLesson } from "../model";
import { PictureLessonPlayer } from "../picture-lesson-player";

export default async function PictureLessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = getPictureLesson(lessonId);
  if (!lesson || lesson.status !== "PUBLISHED") notFound();
  return <main className="catalog-page picture-page"><CatalogHeader active="study" subtitle="Học theo một bức ảnh" title={lesson.title} /><PictureLessonPlayer lesson={toPublicPictureLesson(lesson)} /><CatalogFooter /></main>;
}
