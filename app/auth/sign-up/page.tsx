import { Button } from "@/components/ui/button";

export default function SignUpPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-6 py-16 sm:px-8">
      <div className="w-full rounded-[2rem] border border-slate-200/80 bg-white/95 p-10 shadow-2xl shadow-slate-900/5 backdrop-blur dark:border-slate-800/80 dark:bg-slate-950/90 dark:text-white">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Create account</p>
          <h1 className="text-3xl font-semibold tracking-tight">Start publishing or reading today</h1>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">Sign up as a publisher, reader, or administrator to manage stories securely.</p>
        </div>
        <div className="mt-10 space-y-6">
          <div className="grid gap-4">
            <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <span>Email</span>
              <input type="email" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            </label>
            <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <span>Password</span>
              <input type="password" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            </label>
          </div>
          <Button>Continue</Button>
        </div>
      </div>
    </div>
  );
}
