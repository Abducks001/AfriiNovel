export default function Loading() {
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <div className="inline-flex animate-pulse items-center justify-center rounded-3xl border border-border/80 bg-muted px-8 py-10 text-center shadow-lg shadow-slate-900/5">
        <div>
          <p className="text-lg font-semibold text-foreground">Loading AfriiNovel…</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">A premium reading experience is being prepared.</p>
        </div>
      </div>
    </div>
  );
}
