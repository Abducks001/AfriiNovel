import { SectionHeading } from "@/components/ui/section-heading";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact", description: "Contact the AfriiNovel team for support or publishing questions.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <main className="container mx-auto px-6 py-14 sm:px-8 lg:px-12">
      <SectionHeading title="Contact" description="Reach out to the AfriiNovel team for support or publishing inquiries." />
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-8 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90">
          <form className="space-y-6">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Name
              <input type="text" className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-white" />
            </label>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
              <input type="email" className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-white" />
            </label>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Message
              <textarea rows={5} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-white" />
            </label>
            <button type="submit" className="inline-flex rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition hover:bg-slate-800">
              Send message
            </button>
          </form>
        </div>
        <div className="rounded-[2rem] border border-slate-200/80 bg-slate-50 p-8 text-slate-700 shadow-lg shadow-slate-900/5 dark:border-slate-800/80 dark:bg-slate-950/90 dark:text-slate-200">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Support</p>
          <p className="mt-4 text-lg leading-8">Need help with publishing or account access? Send a message and our team will respond within one business day.</p>
          <div className="mt-6 space-y-4 text-sm leading-6">
            <p>support@afriinovel.com</p>
            <p>+1 (555) 123-4567</p>
          </div>
        </div>
      </div>
    </main>
  );
}
