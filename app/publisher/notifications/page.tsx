import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth";
import { getUnreadNotificationCount, getNotificationsForUser } from "@/lib/db";
import { NotificationList } from "@/components/notifications/notification-list";
import { NotificationFilters } from "@/components/notifications/notification-filters";
import type { NotificationType } from "@prisma/client";

export const dynamic = "force-dynamic";

const TYPE_FILTERS: Record<string, NotificationType[]> = {
  chapter: ["NEW_CHAPTER"],
  novel: ["NOVEL_APPROVED", "NOVEL_REJECTED"],
  review: ["REVIEW_ACTIVITY", "NEW_REVIEW"],
  system: ["SYSTEM_ANNOUNCEMENT"],
};

export default async function PublisherNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getCurrentSession();
  if (!session || session.role !== "PUBLISHER") {
    return (
      <section className="space-y-6">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Publisher notifications</p>
        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">Sign in as a publisher to view these notifications.</p>
      </section>
    );
  }

  const params = await searchParams;
  const filter = (params.filter as string) ?? "all";
  const status = filter === "unread" ? "UNREAD" : filter === "read" ? "READ" : undefined;
  const allowedTypes = TYPE_FILTERS[filter];

  const [unreadCount, notifications] = await Promise.all([
    getUnreadNotificationCount(session.userId),
    getNotificationsForUser(session.userId).then((rows) => {
      let filtered = rows;
      if (status) filtered = filtered.filter((row) => row.status === status);
      if (allowedTypes) filtered = filtered.filter((row) => allowedTypes.includes(row.type));
      return filtered.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        body: n.body,
        payload: n.payload,
        status: n.status,
        createdAt: n.createdAt,
        novelId: n.novelId,
      }));
    }),
  ]);

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Publisher notifications</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Publisher alerts</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Review updates about your novels, chapters, reviews, and account status.</p>
      </div>

      <NotificationFilters activeFilter={filter} />

      <Suspense fallback={<div className="space-y-4">Loading notifications...</div>}>
        <NotificationList
          notifications={notifications}
          unreadCount={unreadCount}
          emptyTitle="No publisher notifications yet"
          emptyDescription="You will see updates about your novels, chapters, and reviews here."
        />
      </Suspense>
    </section>
  );
}
