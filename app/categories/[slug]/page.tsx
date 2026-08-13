import { notFound } from "next/navigation";
import { getCategories, getPublishedNovels } from "@/lib/db";
import { SectionHeading } from "@/components/ui/section-heading";
import { NovelCard } from "@/components/ui/novel-card";

interface CategoryPageProps {
  params: { slug: string };
}

export default async function CategoryDetailsPage({ params }: CategoryPageProps) {
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === params.slug);

  if (!category) {
    return notFound();
  }

  const novels = await getPublishedNovels();
  const categoryNovels = novels.filter((novel) => novel.categories.some((item) => item.categoryId === category.id));

  return (
    <main className="container mx-auto px-6 py-10 sm:px-8 lg:px-12">
      <SectionHeading title={category.name} description={category.description ?? "Explore stories in this category."} />
      {categoryNovels.length === 0 ? (
        <div className="mt-10">
          <p className="rounded-[2rem] border border-slate-200/80 bg-slate-50 p-10 text-center text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/80 dark:text-slate-300">No published novels found in this category yet.</p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {categoryNovels.map((novel) => (
            <NovelCard key={novel.id} novel={{ ...novel, authorName: novel.author.name ?? "Unknown", publisherName: novel.publisher.displayName, categoryName: category.name }} />
          ))}
        </div>
      )}
    </main>
  );
}
