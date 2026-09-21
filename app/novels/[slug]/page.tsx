import { notFound } from "next/navigation";
import { getNovelBySlug, getPublishedChapters } from "@/lib/db";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import RatingDistribution from '@/components/review/RatingDistribution';
import ReviewList from '@/components/review/ReviewList';
import ReviewForm from '@/components/review/ReviewForm';
import { listReviewsForNovel, getNovelReviewStats, getUserReviewForNovel } from '@/lib/db';
import { getCurrentSession } from '@/lib/auth';
import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import { absoluteUrl } from "@/lib/seo";

interface NovelPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: NovelPageProps): Promise<Metadata> {
  try {
    const novel = await getNovelBySlug(params.slug);
    const description = novel.description.slice(0, 160);
    const canonical = `/novels/${novel.slug}`;
    return {
      title: novel.title,
      description,
      alternates: { canonical },
      openGraph: { type: "book", url: canonical, title: novel.title, description, images: novel.coverImageUrl ? [{ url: novel.coverImageUrl, alt: novel.title }] : undefined, authors: [novel.author.name ?? novel.author.username ?? "AfriiNovel author"] },
      twitter: { card: novel.coverImageUrl ? "summary_large_image" : "summary", title: novel.title, description, images: novel.coverImageUrl ? [novel.coverImageUrl] : undefined },
    };
  } catch {
    return { title: "Novel not found", robots: { index: false, follow: false } };
  }
}

export default async function NovelDetailsPage({ params }: NovelPageProps) {
  let novel;
  try {
    novel = await getNovelBySlug(params.slug);
  } catch {
    return notFound();
  }

  const [chapters, reviewsData, stats, session] = await Promise.all([
    getPublishedChapters(novel.id),
    listReviewsForNovel(novel.id, { page: 1, pageSize: 10 }),
    getNovelReviewStats(novel.id),
    getCurrentSession(),
  ]);

  const userReview = session ? await getUserReviewForNovel(session.userId, novel.id) : null;

  return (
    <main className="container mx-auto px-6 py-10 sm:px-8 lg:px-12">
      <div className="grid gap-10 lg:grid-cols-[360px_1fr]">
        <section className="space-y-6 rounded-[2rem] border border-slate-200/80 bg-white/90 p-8 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <Image src={novel.coverImageUrl ?? "/placeholder-cover.jpg"} alt={novel.title} width={720} height={960} priority className="h-96 w-full rounded-[1.75rem] object-cover" />
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">{novel.publisher.displayName}</p>
            <h1 className="text-4xl font-semibold text-slate-950 dark:text-white">{novel.title}</h1>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{novel.description}</p>
            <div className="grid gap-3 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 dark:border-slate-800/80 dark:bg-slate-900/80">
                <span>Author</span>
                <span>{novel.author.name}</span>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 dark:border-slate-800/80 dark:bg-slate-900/80">
                <span>Categories</span>
                <span>{novel.categories.map((item) => item.category.name).join(", ")}</span>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 dark:border-slate-800/80 dark:bg-slate-900/80">
                <span>Tags</span>
                <span>{novel.tags.map((item) => item.tag.name).join(", ")}</span>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 dark:border-slate-800/80 dark:bg-slate-900/80">
                <span>Rating</span>
                <span>{novel.averageRating.toFixed(1)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 dark:border-slate-800/80 dark:bg-slate-900/80">
                <span>Views</span>
                <span>{novel.views}</span>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 dark:border-slate-800/80 dark:bg-slate-900/80">
                <span>Chapters</span>
                <span>{chapters.length}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <button className="rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition hover:bg-slate-800">Start reading</button>
            <button className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-900">Bookmark</button>
          </div>

          <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <SectionHeading title="Chapters" description={`Published chapters (${chapters.length})`} />
            {chapters.length === 0 ? (
              <EmptyState title="No chapters yet" description="This novel is still being prepared." />
            ) : (
              <div className="mt-6 grid gap-3">
                {chapters.map((chapter) => (
                  <div key={chapter.id} className="rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-4 dark:border-slate-800/80 dark:bg-slate-900/80">
                    <Link href={`/novels/${novel.slug}/chapter-${chapter.chapterNumber}`} className="font-semibold text-slate-950 hover:underline dark:text-white">Chapter {chapter.chapterNumber}: {chapter.title}</Link>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{chapter.wordCount} words</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <SectionHeading title="Reviews" description={`Reviews (${stats.totalReviews ?? 0})`} />
            <div className="mt-4 grid gap-6 md:grid-cols-3">
              <div className="md:col-span-1">
                <RatingDistribution
                  distribution={stats.distribution}
                  total={stats.totalReviews ?? 0}
                  totalRatings={stats.totalRatings ?? stats.totalReviews ?? 0}
                  averageRating={stats.averageRating ?? novel.averageRating}
                />
              </div>
              <div className="md:col-span-2">
                <ReviewList
                  reviews={reviewsData.reviews}
                  currentUserId={session?.userId ?? null}
                  isAdmin={session?.role === "ADMIN"}
                />
                <div className="mt-6">
                  <ReviewForm novelId={novel.id} existing={userReview} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Book", name: novel.title, description: novel.description,
        url: absoluteUrl(`/novels/${novel.slug}`), image: novel.coverImageUrl ? [novel.coverImageUrl] : undefined,
        author: { "@type": "Person", name: novel.author.name ?? novel.author.username ?? "AfriiNovel author" },
        aggregateRating: novel.averageRating > 0 ? { "@type": "AggregateRating", ratingValue: novel.averageRating, bestRating: 5, ratingCount: stats.totalRatings } : undefined,
      }) }} />
    </main>
  );
}