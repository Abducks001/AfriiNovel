export const dynamic = "force-dynamic";
import { listNovelsForReview, updateNovelStatus } from '@/lib/db';
import { getCurrentSession } from '@/lib/auth';

export default async function AdminNovelsPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return <p className="text-sm">Access denied</p>;

  const novels = await listNovelsForReview();

  return (
    <main>
      <h2 className="text-lg font-semibold">Novels Pending Review</h2>
      <ul className="mt-4 space-y-3">
        {novels.map(n => (
          <li key={n.id} className="rounded border bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold">{n.title}</div>
                <div className="text-sm text-slate-500">By {n.author?.name}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={async ()=>{ if(!confirm('Approve?')) return; await fetch(`/api/admin/novels/${n.id}/status`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ status: 'PUBLISHED' }) }); location.reload(); }} className="rounded bg-green-600 px-3 py-1 text-white">Approve</button>
                <button onClick={async ()=>{ if(!confirm('Reject?')) return; await fetch(`/api/admin/novels/${n.id}/status`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ status: 'REJECTED' }) }); location.reload(); }} className="rounded bg-red-600 px-3 py-1 text-white">Reject</button>
              </div>
            </div>
            <p className="mt-3 text-sm">{n.description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
