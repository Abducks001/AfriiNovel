import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getReaderHistory } from "@/lib/db";
import { SectionHeading } from "@/components/ui/section-heading";

export default async function DashboardHistoryPage() {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm text-slate-600 dark:text-slate-300">Sign in to view your reading history.</p>;

  const history = await getReaderHistory(session.userId);

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">History</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Your reading history</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Track your recently read novels, chapters, and last read position.</p>
      </div>

      {history.length === 0 ? (
        <p className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 text-sm text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/90 dark:text-slate-300">No reading history recorded yet.</p>
      ) : (
        <div className="space-y-4">
          {history.map((entry) => (
            <Link
              key={entry.id}
              href={`/novels/${entry.novel.slug}`}
              className="block rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 transition hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-950/90"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-950 dark:text-white">{entry.novel.title}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Chapter {entry.chapter?.chapterNumber ?? "—"}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-600 dark:bg-slate-800 dark:text-slate-300">{entry.progress}%</span>
              </div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Last read {new Date(entry.lastReadAt).toLocaleDateString()}</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
