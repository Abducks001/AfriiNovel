import Link from "next/link";
import type { Novel } from "@prisma/client";

const statusLabel = (status: Novel["status"]) => {
  switch (status) {
    case "DRAFT":
      return "Draft";
    case "PENDING_REVIEW":
      return "Pending review";
    case "PUBLISHED":
      return "Published";
    case "REJECTED":
      return "Rejected";
    case "ARCHIVED":
      return "Archived";
    default:
      return "Unknown";
  }
};

export function NovelCard({ novel }: { novel: Novel & { authorName: string; publisherName: string; categoryName?: string } }) {
  return (
    <Link href={`/novels/${novel.slug}`} className="group block overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/90 shadow-sm shadow-slate-900/5 transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800/80 dark:bg-slate-950/90 dark:shadow-slate-950/20">
      <div className="relative h-72 w-full bg-slate-200 dark:bg-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.16),_transparent_40%)]" />
        <img src={novel.coverImageUrl ?? "/placeholder-cover.jpg"} alt={novel.title} className="h-full w-full object-cover" />
      </div>
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
          <span>{statusLabel(novel.status)}</span>
          <span>{novel.publicationStatus.toLowerCase()}</span>
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-slate-950 dark:text-white">{novel.title}</h3>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{novel.authorName}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <span>{novel.categoryName ?? "General"}</span>
          <span>•</span>
          <span>{novel.views} views</span>
        </div>
      </div>
    </Link>
  );
}
