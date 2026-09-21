"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/error-state";

interface ErrorProps {
  error: Error;
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => { if (process.env.NODE_ENV !== "production") console.error("Client rendering error", error.name); }, [error]);
  return <ErrorState title="Something went wrong" message="We could not complete that request. Please try again." action="Reload page" onRetry={reset} />;
}
