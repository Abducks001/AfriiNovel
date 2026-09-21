import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";
import { NovelStatus, PublicationStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [novels, categories] = await Promise.all([
    prisma.novel.findMany({
      where: { status: NovelStatus.PUBLISHED, publicationStatus: PublicationStatus.PUBLIC },
      select: { slug: true, updatedAt: true, chapters: { where: { status: "PUBLISHED" }, select: { chapterNumber: true, updatedAt: true } } },
    }),
    prisma.category.findMany({ select: { slug: true, updatedAt: true } }),
  ]);
  return [
    { url: absoluteUrl("/"), lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/novels"), lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/categories"), lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    ...categories.map((category) => ({ url: absoluteUrl(`/categories/${category.slug}`), lastModified: category.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...novels.flatMap((novel) => [
      { url: absoluteUrl(`/novels/${novel.slug}`), lastModified: novel.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 },
      ...novel.chapters.map((chapter) => ({ url: absoluteUrl(`/novels/${novel.slug}/chapter-${chapter.chapterNumber}`), lastModified: chapter.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ]),
  ];
}