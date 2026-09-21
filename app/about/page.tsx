import { SectionHeading } from "@/components/ui/section-heading";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "About", description: "Learn about AfriiNovel, a modern home for serialized novels and long-form storytelling.", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <main className="container mx-auto px-6 py-14 sm:px-8 lg:px-12">
      <SectionHeading title="About AfriiNovel" description="A modern publishing platform built for storytellers and readers." />
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6 rounded-[2rem] border border-slate-200/80 bg-white/90 p-8 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <p className="text-lg leading-8 text-slate-700 dark:text-slate-300">
            AfriiNovel is designed to connect ambitious publishers with passionate readers. Discover novels, follow authors, and enjoy a premium reading experience with responsive design and modern editorial tools.
          </p>
          <p className="text-lg leading-8 text-slate-700 dark:text-slate-300">
            Built with a production-ready architecture, the platform supports role-based access, rich story discovery, and publisher workflows that scale.
          </p>
        </div>
        <div className="rounded-[2rem] border border-slate-200/80 bg-slate-50 p-8 text-slate-700 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90 dark:text-slate-200">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Mission</p>
          <p className="mt-4 text-lg leading-8">Deliver a beautiful, accessible home for serialized novels and long-form storytelling.</p>
        </div>
      </div>
    </main>
  );
}
