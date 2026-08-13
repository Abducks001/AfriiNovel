import { getCurrentSession } from "@/lib/auth";
import { getReaderProfile } from "@/lib/db";
import { SectionHeading } from "@/components/ui/section-heading";

export default async function DashboardProfilePage() {
  const session = await getCurrentSession();
  if (!session) return <p className="text-sm text-slate-600 dark:text-slate-300">Sign in to view your profile.</p>;

  const profile = await getReaderProfile(session.userId);
  if (!profile) return <p className="text-sm text-slate-600 dark:text-slate-300">Profile not found.</p>;

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Profile</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Your reader profile</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Manage your account details, reading score, saved lists, and member activity.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">About you</p>
          <p className="mt-4 text-xl font-semibold text-slate-950 dark:text-white">{profile.name ?? profile.email}</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{profile.bio ?? "Reader at Afrii Novel"}</p>
        </div>

        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Stats</p>
          <dl className="mt-4 grid gap-3">
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-slate-500">Bookmarks</dt>
              <dd className="mt-1 text-lg font-semibold text-slate-950 dark:text-white">{profile.bookmarksCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-slate-500">History entries</dt>
              <dd className="mt-1 text-lg font-semibold text-slate-950 dark:text-white">{profile.historyCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-slate-500">Following</dt>
              <dd className="mt-1 text-lg font-semibold text-slate-950 dark:text-white">{profile.followsCount}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
