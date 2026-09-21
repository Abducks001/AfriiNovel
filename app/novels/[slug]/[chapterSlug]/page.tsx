import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdjacentChapters, getChapterByNumber } from "@/lib/db_helpers_reading";
import { getPublishedChapters } from "@/lib/db";
import ReaderClient from "@/components/reader/ReaderClient";
import { absoluteUrl } from "@/lib/seo";

type Props = { params: { slug: string; chapterSlug: string } };

function parseChapterNumber(value: string) {
  const match = /^chapter-(\d+)$/.exec(value);
  return match ? Number(match[1]) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const chapterNumber = parseChapterNumber(params.chapterSlug);
  if (!chapterNumber) return { title: "Chapter not found", robots: { index: false, follow: false } };
  try {
    const chapter = await getChapterByNumber(params.slug, chapterNumber);
    const title = `${chapter.novel.title}: Chapter ${chapter.chapterNumber} - ${chapter.title}`;
    const description = `Read chapter ${chapter.chapterNumber}, ${chapter.title}, from ${chapter.novel.title} on AfriiNovel.`;
    const canonical = `/novels/${chapter.novel.slug}/chapter-${chapter.chapterNumber}`;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: { type: "article", url: canonical, title, description, publishedTime: chapter.publishedAt?.toISOString(), modifiedTime: chapter.updatedAt.toISOString() },
      twitter: { card: "summary", title, description },
    };
  } catch {
    return { title: "Chapter not found", robots: { index: false, follow: false } };
  }
}

export default async function CanonicalChapterPage({ params }: Props) {
  const chapterNumber = parseChapterNumber(params.chapterSlug);
  if (!chapterNumber) return notFound();

  try {
    const chapter = await getChapterByNumber(params.slug, chapterNumber);
    const [chapters, adjacent] = await Promise.all([
      getPublishedChapters(chapter.novel.id),
      getAdjacentChapters(chapter.novel.id, chapter.chapterNumber),
    ]);
    const novel = { id: chapter.novel.id, title: chapter.novel.title, slug: chapter.novel.slug };
    const chapterData = { id: chapter.id, title: chapter.title, chapterNumber: chapter.chapterNumber, content: chapter.content, createdAt: chapter.createdAt.toISOString() };
    const chaptersList = chapters.map((item) => ({ id: item.id, title: item.title, chapterNumber: item.chapterNumber }));

    return (
      <>
        <div className="min-h-screen bg-background text-foreground">
          <ReaderClient novel={novel} chapter={chapterData} chapters={chaptersList} previous={adjacent.previous ? { slug: novel.slug, chapterNumber: adjacent.previous.chapterNumber } : null} next={adjacent.next ? { slug: novel.slug, chapterNumber: adjacent.next.chapterNumber } : null} />
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "Chapter", name: chapter.title,
          isPartOf: { "@type": "Book", name: chapter.novel.title, url: absoluteUrl(`/novels/${chapter.novel.slug}`) },
          url: absoluteUrl(`/novels/${chapter.novel.slug}/chapter-${chapter.chapterNumber}`),
        }) }} />
      </>
    );
  } catch {
    return notFound();
  }
}
