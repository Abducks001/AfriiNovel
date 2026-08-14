export const dynamic = "force-dynamic";
import { listReviews } from '@/lib/db';
import { getCurrentSession } from '@/lib/auth';
import ModerationPanel from '@/components/review/ModerationPanel';

export default async function AdminReviewsPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return <p className="text-sm">Access denied</p>;

  const { reviews, total } = await listReviews({ page: 1, pageSize: 100 });

  return (
    <main>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Reviews</h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {total} total
        </span>
      </div>

      {reviews.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">No reviews yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {reviews.map((r: any) => (
            <li key={r.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {r.title || "Review"}
                    {r.novel?.title && (
                      <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">for “{r.novel.title}”</span>
                    )}
                  </div>
                  <div className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                    by {r.user?.name ?? r.user?.username ?? "Anonymous"} • {r.rating ? `${r.rating} ★` : "No rating"}
                  </div>
                </div>
                {r.status !== "PUBLISHED" && (
                  <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                    {r.status === "REMOVED" ? "Removed" : r.status === "HIDDEN" ? "Hidden" : r.status}
                  </span>
                )}
              </div>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">{r.comment}</p>

              {r.moderationReason && (
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">Reason: {r.moderationReason}</p>
              )}

              <div className="mt-4">
                <ModerationPanel reviewId={r.id} currentStatus={r.status ?? "PUBLISHED"} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}