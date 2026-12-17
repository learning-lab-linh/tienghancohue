import type { MetadataRoute } from "next";
import { createLessonCatalog } from "@/app/study/shadowing/lesson-catalog";
import { getShadowingLessons } from "@/lib/content/shadowing";
import { buildSitemapEntries } from "@/lib/seo";

async function shadowingFilms() {
  try {
    const films = createLessonCatalog(await getShadowingLessons()).listFilms();
    if (films.length) return films;
  } catch {
    // Fall through to the local catalog so crawlers still see film URLs.
  }
  const { lessons } = await import("@/app/study/shadowing/lessons");
  return createLessonCatalog(lessons).listFilms();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  return buildSitemapEntries(await shadowingFilms()).map((entry) => ({ ...entry, lastModified }));
}

