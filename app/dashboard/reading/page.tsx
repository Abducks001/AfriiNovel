import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getContinueReading } from "@/lib/db";
import { SectionHeading } from "@/components/ui/section-heading";

export default async function DashboardReadingPage() {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm text-slate-600 dark:text-slate-300">Sign in to access your reading queue.</p>;

  const entries = await getContinueReading(session.userId, 12);

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Continue reading</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Currently in progress</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Pick up any story right where you left off.</p>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 text-sm text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/90 dark:text-slate-300">You have no active reading sessions yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {entries.map((entry) => (
            <Link
              key={entry.id}
              href={`/novels/${entry.novel.slug}`}
              className="block rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 transition hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-950/90"
            >
              <p className="font-semibold text-slate-950 dark:text-white">{entry.novel.title}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Chapter {entry.chapter?.chapterNumber ?? "—"}</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Progress: {entry.progress}%</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Last read {new Date(entry.lastReadAt).toLocaleDateString()}</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
