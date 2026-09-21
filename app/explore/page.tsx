export const dynamic = "force-dynamic";
import Link from "next/link";
import { getCategories, getPublicNovels, safeDbCall } from "@/lib/db";
import { NovelCard } from "@/components/ui/novel-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Explore", description: "Explore public AfriiNovel releases by category, popularity, and rating.", alternates: { canonical: "/explore" } };

const sortLabels: Record<string, string> = {
  recent: "Newest",
  popular: "Most popular",
  rating: "Top rated",
};

export default async function ExplorePage({ searchParams }: { searchParams?: { q?: string; category?: string; sort?: string; page?: string } }) {
  const query = searchParams?.q?.trim();
  const category = searchParams?.category;
  const sort = searchParams?.sort;
  const page = searchParams?.page ? Number(searchParams.page) : 1;
  const pageSize = 12;

  const [categories, novelsData] = await Promise.all([
    safeDbCall(() => getCategories(), []),
    safeDbCall(() => getPublicNovels({ query, categorySlug: category, sort, page, pageSize }), { novels: [], total: 0, page, pageSize }),
  ]);

  const featuredTitle = query ? `Search results for “${query}”` : "Explore novels";
  const resultCount = novelsData.total;

  return (
    <main className="container mx-auto px-6 py-10 sm:px-8 lg:px-12">
      <SectionHeading title={featuredTitle} description="Filter and browse public novel releases across categories and popularity." />

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
            <p>{resultCount} result{resultCount === 1 ? "" : "s"}</p>
            {category && <p className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 dark:border-slate-800/80 dark:bg-slate-900/80">Category: {category}</p>}
            {sort && <p className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 dark:border-slate-800/80 dark:bg-slate-900/80">Sort: {sortLabels[sort] ?? sort}</p>}
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {novelsData.novels.length > 0 ? (
              novelsData.novels.map((novel) => (
                <NovelCard
                  key={novel.id}
                  novel={{
                    ...novel,
                    authorName: novel.author.name ?? "Unknown",
                    publisherName: novel.publisher.displayName,
                    categoryName: novel.categories[0]?.category.name ?? "General",
                  }}
                />
              ))
            ) : (
              <EmptyState
                title="No novels found"
                description="Try a different search term, category, or sort order to discover more stories."
              />
            )}
          </div>

          {novelsData.total > pageSize && (
            <div className="flex flex-wrap items-center justify-center gap-3 py-6">
              {page > 1 && (
                <Link
                  href={`/explore?${new URLSearchParams({ ...Object.fromEntries(Object.entries(searchParams ?? {}).filter(([key]) => key !== "page")), page: String(page - 1) }).toString()}`}
                  className="rounded-full border border-slate-200/80 bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900"
                >
                  Previous
                </Link>
              )}
              {page * pageSize < novelsData.total && (
                <Link
                  href={`/explore?${new URLSearchParams({ ...Object.fromEntries(Object.entries(searchParams ?? {}).filter(([key]) => key !== "page")), page: String(page + 1) }).toString()}`}
                  className="rounded-full border border-slate-200/80 bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Sort by</h2>
            <div className="mt-4 grid gap-3">
              {Object.entries(sortLabels).map(([value, label]) => (
                <Link
                  key={value}
                  href={`/explore?${new URLSearchParams({ ...Object.fromEntries(Object.entries(searchParams ?? {}).filter(([key]) => key !== "sort" && key !== "page")), sort: value }).toString()}`}
                  className="rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-800/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {label}
                </Link>
              ))}
              <Link
                href={`/explore?${new URLSearchParams({ ...Object.fromEntries(Object.entries(searchParams ?? {}).filter(([key]) => key !== "sort" && key !== "page")) }).toString()}`}
                className="rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-800/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Default
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Categories</h2>
            <div className="mt-4 grid gap-3">
              <Link
                href="/explore"
                className="rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-800/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                All categories
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/explore?${new URLSearchParams({ ...Object.fromEntries(Object.entries(searchParams ?? {}).filter(([key]) => key !== "category" && key !== "page")), category: category.slug }).toString()}`}
                  className="rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-800/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
