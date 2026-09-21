import React from 'react';
import { searchNovels } from '@/lib/db';
import Link from 'next/link';
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Search", description: "Search AfriiNovel novels by title, author, publisher, category, and tag.", robots: { index: false, follow: true } };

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