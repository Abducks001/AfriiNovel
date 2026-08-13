import { getCurrentSession } from "@/lib/auth";
import { getNotificationsForUser } from "@/lib/db";
import { SectionHeading } from "@/components/ui/section-heading";

export default async function DashboardNotificationsPage() {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm text-slate-600 dark:text-slate-300">Sign in to see your notifications.</p>;

  const notifications = await getNotificationsForUser(session.userId);

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Notifications</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Recent alerts</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">All of your account messages, review alerts, and reading updates.</p>
      </div>

      {notifications.length === 0 ? (
        <p className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 text-sm text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/90 dark:text-slate-300">No notifications yet.</p>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <div key={notification.id} className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
              <p className="text-sm font-semibold text-slate-950 dark:text-white">{notification.type.replace(/_/g, " ")}</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{JSON.stringify(notification.payload)}</p>
              <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{new Date(notification.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
