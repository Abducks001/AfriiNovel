import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-background/95 px-6 py-10 dark:border-slate-800/80 sm:px-8 lg:px-12">
      <div className="container mx-auto grid gap-10 md:grid-cols-3">
        <div className="space-y-3">
          <p className="text-lg font-semibold text-slate-950 dark:text-white">AfriiNovel</p>
          <p className="max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
            A premium modern literary experience for readers, publishers, and administrators.
          </p>
        </div>
        <div className="grid gap-3">
          <Link href="/about" className="text-sm text-slate-600 transition hover:text-foreground dark:text-slate-300">About</Link>
          <Link href="/contact" className="text-sm text-slate-600 transition hover:text-foreground dark:text-slate-300">Contact</Link>
          <Link href="/categories" className="text-sm text-slate-600 transition hover:text-foreground dark:text-slate-300">Categories</Link>
          <Link href="/novels" className="text-sm text-slate-600 transition hover:text-foreground dark:text-slate-300">Novels</Link>
        </div>
        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <p className="font-semibold text-slate-950 dark:text-white">Contact</p>
          <p>support@afriinovel.com</p>
          <p>+1 (555) 123-4567</p>
        </div>
      </div>
    </footer>
  );
}
