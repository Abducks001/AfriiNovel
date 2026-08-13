export function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-3">
      <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">{title}</p>
      <p className="max-w-3xl text-3xl font-semibold text-slate-950 dark:text-white">{description}</p>
    </div>
  );
}
