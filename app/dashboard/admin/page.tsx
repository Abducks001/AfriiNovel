import { getAdminAnalytics, normalizeDateRange } from "@/lib/analytics";
import { AdminAnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { getCurrentSession } from "@/lib/auth";
import { UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const session = await getCurrentSession();
  if (!session || session.role !== UserRole.ADMIN) return <p className="text-sm">Sign in as an admin to view analytics.</p>;
  const range = normalizeDateRange((await searchParams).range);
  const data = await getAdminAnalytics(range);
  return <AdminAnalyticsDashboard data={data} range={range} basePath="/dashboard/admin" />;
}
