import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getReaderBookmarks, getReaderHistory, getRecommendedNovels } from "@/lib/db";
import { NovelCard } from "@/components/ui/novel-card";
import { SectionHeading } from "@/components/ui/section-heading";

export default async function DashboardLibraryPage() {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm text-slate-600 dark:text-slate-300">Sign in to view your library.</p>;

  const [bookmarks, history, recommended] = await Promise.all([
    getReaderBookmarks(session.userId),
    getReaderHistory(session.userId),
    getRecommendedNovels(session.userId),
  ]);

  return (
    <section className="space-y-10">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Library</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Your bookshelf</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Browse your bookmarks, continue reading, and discover recommended novels from your library.</p>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-8">
          <section className="space-y-4 rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <div className="flex items-center justify-between gap-4">
              <SectionHeading title="Bookmarked novels" description="Your saved stories." />
              <Link href="/dashboard/bookmarks" className="text-sm font-semibold text-slate-900 dark:text-slate-100">Manage</Link>
            </div>
            {bookmarks.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">You haven't bookmarked any novels yet.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {bookmarks.map((bookmark) => (
                  <NovelCard
                    key={bookmark.novel.id}
                    novel={{
                      ...bookmark.novel,
                      authorName: bookmark.novel.author.name ?? "Unknown",
                      publisherName: bookmark.novel.publisher.displayName,
                      categoryName: bookmark.novel.categories[0]?.category.name ?? "General",
                    }}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4 rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <div className="flex items-center justify-between gap-4">
              <SectionHeading title="Recent reads" description="Your latest reading activity." />
              <Link href="/dashboard/history" className="text-sm font-semibold text-slate-900 dark:text-slate-100">View history</Link>
            </div>
            {history.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">You haven't read anything recently.</p>
            ) : (
              <div className="space-y-3">
                {history.map((entry) => (
                  <Link
                    key={entry.id}
                    href={`/novels/${entry.novel.slug}`}
                    className="block rounded-[1.5rem] border border-slate-200/80 bg-slate-50 px-5 py-4 dark:border-slate-800/80 dark:bg-slate-900/80"
                  >
                    <p className="font-semibold text-slate-950 dark:text-white">{entry.novel.title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Chapter {entry.chapter?.chapterNumber ?? "—"} · Last read {new Date(entry.lastReadAt).toLocaleDateString()}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-8">
          <section className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <SectionHeading title="Recommended for you" description="Novels you may enjoy." />
            {recommended.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">No recommendations available yet.</p>
            ) : (
              <div className="grid gap-4">
                {recommended.map((novel) => (
                  <NovelCard
                    key={novel.id}
                    novel={{
                      ...novel,
                      authorName: novel.author.name ?? "Unknown",
                      publisherName: novel.publisher.displayName,
                      categoryName: novel.categories[0]?.category.name ?? "General",
                    }}
                  />
                ))}
              </div>
            )}
          </section>
          <section className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <SectionHeading title="Start reading" description="Continue with your newest titles." />
            <Link href="/dashboard/reading" className="inline-flex rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-900">Open reading list</Link>
          </section>
        </aside>
      </div>
    </section>
  );
}
