import Link from "next/link";

export default function AuthPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-6 py-16 sm:px-8">
      <div className="grid w-full gap-10 rounded-[2rem] border border-slate-200/80 bg-white/95 p-10 shadow-2xl shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90 dark:text-white sm:grid-cols-[1fr_1fr]">
        <div className="space-y-6">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Welcome back</p>
          <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Secure access for readers and publishers.</h1>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
            Sign in to manage publishing workflows, continue reading, or access platform administration.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/auth/sign-in" className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
              Sign in
            </Link>
            <Link href="/auth/sign-up" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900">
              Create account
            </Link>
          </div>
        </div>
        <div className="rounded-[1.75rem] bg-slate-950 p-8 text-white shadow-xl shadow-slate-950/40">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">AfriiNovel roles</p>
          <div className="mt-6 space-y-4 text-sm leading-6 text-slate-300">
            <p>
              <strong>Readers</strong> discover novels, manage reading lists, and access paid chapters.
            </p>
            <p>
              <strong>Publishers</strong> upload stories, manage chapters, and track reader engagement.
            </p>
            <p>
              <strong>Administrators</strong> configure the platform, approve publishers, and monitor activity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
