import { ErrorState } from "@/components/error-state";

export default function UnauthorizedPage() {
  return <ErrorState title="Sign in required" message="Please sign in to access this page." action="Go to sign in" />;
}