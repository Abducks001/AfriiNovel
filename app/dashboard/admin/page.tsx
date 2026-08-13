export default function AdminDashboardPage() {
  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Admin dashboard</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Platform management</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Monitor users, review publishers, and maintain platform settings from a secure admin workspace.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">User analytics</p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Track sign-ups, activity, and role distribution across the platform.</p>
        </div>
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">Publisher review</p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Manage publisher accounts, publications, and approval flows.</p>
        </div>
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">Content moderation</p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Oversee novel listings, chapters, and platform policy compliance.</p>
        </div>
      </div>
    </section>
  );
}
