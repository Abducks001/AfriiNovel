"use client";

import { ErrorState } from "@/components/error-state";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="Admin area unavailable" message="The admin workspace could not be loaded. No changes were made." action="Try again" onRetry={reset} />;
}
