import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getContinueReading, getReaderBookmarks, getReaderHistory, getRecommendedNovels, getReaderStatistics, getNotificationsForUser } from "@/lib/db";
import { NovelCard } from "@/components/ui/novel-card";
import { SectionHeading } from "@/components/ui/section-heading";

export default async function ReaderDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    return (
      <section className="space-y-6">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Reader dashboard</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Sign in to continue reading</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Your reading progress, bookmarks, and notifications will appear here once you sign in.</p>
        <Link href="/auth/sign-in" className="inline-flex rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">Sign in</Link>
      </section>
    );
  }

  const [continueReading, bookmarks, history, recommendedNovels, stats, notifications] = await Promise.all([
    getContinueReading(session.userId),
    getReaderBookmarks(session.userId),
    getReaderHistory(session.userId),
    getRecommendedNovels(session.userId),
    getReaderStatistics(session.userId),
    getNotificationsForUser(session.userId),
  ]);

  return (
    <section className="space-y-10">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Reader dashboard</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Welcome back</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Continue reading where you left off, manage bookmarks, and explore recommended novels from the actual database.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
              <p className="text-sm text-slate-500 dark:text-slate-400">Bookmarks</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{stats.bookmarks}</p>
            </div>
            <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
              <p className="text-sm text-slate-500 dark:text-slate-400">Reading history</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{stats.history}</p>
            </div>
            <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
              <p className="text-sm text-slate-500 dark:text-slate-400">Notifications</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{stats.notifications}</p>
            </div>
            <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
              <p className="text-sm text-slate-500 dark:text-slate-400">Reviews</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{stats.reviews}</p>
            </div>
          </div>

          <section className="space-y-4 rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <div className="flex items-center justify-between gap-4">
              <SectionHeading title="Continue reading" description="Pick up where you left off." />
              <Link href="/dashboard/reading" className="text-sm font-semibold text-slate-900 hover:text-slate-700 dark:text-slate-100 dark:hover:text-white">View all</Link>
            </div>
            {continueReading.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">No reading progress yet. Start a novel to record your position.</p>
            ) : (
              <div className="grid gap-3">
                {continueReading.map((entry) => (
                  <Link key={entry.id} href={`/novels/${entry.novel.slug}`} className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50 px-5 py-4 transition hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/80">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-950 dark:text-white">{entry.novel.title}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Chapter {entry.chapter?.chapterNumber ?? "—"}</p>
                      </div>
                      <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">{entry.progress}%</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Last read {new Date(entry.lastReadAt).toLocaleDateString()}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4 rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <div className="flex items-center justify-between gap-4">
              <SectionHeading title="Bookmarked novels" description="Your saved books." />
              <Link href="/dashboard/bookmarks" className="text-sm font-semibold text-slate-900 hover:text-slate-700 dark:text-slate-100 dark:hover:text-white">View all</Link>
            </div>
            {bookmarks.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">No bookmarks yet. Add favorites from novel pages.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {bookmarks.slice(0, 4).map((bookmark) => (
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
              <SectionHeading title="Recently read" description="Your latest reading activity." />
              <Link href="/dashboard/history" className="text-sm font-semibold text-slate-900 hover:text-slate-700 dark:text-slate-100 dark:hover:text-white">View all</Link>
            </div>
            {history.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">No history recorded yet. Your reading progress appears here.</p>
            ) : (
              <div className="grid gap-3">
                {history.slice(0, 4).map((entry) => (
                  <div key={entry.id} className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50 px-5 py-4 dark:border-slate-800/80 dark:bg-slate-900/80">
                    <p className="font-semibold text-slate-950 dark:text-white">{entry.novel.title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Chapter {entry.chapter?.chapterNumber ?? "—"}</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Last read {new Date(entry.lastReadAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-8">
          <section className="space-y-4 rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <SectionHeading title="Notifications" description="Recent activity for your account." />
            {notifications.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">No notifications yet.</p>
            ) : (
              <div className="space-y-3">
                {notifications.slice(0, 5).map((notification) => (
                  <div key={notification.id} className="rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-4 dark:border-slate-800/80 dark:bg-slate-900/80">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">{notification.type.replace(/_/g, " ")}</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{JSON.stringify(notification.payload)}</p>
                  </div>
                ))}
              </div>
            )}
            <Link href="/dashboard/notifications" className="inline-flex rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-900">See all notifications</Link>
          </section>

          <section className="space-y-4 rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <SectionHeading title="Recommended novels" description="Personalized suggestions from the library." />
            {recommendedNovels.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">No recommendations available yet.</p>
            ) : (
              <div className="grid gap-3">
                {recommendedNovels.slice(0, 4).map((novel) => (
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
        </aside>
      </div>
    </section>
  );
}
