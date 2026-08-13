import { notFound } from "next/navigation";
import { getUserById, getPublisherNovels } from "@/lib/db";
import { NovelCard } from "@/components/ui/novel-card";
import { SectionHeading } from "@/components/ui/section-heading";

interface PublisherPageProps {
  params: { id: string };
}

export default async function PublisherPage({ params }: PublisherPageProps) {
  const user = await getUserById(params.id);
  if (!user) {
    return notFound();
  }

  const novels = await getPublisherNovels(user.id);

  return (
    <main className="container mx-auto px-6 py-10 sm:px-8 lg:px-12">
      <SectionHeading title={user.name ?? "Publisher"} description={`Stories from ${user.name ?? "this publisher"}.`} />
      {novels.length === 0 ? (
        <div className="mt-10 rounded-[2rem] border border-slate-200/80 bg-slate-50 p-10 text-center text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/80 dark:text-slate-300">
          No novels have been published by this author yet.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {novels.map((novel) => (
            <NovelCard key={novel.id} novel={{ ...novel, authorName: user.name ?? "Unknown", publisherName: user.name ?? "Unknown", categoryName: novel.categories[0]?.category.name ?? "General" }} />
          ))}
        </div>
      )}
    </main>
  );
}
