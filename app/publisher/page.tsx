import { getCurrentSession } from "@/lib/auth";
import { getPublisherNovels } from "@/lib/db";
import { NovelStatus } from "@prisma/client";
import Link from "next/link";

export default async function PublisherOverviewPage() {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm">Sign in as a publisher to view dashboard.</p>;

  const novels = await getPublisherNovels(session.userId);

  const total = novels.length;
  const published = novels.filter((n) => n.status === NovelStatus.PUBLISHED).length;
  const drafts = novels.filter((n) => n.status === NovelStatus.DRAFT).length;
  const pending = novels.filter((n) => n.status === NovelStatus.PENDING_REVIEW).length;
  const totalViews = novels.reduce((s, n) => s + (n.views ?? 0), 0);
  const avgRating = novels.length ? (novels.reduce((s,n)=>s+(n.averageRating||0),0) / novels.length).toFixed(2) : "—";

  return (
    <main>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Total novels</p>
          <p className="mt-2 text-2xl font-semibold">{total}</p>
        </div>
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Published</p>
          <p className="mt-2 text-2xl font-semibold">{published}</p>
        </div>
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Drafts</p>
          <p className="mt-2 text-2xl font-semibold">{drafts}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Pending approval</p>
          <p className="mt-2 text-2xl font-semibold">{pending}</p>
        </div>
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Total views</p>
          <p className="mt-2 text-2xl font-semibold">{totalViews}</p>
        </div>
        <div className="rounded border p-6 bg-white">
          <p className="text-sm">Average rating</p>
          <p className="mt-2 text-2xl font-semibold">{avgRating}</p>
        </div>
      </div>

      <div className="mt-8 rounded border bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent novels</h2>
          <Link href="/publisher/novels/new" className="text-sm font-semibold">New novel</Link>
        </div>
        <ul className="mt-4 space-y-3">
          {novels.map((n) => (
            <li key={n.id} className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{n.title}</div>
                <div className="text-sm text-slate-500">Status: {n.status}</div>
              </div>
              <div className="text-sm">
                <Link href={`/publisher/novels/${n.id}`} className="mr-2">Open</Link>
                <Link href={`/publisher/novels/${n.id}/edit`} className="text-slate-600">Edit</Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
