"use client";

import { ErrorState } from "@/components/error-state";

export default function NovelsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="Novel page unavailable" message="We could not load this novel right now. Please try again." action="Try again" onRetry={reset} />;
}
