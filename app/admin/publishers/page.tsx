export const dynamic = "force-dynamic";
import { listPublisherApplications, reviewPublisherApplication } from '@/lib/db';
import { getCurrentSession } from '@/lib/auth';

export default async function AdminPublishersPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return <p className="text-sm">Access denied</p>;

  const apps = await listPublisherApplications();

  return (
    <main>
      <h2 className="text-lg font-semibold">Publisher Applications</h2>
      <ul className="mt-4 space-y-3">
        {apps.map(a => (
          <li key={a.id} className="rounded border bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold">{a.displayName} — {a.user?.email}</div>
                <div className="text-sm text-slate-500">Status: {a.status}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={async ()=>{ if(!confirm('Approve application?')) return; await fetch(`/api/admin/publishers/${a.id}/review`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ action: 'APPROVE' }) }); location.reload(); }} className="rounded bg-green-600 px-3 py-1 text-white">Approve</button>
                <button onClick={async ()=>{ if(!confirm('Reject application?')) return; await fetch(`/api/admin/publishers/${a.id}/review`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ action: 'REJECT' }) }); location.reload(); }} className="rounded bg-red-600 px-3 py-1 text-white">Reject</button>
              </div>
            </div>
            <p className="mt-3 text-sm">{a.bio}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
