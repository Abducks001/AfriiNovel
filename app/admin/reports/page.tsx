export const dynamic = "force-dynamic";
import { listReports, resolveReport } from '@/lib/db';
import { getCurrentSession } from '@/lib/auth';

export default async function AdminReportsPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return <p className="text-sm">Access denied</p>;

  const reports = await listReports();

  return (
    <main>
      <h2 className="text-lg font-semibold">Reports</h2>
      <ul className="mt-4 space-y-3">
        {reports.map(r => (
          <li key={r.id} className="rounded border bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold">{r.reason} — {r.targetType}</div>
                <div className="text-sm text-slate-500">Status: {r.status}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={async ()=>{ if(!confirm('Mark as resolved?')) return; await fetch(`/api/admin/reports/${r.id}/resolve`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ status: 'RESOLVED' }) }); location.reload(); }} className="rounded bg-green-600 px-3 py-1 text-white">Resolve</button>
                <button onClick={async ()=>{ if(!confirm('Reject report?')) return; await fetch(`/api/admin/reports/${r.id}/resolve`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ status: 'REJECTED' }) }); location.reload(); }} className="rounded bg-red-600 px-3 py-1 text-white">Reject</button>
              </div>
            </div>
            <p className="mt-3 text-sm">{r.details}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
