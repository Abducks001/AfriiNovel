import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { getPublisherNovels } from "@/lib/db";

export default async function PublisherNovelsPage() {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm">Sign in as a publisher to view your novels.</p>;

  const novels = await getPublisherNovels(session.userId);

  return (
    <main>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Your novels</h2>
        <Link href="/publisher/novels/new" className="text-sm font-semibold">New novel</Link>
      </div>

      <div className="mt-6 grid gap-4">
        {novels.map((n) => (
          <div key={n.id} className="rounded border p-4 bg-white flex items-center justify-between">
            <div>
              <div className="font-semibold">{n.title}</div>
              <div className="text-sm text-slate-500">{n.slug} · {n.status}</div>
            </div>
            <div>
              <Link href={`/publisher/novels/${n.id}`} className="mr-3">Open</Link>
              <Link href={`/publisher/novels/${n.id}/edit`}>Edit</Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
