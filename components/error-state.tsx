"use client";

import Link from "next/link";

export function ErrorState({ title, message, action = "Try again", onRetry }: { title: string; message: string; action?: string; onRetry?: () => void }) {
  return <main className="grid min-h-[60vh] place-items-center px-6 py-16 text-center"><div className="max-w-lg"><p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">AfriiNovel</p><h1 className="mt-4 text-3xl font-semibold text-foreground">{title}</h1><p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">{message}</p>{onRetry ? <button type="button" onClick={onRetry} className="mt-8 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background">{action}</button> : <Link href="/" className="mt-8 inline-flex rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background">{action}</Link>}</div></main>;
}