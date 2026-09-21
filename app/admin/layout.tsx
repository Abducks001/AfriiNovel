import type { ReactNode } from "react";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false, noarchive: true } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getCurrentSession();
  if (!session || session.role !== 'ADMIN') return <div className="p-6">Access denied</div>;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          <nav className="space-x-3 text-sm">
            <Link href="/admin">Overview</Link>
            <Link href="/admin/users">Users</Link>
            <Link href="/admin/publishers">Publishers</Link>
            <Link href="/admin/novels">Novels</Link>
            <Link href="/admin/categories">Categories</Link>
            <Link href="/admin/reports">Reports</Link>
            <Link href="/admin/reviews">Reviews</Link>
            <Link href="/admin/analytics">Analytics</Link>
            <Link href="/admin/notifications">Notifications</Link>
            <Link href="/admin/settings">Settings</Link>
          </nav>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}
