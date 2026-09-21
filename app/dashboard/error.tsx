"use client";

import { ErrorState } from "@/components/error-state";

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="Dashboard unavailable" message="We could not load your workspace. Please try again." action="Try again" onRetry={reset} />;
}
