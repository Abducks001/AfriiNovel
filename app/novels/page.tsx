export const dynamic = "force-dynamic";
import { getPublishedNovels, getCategories, getTags, safeDbCall } from "@/lib/db";
import { SectionHeading } from "@/components/ui/section-heading";
import { NovelCard } from "@/components/ui/novel-card";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Novels", description: "Browse published novels and discover your next favorite story on AfriiNovel.", alternates: { canonical: "/novels" } };

export default async function NovelsPage() {
  const novels = await safeDbCall(() => getPublishedNovels(), []);
  const categories = await safeDbCall(() => getCategories(), []);
  const tags = await safeDbCall(() => getTags(), []);

  return (
    <main className="container mx-auto px-6 py-10 sm:px-8 lg:px-12">
      <SectionHeading title="Novels" description="Browse all published novels and discover your next favorite story." />

      <section className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {novels.map((novel) => (
          <NovelCard
            key={novel.id}
            novel={{
              ...novel,
              authorName: novel.author.name ?? "Unknown",
              publisherName: novel.publisher.displayName,
              categoryName: novel.categories[0]?.category.name ?? "General",
            }}
          />
        ))}
      </section>

      <aside className="mt-14 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Popular categories</h2>
          <div className="mt-4 grid gap-3">
            {categories.map((category) => (
              <div key={category.id} className="rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-700 dark:border-slate-800/80 dark:bg-slate-900/80 dark:text-slate-200">
                {category.name}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Popular tags</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {tags.map((tag) => (
              <span key={tag.id} className="rounded-full border border-slate-200/80 bg-slate-50 px-4 py-2 text-sm text-slate-700 dark:border-slate-800/80 dark:bg-slate-900/80 dark:text-slate-200">
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}
