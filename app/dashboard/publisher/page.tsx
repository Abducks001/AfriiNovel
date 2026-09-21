import { getCurrentSession } from "@/lib/auth";
import { getPublisherAnalytics, normalizeDateRange } from "@/lib/analytics";
import { PublisherAnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function PublisherDashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const session = await getCurrentSession();
  if (!session || session.role !== UserRole.PUBLISHER) return <p className="text-sm">Sign in as a publisher to view analytics.</p>;
  const range = normalizeDateRange((await searchParams).range);
  const data = await getPublisherAnalytics(session.userId, range);
  return <PublisherAnalyticsDashboard data={data} range={range} basePath="/dashboard/publisher" />;
}
