import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import NovelForm from "@/components/publisher/NovelForm";
import CoverUpload from "@/components/publisher/CoverUpload";

export default async function EditNovelPage({ params }: { params: { id: string } }) {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm">Sign in to edit novels.</p>;

  const novel = await prisma.novel.findUnique({ where: { id: params.id } });
  if (!novel) return <p className="text-sm">Not found</p>;
  if (novel.authorId !== session.userId && session.role !== 'ADMIN') return <p className="text-sm">Forbidden</p>;

  return (
    <main>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 rounded border bg-white p-6">
          <h2 className="text-lg font-semibold">Edit novel</h2>
          <div className="mt-4">
            <NovelForm defaultValues={{ title: novel.title, slug: novel.slug, description: novel.description }} />
          </div>
        </div>

        <aside className="rounded border bg-white p-6">
          <h3 className="text-sm font-medium">Cover</h3>
          <div className="mt-3">
            {/* @ts-ignore server -> client dynamic import handled in component */}
            <CoverUpload novelId={novel.id} currentUrl={novel.coverImageUrl} />
          </div>
        </aside>
      </div>
    </main>
  );
}
