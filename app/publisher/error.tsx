"use client";

import { ErrorState } from "@/components/error-state";

export default function PublisherError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="Publisher workspace unavailable" message="Your publisher workspace could not be loaded. Please try again." action="Try again" onRetry={reset} />;
}
