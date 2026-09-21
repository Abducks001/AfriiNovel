"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/error-state";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") console.error("Global application error", error.name);
  }, [error]);

  return <html lang="en"><body><ErrorState title="AfriiNovel is temporarily unavailable" message="We could not load the application. Please try again shortly." action="Try again" onRetry={reset} /></body></html>;
}