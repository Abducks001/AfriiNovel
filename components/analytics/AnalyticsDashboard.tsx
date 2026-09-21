import Link from "next/link";
import type { AdminAnalytics, DateRange, PublisherAnalytics } from "@/lib/analytics";

export const RANGE_LABELS: Record<DateRange, string> = { "7": "7 days", "30": "30 days", "90": "90 days", "365": "1 year", all: "All time" };

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>;
}

function Bars({ title, items, valueLabel }: { title: string; items: Array<{ label: string; value: number }>; valueLabel: string }) {
  const max = Math.max(...items.map((item) => item.value), 1);
  return <section className="rounded border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900" aria-label={title}>
    <h2 className="font-semibold">{title}</h2>
    <div className="mt-4 space-y-3">
      {items.length === 0 ? <p className="text-sm text-slate-500">No data for this period.</p> : items.map((item) => <div key={item.label}>
        <div className="flex justify-between gap-4 text-sm"><span className="truncate">{item.label}</span><span className="font-semibold">{item.value.toLocaleString()} <span className="sr-only">{valueLabel}</span></span></div>
        <div className="mt-1 h-2 rounded bg-slate-100 dark:bg-slate-800"><div className="h-2 rounded bg-emerald-600" style={{ width: `${Math.max((item.value / max) * 100, item.value ? 3 : 0)}%` }} aria-hidden="true" /></div>
      </div>)}
    </div>
  </section>;
}

function DateFilter({ range, basePath }: { range: DateRange; basePath: string }) {
  return <nav aria-label="Analytics date range" className="flex flex-wrap gap-2">{(Object.keys(RANGE_LABELS) as DateRange[]).map((key) => <Link key={key} href={`${basePath}?range=${key}`} aria-current={key === range ? "page" : undefined} className={`rounded border px-3 py-2 text-sm ${key === range ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>{RANGE_LABELS[key]}</Link>)}</nav>;
}

export function PublisherAnalyticsDashboard({ data, range, basePath }: { data: PublisherAnalytics; range: DateRange; basePath: string }) {
  return <div className="space-y-6"><div><p className="text-sm uppercase tracking-[0.2em] text-slate-500">Publisher analytics</p><h1 className="mt-2 text-3xl font-semibold">Reader engagement</h1><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Aggregated performance for your novels.</p></div><DateFilter range={range} basePath={basePath} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Total novel views" value={data.totalViews.toLocaleString()} /><Metric label="Chapter views" value={data.chapters.reduce((sum, item) => sum + item.views, 0).toLocaleString()} /><Metric label="Reading completion" value={`${data.completion}%`} /><Metric label="Followers gained" value={data.followers.reduce((sum, item) => sum + item.followers, 0).toLocaleString()} /></div>
    <div className="grid gap-6 lg:grid-cols-2"><Bars title="Views per novel" valueLabel="views" items={data.novels.map((item) => ({ label: item.title, value: item.views }))} /><Bars title="Chapter views" valueLabel="views" items={data.chapters.map((item) => ({ label: item.title, value: item.views }))} /><Bars title="Audience actions" valueLabel="actions" items={[{ label: "Ratings", value: data.ratings }, { label: "Reviews", value: data.reviews }, { label: "Bookmarks", value: data.bookmarks }]} /><Bars title="Follower growth" valueLabel="new followers" items={data.followers.map((item) => ({ label: item.day, value: item.followers }))} /></div>
  </div>;
}

export function AdminAnalyticsDashboard({ data, range, basePath }: { data: AdminAnalytics; range: DateRange; basePath: string }) {
  return <div className="space-y-6"><div><p className="text-sm uppercase tracking-[0.2em] text-slate-500">Admin analytics</p><h1 className="mt-2 text-3xl font-semibold">Platform health</h1><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Aggregated usage and growth across the platform.</p></div><DateFilter range={range} basePath={basePath} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"><Metric label="Total users" value={data.totalUsers.toLocaleString()} /><Metric label="Active users" value={data.activeUsers.toLocaleString()} /><Metric label="New users" value={data.newUsers.toLocaleString()} /><Metric label="Publishers" value={data.publishers.toLocaleString()} /><Metric label="Total views" value={data.totalViews.toLocaleString()} /></div><div className="grid gap-4 sm:grid-cols-2"><Metric label="Novels" value={data.novels.toLocaleString()} /><Metric label="Chapters" value={data.chapters.toLocaleString()} /></div><div className="grid gap-6 lg:grid-cols-2"><Bars title="Popular novels" valueLabel="lifetime views" items={data.popularNovels.map((item) => ({ label: item.title, value: item.views }))} /><Bars title="Popular categories" valueLabel="novels" items={data.popularCategories.map((item) => ({ label: item.name, value: item._count.novels }))} /><Bars title="User growth" valueLabel="new users" items={data.userGrowth.map((item) => ({ label: item.day, value: item.users }))} /></div></div>;
}