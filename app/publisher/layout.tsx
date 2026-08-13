import type { ReactNode } from "react";
import Link from "next/link";

export default function PublisherLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Publisher Dashboard</h1>
          <nav className="space-x-3 text-sm">
            <Link href="/publisher">Overview</Link>
            <Link href="/publisher/novels">Novels</Link>
            <Link href="/publisher/analytics">Analytics</Link>
            <Link href="/publisher/profile">Profile</Link>
          </nav>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}
