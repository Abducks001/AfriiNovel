export const dynamic = "force-dynamic";
import Link from "next/link";
import { getFeaturedNovels, getTrendingNovels, getRecentNovels, getPopularCategories, getTopPublishers, safeDbCall } from "@/lib/db";
import { NovelCard } from "@/components/ui/novel-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { SiteFooter } from "@/components/layout/site-footer";

type PublicNovel = Awaited<ReturnType<typeof getFeaturedNovels>>[number];
type CategoryItem = Awaited<ReturnType<typeof getPopularCategories>>[number];
type PublisherItem = Awaited<ReturnType<typeof getTopPublishers>>[number];

export default async function HomePage() {
  const featured: PublicNovel[] = await safeDbCall(() => getFeaturedNovels(), []);
  const trending: PublicNovel[] = await safeDbCall(() => getTrendingNovels(), []);
  const recent: PublicNovel[] = await safeDbCall(() => getRecentNovels(), []);
  const categories: CategoryItem[] = await safeDbCall(() => getPopularCategories(), []);
  const publishers: PublisherItem[] = await safeDbCall(() => getTopPublishers(), []);

  return (
    <main className="bg-background text-foreground">
      <section className="container mx-auto px-6 py-20 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-700 bg-card px-4 py-2 text-sm text-muted shadow-sm shadow-black/20">
              Premium reading for modern fiction.
            </div>
            <div className="space-y-6">
              <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
                Discover your next favorite novel on AfriiNovel.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted">
                Browse curated stories, follow top publishers, and keep reading with intelligent recommendations.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/auth/sign-in" className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-hover">
                  Sign in with OTP
                </Link>
                <Link href="/explore" className="inline-flex items-center justify-center rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-hover">
                  Explore novels
                </Link>
                <Link href="/auth/sign-up" className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-card px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-slate-800">
                  Publish your story
                </Link>
              </div>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] border border-slate-700/80 bg-card p-8 shadow-2xl shadow-black/30">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#2563EB] opacity-90" />
            <div className="relative grid gap-6 text-white">
              <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-950/40">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-300">Trusted stories</p>
                <h2 className="mt-4 text-3xl font-semibold">Start reading premium serialized novels.</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  Discover new releases and curated collections for any mood.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {featured.slice(0, 4).map((novel) => (
                  <div key={novel.id} className="rounded-[1.75rem] border border-white/10 bg-slate-900/70 p-5 shadow-lg shadow-slate-950/40">
                    <div className="h-40 rounded-[1.5rem] bg-gradient-to-br from-fuchsia-500 via-pink-500 to-orange-400" />
                    <div className="mt-4 space-y-2">
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{novel.title}</p>
                      <h3 className="text-lg font-semibold text-white">{novel.author.name}</h3>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <section className="mt-20">
          <SectionHeading title="Featured novels" description="Top-rated stories chosen by readers and publishers." />
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((novel) => (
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
          </div>
        </section>

        <section className="mt-20">
          <SectionHeading title="Trending novels" description="Currently most popular with readers." />
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {trending.map((novel) => (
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
          </div>
        </section>

        <section className="mt-20">
          <SectionHeading title="Recently published" description="Freshly released novels to start reading now." />
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {recent.map((novel) => (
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
          </div>
        </section>

        <section className="mt-20 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-8 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <SectionHeading title="Popular categories" description="Browse the most-read categories." />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-4 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-800/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <p className="font-semibold">{category.name}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{category.description ?? "Explore this category"}</p>
                </Link>
              ))}
            </div>
          </div>
          <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-8 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <SectionHeading title="Top publishers" description="Follow creators who publish the best stories." />
            <div className="mt-6 grid gap-3">
              {publishers.map((publisher) => (
                <Link
                  key={publisher.id}
                  href={`/publishers/${publisher.userId}`}
                  className="rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-4 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-800/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <p className="font-semibold">{publisher.displayName}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{publisher.novels.length} published novels</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-20 rounded-[2rem] border border-slate-200/80 bg-slate-950/90 p-10 text-white shadow-lg shadow-slate-950/20 dark:border-slate-800/80">
          <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Publish with AfriiNovel</p>
              <h2 className="mt-4 text-3xl font-semibold">Share your novels with a passionate audience.</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
                Create, manage, and publish stories in a platform built for modern digital publishing.
              </p>
            </div>
            <Link href="/auth/sign-up" className="inline-flex h-14 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-slate-950 transition hover:bg-slate-100">
              Start publishing
            </Link>
          </div>
        </section>
      </section>
      <SiteFooter />
    </main>
  );
 }

