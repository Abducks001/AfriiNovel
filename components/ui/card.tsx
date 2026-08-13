import type { ReactNode } from "react";

export function Card({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 transition hover:-translate-y-1 dark:border-slate-800/80 dark:bg-slate-950/80 dark:shadow-slate-950/20">
      <div className="space-y-3">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">{title}</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">{description}</h3>
        </div>
        <div className="text-sm leading-6 text-slate-600 dark:text-slate-300">{children}</div>
      </div>
    </div>
  );
}
