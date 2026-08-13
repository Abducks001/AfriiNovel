export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="grid min-h-[180px] place-items-center rounded-[2rem] border border-dashed border-slate-300/80 bg-slate-50/70 p-8 text-center text-slate-500 dark:border-slate-700/90 dark:bg-slate-950/70 dark:text-slate-300">
      <p className="text-sm font-semibold uppercase tracking-[0.3em]">{title}</p>
      <p className="mt-2 text-sm leading-6">{description}</p>
    </div>
  );
}
