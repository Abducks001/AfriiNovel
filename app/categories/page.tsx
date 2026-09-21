export const dynamic = "force-dynamic";
import { getCategories, safeDbCall } from "@/lib/db";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Categories", description: "Explore AfriiNovel stories by genre, mood, and theme.", alternates: { canonical: "/categories" } };

export default async function CategoriesPage() {
  const categories = await safeDbCall(() => getCategories(), []);

  return (
    <main className="container mx-auto px-6 py-10 sm:px-8 lg:px-12">
      <SectionHeading title="Categories" description="Explore stories by mood, genre, and theme." />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link key={category.id} href={`/categories/${category.slug}`} className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800/80 dark:bg-slate-950/90">
            <p className="text-xl font-semibold text-slate-950 dark:text-white">{category.name}</p>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{category.description ?? "Browse this collection of stories."}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
