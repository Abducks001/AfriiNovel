import type { ReactNode } from "react";
import Link from "next/link";

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto grid min-h-screen gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[300px_1fr] lg:px-8">
        <aside className="rounded-3xl border border-slate-700/80 bg-card p-6 shadow-lg shadow-black/20 backdrop-blur">
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Dashboard</p>
              <p className="mt-4 text-2xl font-semibold">Workspace</p>
            </div>
            <nav className="space-y-2 text-sm">
              <Link href="/dashboard/admin" className="block rounded-2xl px-4 py-3 text-muted transition hover:bg-slate-800 hover:text-hover">
                Admin panel
              </Link>
              <Link href="/dashboard/publisher" className="block rounded-2xl px-4 py-3 text-muted transition hover:bg-slate-800 hover:text-hover">
                Publisher studio
              </Link>
              <Link href="/dashboard/reader" className="block rounded-2xl px-4 py-3 text-muted transition hover:bg-slate-800 hover:text-hover">
                Reader library
              </Link>
              <Link href="/dashboard/notifications" className="block rounded-2xl px-4 py-3 text-muted transition hover:bg-slate-800 hover:text-hover">
                Notifications
              </Link>
            </nav>
          </div>
        </aside>
        <main className="rounded-3xl border border-slate-700/80 bg-card p-6 shadow-lg shadow-black/20 backdrop-blur">
          {children}
        </main>
      </div>
    </div>
  );
}
