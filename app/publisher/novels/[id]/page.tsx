import { getCurrentSession } from "@/lib/auth";
import { getNovelBySlug } from "@/lib/db";
import Link from "next/link";

export default async function PublisherNovelPage({ params }: { params: { id: string } }) {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm">Sign in to view this novel.</p>;

  // Use id as novel id
  try {
    // fetch directly by id and enforce ownership
    const { prisma } = await import('@/lib/prisma');
    const novel = await prisma.novel.findUnique({ where: { id: params.id } });
    if (!novel) return <p className="text-sm">Not found</p>;
    if (novel.authorId !== session.userId && session.role !== 'ADMIN') return <p className="text-sm">Forbidden</p>;

    return (
      <main>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{novel.title}</h2>
          <div>
            <Link href={`/publisher/novels/${novel.id}/edit`} className="mr-3">Edit</Link>
            <Link href={`/publisher/novels/${novel.id}/chapters`} className="mr-3">Chapters</Link>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-600">{novel.description}</p>

        <div className="mt-6 rounded border bg-white p-6">
          {/* Load editor as client component */}
          <ClientEditorLoader novelId={novel.id} />
        </div>
      </main>
    );
  } catch (err) {
    return <p className="text-sm">Error loading novel.</p>;
  }
}

function ClientEditorLoader({ novelId }: { novelId: string }) {
  // Dynamic import as client-only
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const Editor = require("@/components/publisher/ChapterEditor").default;
  return <Editor novelId={novelId} />;
}
