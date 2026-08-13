import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-slate-950/5 px-6 py-10 sm:px-8 lg:px-12">{children}</div>;
}
