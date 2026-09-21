import type { ReactNode } from "react";

export function Card({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="rounded-[2rem] border border-slate-700/80 bg-card p-6 shadow-lg shadow-black/20 transition hover:-translate-y-1">
      <div className="space-y-3">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-muted">{title}</p>
          <h3 className="mt-2 text-xl font-semibold text-foreground">{description}</h3>
        </div>
        <div className="text-sm leading-6 text-muted">{children}</div>
      </div>
    </div>
  );
}
