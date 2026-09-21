import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false, noarchive: true } };

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
