export const dynamic = "force-dynamic";
import { listReviews, deleteReview } from '@/lib/db';
import { getCurrentSession } from '@/lib/auth';

export default async function AdminReviewsPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return <p className="text-sm">Access denied</p>;

  const reviews = await listReviews();

  return (
    <main>
      <h2 className="text-lg font-semibold">Reviews</h2>
      <ul className="mt-4 space-y-3">
        {reviews.map(r => (
          <li key={r.id} className="rounded border bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold">{r.title} — {r.user?.name}</div>
                <div className="text-sm text-slate-500">Rating: {r.rating}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={async ()=>{ if(!confirm('Remove review?')) return; await fetch(`/api/admin/reviews/${r.id}`, { method: 'DELETE' }); location.reload(); }} className="rounded bg-red-600 px-3 py-1 text-white">Remove</button>
              </div>
            </div>
            <p className="mt-3 text-sm">{r.comment}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
