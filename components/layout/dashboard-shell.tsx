import type { ReactNode } from "react";
import Link from "next/link";

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="container mx-auto grid min-h-screen gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[300px_1fr] lg:px-8">
        <aside className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/80 dark:shadow-slate-950/20">
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Dashboard</p>
              <p className="mt-4 text-2xl font-semibold">Workspace</p>
            </div>
            <nav className="space-y-2 text-sm">
              <Link href="/dashboard/admin" className="block rounded-2xl px-4 py-3 text-slate-700 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
                Admin panel
              </Link>
              <Link href="/dashboard/publisher" className="block rounded-2xl px-4 py-3 text-slate-700 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
                Publisher studio
              </Link>
              <Link href="/dashboard/reader" className="block rounded-2xl px-4 py-3 text-slate-700 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
                Reader library
              </Link>
            </nav>
          </div>
        </aside>
        <main className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-900/5 backdrop-blur dark:border-slate-800/80 dark:bg-slate-950/80 dark:shadow-slate-950/20">
          {children}
        </main>
      </div>
    </div>
  );
}
