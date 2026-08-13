"use client";

import { useEffect } from "react";

interface ErrorProps {
  error: Error;
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-screen place-items-center px-6 py-10 text-center">
      <div className="max-w-lg rounded-3xl border border-border/70 bg-background/90 p-10 shadow-xl shadow-slate-900/5 backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">Something went wrong</p>
        <h1 className="mt-4 text-3xl font-semibold text-foreground">An unexpected error occurred.</h1>
        <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-400">
          Please refresh the page or return to the homepage. If the issue persists, contact support.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-8 inline-flex items-center justify-center rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition hover:bg-slate-800"
        >
          Reload page
        </button>
      </div>
    </div>
  );
}
