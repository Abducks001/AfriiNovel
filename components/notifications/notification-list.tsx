"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { SectionHeading } from "@/components/ui/section-heading";
import { NotificationCard } from "@/components/notifications/notification-card";
import { NotificationActions } from "@/components/notifications/notification-actions";
import { EmptyState } from "@/components/ui/empty-state";
import type { JsonValue } from "@prisma/client/runtime/library";

type NotificationItem = {
  id: string;
  type: string;
  title: string | null;
  body: string | null;
  payload: JsonValue;
  status: string;
  createdAt: Date | string;
  novelId: string | null;
};

type NotificationListProps = {
  notifications: NotificationItem[];
  loading?: boolean;
  unreadCount?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  renderActions?: (notification: NotificationItem) => ReactNode;
  footer?: ReactNode;
};

export function NotificationList({
  notifications,
  loading = false,
  unreadCount = 0,
  emptyTitle = "No notifications yet",
  emptyDescription = "When you receive notifications, they will appear here.",
  renderActions,
  footer,
}: NotificationListProps) {
  const [items, setItems] = useState(notifications);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [currentUnreadCount, setCurrentUnreadCount] = useState(unreadCount);

  const markRead = async (id: string) => {
    setPendingId(id);
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (response.ok) {
      const item = items.find((entry) => entry.id === id);
      if (item?.status === "UNREAD") setCurrentUnreadCount((count) => Math.max(0, count - 1));
      setItems((current) => current.map((item) => item.id === id ? { ...item, status: "READ" } : item));
    }
    setPendingId(null);
  };

  const markAllRead = async () => {
    setPendingId("all");
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    if (response.ok) {
      setCurrentUnreadCount(0);
      setItems((current) => current.map((item) => ({ ...item, status: "READ" })));
    }
    setPendingId(null);
  };

  const deleteNotification = async (id: string) => {
    setPendingId(id);
    const response = await fetch(`/api/notifications?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (response.ok) {
      const item = items.find((entry) => entry.id === id);
      if (item?.status === "UNREAD") setCurrentUnreadCount((count) => Math.max(0, count - 1));
      setItems((current) => current.filter((item) => item.id !== id));
    }
    setPendingId(null);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <SectionHeading title="Notifications" description={currentUnreadCount > 0 ? `You have ${currentUnreadCount} unread notification${currentUnreadCount === 1 ? "" : "s"}.` : "All caught up."} />
        </div>
        <div className="flex items-center gap-3">
          {currentUnreadCount > 0 && (
            <button
              type="button"
              onClick={() => void markAllRead()}
              disabled={pendingId === "all"}
              className="inline-flex items-center rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-32 animate-pulse rounded-[2rem] border border-slate-200/80 bg-slate-100 dark:border-slate-800 dark:bg-slate-900" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="space-y-4">
          {items.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              actions={
                renderActions?.(notification) ?? (
                  <NotificationActions
                    notification={notification}
                    onMarkRead={(id) => void markRead(id)}
                    onDelete={(id) => void deleteNotification(id)}
                  />
                )
              }
            />
          ))}
        </div>
      )}

      {footer}
    </section>
  );
}
