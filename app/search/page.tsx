import React from 'react';
import { searchNovels } from '@/lib/db';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function SearchPage({ searchParams }: { searchParams?: { [key: string]: string | undefined } }) {
  const q = (searchParams?.q as string) ?? '';
  const page = parseInt((searchParams?.page as string) ?? '1') || 1;
  const pageSize = parseInt((searchParams?.pageSize as string) ?? '12') || 12;
  const categoryId = searchParams?.category ?? undefined;
  const minRating = searchParams?.rating ? parseFloat(searchParams.rating) : undefined;
  const language = searchParams?.language ?? undefined;
  const sort = (searchParams?.sort as any) ?? 'newest';

  const { total, results } = await searchNovels({ q: q || undefined, categoryId, minRating, language, sort, page, pageSize });

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function buildQuery(overrides: Record<string, any> = {}) {
    const params = new URLSearchParams();
    if ((overrides.q ?? q)) params.set('q', overrides.q ?? q);
    if ((overrides.page ?? page)) params.set('page', String(overrides.page ?? page));
    if ((overrides.pageSize ?? pageSize)) params.set('pageSize', String(overrides.pageSize ?? pageSize));
    if ((overrides.category ?? categoryId)) params.set('category', overrides.category ?? categoryId!);
    if ((overrides.rating ?? minRating) !== undefined) params.set('rating', String(overrides.rating ?? minRating));
    if ((overrides.language ?? language)) params.set('language', overrides.language ?? language!);
    if ((overrides.sort ?? sort)) params.set('sort', overrides.sort ?? sort);
    return '?' + params.toString();
  }

  return (
    <main className="p-4">
      <h1 className="text-2xl font-semibold">Search novels</h1>
      <form method="get" className="mt-4 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search by title, author, publisher, tag or category" className="flex-1 border rounded p-2" />
        <button className="bg-blue-600 text-white px-4 rounded">Search</button>
      </form>

      <div className="mt-4 flex flex-col md:flex-row gap-4">
        <aside className="w-full md:w-64">
          <div className="bg-white p-3 rounded shadow">
            <h3 className="font-medium">Filters</h3>
            <form method="get" className="mt-2 space-y-2">
              <input type="hidden" name="q" value={q} />
              <div>
                <label className="text-sm">Category</label>
                <input name="category" defaultValue={categoryId ?? ''} className="w-full border p-1" />
              </div>
              <div>
                <label className="text-sm">Min rating</label>
                <input name="rating" defaultValue={minRating ?? ''} type="number" step="0.1" min="0" max="5" className="w-full border p-1" />
              </div>
              <div>
                <label className="text-sm">Language</label>
                <input name="language" defaultValue={language ?? ''} className="w-full border p-1" />
              </div>
              <div>
                <label className="text-sm">Sort</label>
                <select name="sort" defaultValue={sort} className="w-full border p-1">
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="most_viewed">Most viewed</option>
                  <option value="highest_rated">Highest rated</option>
                  <option value="alphabetical">A → Z</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button className="bg-blue-600 text-white px-3 py-1 rounded">Apply</button>
                <a href="/search" className="px-3 py-1 border rounded">Clear</a>
              </div>
            </form>
          </div>
        </aside>

        <section className="flex-1">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{total} results</p>
            <div className="text-sm">Showing page {page} of {totalPages}</div>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.length === 0 && (
              <div className="col-span-full p-6 text-center border rounded">
                <p className="text-lg">No results</p>
                <p className="text-sm mt-2">Try different keywords or clear filters.</p>
              </div>
            )}

            {results.map((n: any) => (
              <article key={n.id} className="border rounded overflow-hidden">
                <Link href={`/novels/${n.slug}`} className="block">
                  <div className="h-40 bg-gray-100" style={{ backgroundImage: n.coverImageUrl ? `url(${n.coverImageUrl})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                </Link>
                <div className="p-3">
                  <Link href={`/novels/${n.slug}`} className="font-semibold text-lg">{n.title}</Link>
                  <div className="text-sm text-gray-600">by {n.author?.name ?? 'Unknown'} · {n.publisher?.displayName ?? 'Independent'}</div>
                  <div className="mt-2 text-sm">Rating: {Number(n.averageRating).toFixed(1)} · Views: {n.views}</div>
                  <div className="mt-2 text-xs text-gray-500">{n.categories?.map((c: any) => c.category?.name).filter(Boolean).join(', ')}</div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }).map((_, i) => {
              const p = i + 1;
              return (
                <Link key={p} href={buildQuery({ page: p })} className={`px-3 py-1 border rounded ${p === page ? 'bg-blue-600 text-white' : ''}`}>
                  {p}
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
export const dynamic = "force-dynamic";
import Link from "next/link";
import { getCategories, getPublicNovels } from "@/lib/db";
import { NovelCard } from "@/components/ui/novel-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";

export default async function SearchPage({ searchParams }: { searchParams?: { q?: string; category?: string; sort?: string; page?: string } }) {
  const query = searchParams?.q?.trim() ?? "";
  const category = searchParams?.category;
  const sort = searchParams?.sort;
  const page = searchParams?.page ? Number(searchParams.page) : 1;
  const pageSize = 12;

  const [categories, novelsData] = await Promise.all([
    getCategories(),
    getPublicNovels({ query: query || undefined, categorySlug: category, sort, page, pageSize }),
  ]);

  return (
    <main className="container mx-auto px-6 py-10 sm:px-8 lg:px-12">
      <SectionHeading title="Search novels" description="Search by title, description, category, or tag." />

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          {query ? (
            <div className="rounded-[2rem] border border-slate-200/80 bg-slate-50/90 p-6 dark:border-slate-800/80 dark:bg-slate-950/90">
              <p className="text-sm text-slate-500 dark:text-slate-400">Showing results for</p>
              <p className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">{query}</p>
            </div>
          ) : (
            <div className="rounded-[2rem] border border-slate-200/80 bg-slate-50/90 p-6 dark:border-slate-800/80 dark:bg-slate-950/90">
              <p className="text-sm text-slate-500 dark:text-slate-400">Enter a search query to discover novels by keyword, category, or tag.</p>
            </div>
          )}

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
                title={query ? "No matches found" : "No search query"}
                description={query ? "Try a different keyword or browse categories." : "Search terms appear in the URL as ?q=your+search."}
              />
            )}
          </div>

          {novelsData.total > pageSize && (
            <div className="flex flex-wrap items-center justify-center gap-3 py-6">
              {page > 1 && (
                <Link
                  href={`/search?${new URLSearchParams({ ...Object.fromEntries(Object.entries(searchParams ?? {}).filter(([key]) => key !== "page")), page: String(page - 1) }).toString()}`}
                  className="rounded-full border border-slate-200/80 bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900"
                >
                  Previous
                </Link>
              )}
              {page * pageSize < novelsData.total && (
                <Link
                  href={`/search?${new URLSearchParams({ ...Object.fromEntries(Object.entries(searchParams ?? {}).filter(([key]) => key !== "page")), page: String(page + 1) }).toString()}`}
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
            <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Popular categories</h2>
            <div className="mt-4 grid gap-3">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/search?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category.slug)}`}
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
