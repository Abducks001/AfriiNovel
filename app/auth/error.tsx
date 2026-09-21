"use client";

import { ErrorState } from "@/components/error-state";

export default function AuthError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="Authentication unavailable" message="We could not complete that authentication request. Please try again." action="Try again" onRetry={reset} />;
}
