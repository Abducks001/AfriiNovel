import Link from "next/link";
import { NotificationIcon } from "@/components/notifications/notification-icon";
import { NotificationMeta } from "@/components/notifications/notification-actions";
import { getNotificationTypeConfig } from "@/lib/notification-types";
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

type NotificationCardProps = {
  notification: NotificationItem;
  actions?: React.ReactNode;
};

export function NotificationCard({ notification, actions }: NotificationCardProps) {
  const config = getNotificationTypeConfig(notification.type);
  const href = notification.novelId ? `/novels/${notification.novelId}` : "#";

  return (
    <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 transition hover:-translate-y-1 dark:border-slate-800/80 dark:bg-slate-950/90">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link href={href} className="mt-1">
            <NotificationIcon type={notification.type} />
          </Link>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-950 dark:text-white">{notification.title ?? config.label}</p>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{notification.body ?? config.description}</p>
            <NotificationMeta notification={notification} />
          </div>
        </div>
        {actions}
      </div>
    </div>
  );
}
