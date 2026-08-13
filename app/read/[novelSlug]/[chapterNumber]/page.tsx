import { getChapterByNumber, getAdjacentChapters } from "@/lib/db_helpers_reading";
import { getPublishedChapters } from "@/lib/db";
import ReaderClient from "@/components/reader/ReaderClient";

type Props = { params: { novelSlug: string; chapterNumber: string } };

export default async function ReadPage({ params }: Props) {
  const novelSlug = params.novelSlug;
  const chapterNumber = Number(params.chapterNumber || 1);

  try {
    const chapter = await getChapterByNumber(novelSlug, chapterNumber);
    const chapters = await getPublishedChapters(chapter.novel.id);
    const { previous, next } = await getAdjacentChapters(chapter.novel.id, chapter.chapterNumber);

    // Pass necessary serializable data to client
    const novel = {
      id: chapter.novel.id,
      title: chapter.novel.title,
      slug: chapter.novel.slug,
    };

    const chapterData = {
      id: chapter.id,
      title: chapter.title,
      chapterNumber: chapter.chapterNumber,
      content: chapter.content,
      createdAt: chapter.createdAt.toISOString(),
    };

    const chaptersList = chapters.map((c) => ({ id: c.id, title: c.title, chapterNumber: c.chapterNumber }));

    return (
      <div className="min-h-screen bg-background text-foreground">
        <ReaderClient novel={novel} chapter={chapterData} chapters={chaptersList} previous={previous ? { slug: novel.slug, chapterNumber: previous.chapterNumber } : null} next={next ? { slug: novel.slug, chapterNumber: next.chapterNumber } : null} />
      </div>
    );
  } catch (err: any) {
    return (
      <main className="container mx-auto px-6 py-20">
        <h1 className="text-2xl font-semibold">Unable to open chapter</h1>
        <p className="mt-3 text-sm text-slate-600">{err?.message ?? "An error occurred while loading the chapter."}</p>
      </main>
    );
  }
}
