import type { ReactNode } from "react";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { UserRole } from "@prisma/client";
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false, noarchive: true } };

export default async function PublisherLayout({ children }: { children: ReactNode }) {
  const session = await getCurrentSession();
  if (!session || (session.role !== UserRole.PUBLISHER && session.role !== UserRole.ADMIN)) return <div className="p-6">Access denied</div>;
  return (
    <div className="min-h-screen bg-background text-foreground">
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
