export default function PublisherDashboardPage() {
  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Publisher studio</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Manage your novels</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Upload stories, organize chapters, and track reader engagement from a powerful publisher workspace.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">My novels</p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Quickly access your active publications and their progress.</p>
        </div>
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">Chapter editor</p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Prepare new chapters with rich text and chapter metadata.</p>
        </div>
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">Audience insights</p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Monitor reader engagement, comments, and story performance.</p>
        </div>
      </div>
    </section>
  );
}
