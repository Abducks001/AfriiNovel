import { prisma } from "@/lib/prisma";
import { NotFoundError, AuthorizationError } from "@/lib/errors";
import { ChapterStatus, NovelStatus } from "@prisma/client";

export async function getChapterByNumber(novelSlug: string, chapterNumber: number) {
  const chapter = await prisma.chapter.findFirst({
    where: { chapterNumber, novel: { slug: novelSlug } },
    include: { novel: true },
  });

  if (!chapter) throw new NotFoundError("Chapter not found.");

  if (chapter.status !== ChapterStatus.PUBLISHED || chapter.novel.status !== NovelStatus.PUBLISHED || chapter.novel.publicationStatus !== "PUBLIC") {
    throw new AuthorizationError("Chapter is not published.");
  }

  return chapter;
}

export async function getAdjacentChapters(novelId: string, chapterNumber: number) {
  const previous = await prisma.chapter.findFirst({
    where: { novelId, chapterNumber: { lt: chapterNumber }, status: ChapterStatus.PUBLISHED },
    orderBy: { chapterNumber: "desc" },
  });

  const next = await prisma.chapter.findFirst({
    where: { novelId, chapterNumber: { gt: chapterNumber }, status: ChapterStatus.PUBLISHED },
    orderBy: { chapterNumber: "asc" },
  });

  return { previous, next };
}
