import Link from "next/link";

export default function DashboardHomePage() {
  return (
    <section className="space-y-10">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Dashboard</p>
        <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Choose your workspace</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Select the section that matches your account role to manage novels, reading lists, or platform settings.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { href: "/dashboard/admin", label: "Admin panel", description: "Manage the entire platform." },
          { href: "/dashboard/publisher", label: "Publisher studio", description: "Upload and organize stories." },
          { href: "/dashboard/reader", label: "Reader library", description: "Continue reading and discover novels." },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="rounded-[1.75rem] border border-slate-200/80 bg-white/90 p-6 text-slate-950 transition hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90 dark:text-white dark:hover:border-slate-700 dark:hover:shadow-slate-950/20">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
