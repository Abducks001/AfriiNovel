export const dynamic = "force-dynamic";
import { listUsers, changeUserRole } from '@/lib/db';
import { getCurrentSession } from '@/lib/auth';
import { writeAudit } from '@/lib/audit';

export default async function AdminUsersPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return <p className="text-sm">Access denied</p>;

  const users = await listUsers();

  return (
    <main>
      <h2 className="text-lg font-semibold">Users</h2>
      <table className="mt-4 w-full table-auto">
        <thead>
          <tr>
            <th className="text-left">Name</th>
            <th>Email</th>
            <th>Role</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} className="border-t">
              <td className="py-2">{u.name ?? u.username}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td className="text-right">
                <select defaultValue={u.role} onChange={async (e) => {
                  const r = e.currentTarget.value;
                  if (!confirm('Change role?')) return;
                  await fetch(`/api/admin/users/${u.id}/role`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: r }) });
                  await fetch(location.href);
                }} className="rounded border p-1 text-sm">
                  <option value="ADMIN">ADMIN</option>
                  <option value="PUBLISHER">PUBLISHER</option>
                  <option value="READER">READER</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
