import { ErrorState } from "@/components/error-state";

export default function ForbiddenPage() {
  return <ErrorState title="Access denied" message="You do not have permission to view this page." />;
}