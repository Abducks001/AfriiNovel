function timeAgo(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
}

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

type NotificationActionsProps = {
  notification: NotificationItem;
  onMarkRead?: (id: string) => void;
  onDelete?: (id: string) => void;
};

export function NotificationActions({ notification, onMarkRead, onDelete }: NotificationActionsProps) {
  return (
    <div className="flex items-center gap-2">
      {notification.status === "UNREAD" && (
        <button
          type="button"
          onClick={() => onMarkRead?.(notification.id)}
          className="inline-flex items-center rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          Mark read
        </button>
      )}
      <button
        type="button"
        onClick={() => onDelete?.(notification.id)}
        className="inline-flex items-center rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/40"
      >
        Delete
      </button>
    </div>
  );
}

type NotificationMetaProps = {
  notification: NotificationItem;
};

export function NotificationMeta({ notification }: NotificationMetaProps) {
  return (
    <div className="mt-2 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
      <span>{timeAgo(notification.createdAt)}</span>
      <span className="rounded-full border border-slate-200 px-2 py-0.5 dark:border-slate-700">{notification.type.replace(/_/g, " ")}</span>
      {notification.status === "UNREAD" && (
        <span className="rounded-full bg-slate-900 px-2 py-0.5 text-slate-100 dark:bg-slate-100 dark:text-slate-900">Unread</span>
      )}
    </div>
  );
}
