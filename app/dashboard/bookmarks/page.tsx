import { getCurrentSession } from "@/lib/auth";
import { getReaderBookmarks } from "@/lib/db";
import { NovelCard } from "@/components/ui/novel-card";
import { SectionHeading } from "@/components/ui/section-heading";

export default async function DashboardBookmarksPage() {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm text-slate-600 dark:text-slate-300">Sign in to manage bookmarks.</p>;

  const bookmarks = await getReaderBookmarks(session.userId);

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Bookmarks</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Saved novels</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">View novels you have bookmarked so you can continue reading later.</p>
      </div>

      {bookmarks.length === 0 ? (
        <p className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 text-sm text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/90 dark:text-slate-300">You haven't added any bookmarks yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
  );
}
