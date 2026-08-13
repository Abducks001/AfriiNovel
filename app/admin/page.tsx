export const dynamic = "force-dynamic";
import { getAdminStats } from '@/lib/db';

export default async function AdminOverviewPage() {
  const stats = await getAdminStats();

  return (
    <main>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Total users</p>
          <p className="mt-2 text-2xl font-semibold">{stats.totalUsers}</p>
        </div>
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Total publishers</p>
          <p className="mt-2 text-2xl font-semibold">{stats.totalPublishers}</p>
        </div>
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Total novels</p>
          <p className="mt-2 text-2xl font-semibold">{stats.totalNovels}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Published novels</p>
          <p className="mt-2 text-2xl font-semibold">{stats.publishedNovels}</p>
        </div>
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Pending novels</p>
          <p className="mt-2 text-2xl font-semibold">{stats.pendingNovels}</p>
        </div>
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Total views</p>
          <p className="mt-2 text-2xl font-semibold">{stats.totalViews}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Reviews</p>
          <p className="mt-2 text-2xl font-semibold">{stats.reviews}</p>
        </div>
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Reports</p>
          <p className="mt-2 text-2xl font-semibold">{stats.reports}</p>
        </div>
      </div>
    </main>
  );
}
