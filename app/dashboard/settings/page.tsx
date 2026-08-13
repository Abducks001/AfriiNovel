import { getCurrentSession } from "@/lib/auth";
import { getReaderProfile } from "@/lib/db";
import { SectionHeading } from "@/components/ui/section-heading";

export default async function DashboardSettingsPage() {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm text-slate-600 dark:text-slate-300">Sign in to update your settings.</p>;

  const profile = await getReaderProfile(session.userId);
  if (!profile) return <p className="text-sm text-slate-600 dark:text-slate-300">Profile not found.</p>;

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Settings</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Reader account settings</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Manage account preferences, display options, and notification controls.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Email</p>
          <p className="mt-4 text-base text-slate-950 dark:text-white">{profile.email}</p>
        </div>

        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Display name</p>
          <p className="mt-4 text-base text-slate-950 dark:text-white">{profile.name ?? "Not set"}</p>
        </div>
      </div>

      <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Notification settings</p>
        <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">Use account settings in the demo to plan how your reader alerts and updates are delivered.</p>
      </div>
    </section>
  );
}
