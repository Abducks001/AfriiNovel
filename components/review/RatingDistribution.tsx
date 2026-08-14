import React from "react";

type RatingDistributionProps = {
  distribution: Record<string, number>;
  total: number;
  totalRatings?: number;
  averageRating?: number;
};

export default function RatingDistribution({ distribution, total, totalRatings, averageRating }: RatingDistributionProps) {
  const keys = [5, 4, 3, 2, 1];
  const avg = averageRating ?? 0;
  // The distribution bars show the share of *ratings*, which can be higher
  // than the number of written reviews (users can rate without reviewing).
  const distributionTotal = totalRatings ?? total;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 dark:border-slate-800/80 dark:bg-slate-900/60">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Rating breakdown</h3>

      <div className="mt-3 flex items-end gap-2">
        <span className="text-4xl font-bold text-slate-900 dark:text-white">{avg ? avg.toFixed(1) : "—"}</span>
        <div className="pb-1">
          <div className="text-sm text-amber-500">★★★★★</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">{total} review{total !== 1 ? "s" : ""}</div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {keys.map((k) => {
          const count = distribution?.[k.toString()] ?? 0;
          const pct = distributionTotal > 0 ? Math.round((count / distributionTotal) * 100) : 0;
          return (
            <div key={k} className="flex items-center gap-2">
              <div className="w-8 shrink-0 text-xs font-medium text-slate-600 dark:text-slate-300">{k}★</div>
              <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-500"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${k} star: ${pct}%`}
                />
              </div>
              <div className="w-10 shrink-0 text-right text-xs text-slate-500 dark:text-slate-400">{count}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}