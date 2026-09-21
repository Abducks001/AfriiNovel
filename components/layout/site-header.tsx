import Link from "next/link";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Bell, BookOpen, Compass, Folder, Home, Info } from "lucide-react";
import { getCurrentSession } from "@/lib/auth";
import { getUnreadNotificationCount } from "@/lib/db";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/novels", label: "Novels", icon: BookOpen },
  { href: "/categories", label: "Categories", icon: Folder },
  { href: "/about", label: "About", icon: Info },
];

export async function SiteHeader() {
  const session = await getCurrentSession();
  let unreadCount = 0;
  if (session) {
    try {
      unreadCount = await getUnreadNotificationCount(session.userId);
    } catch {
      // ignore DB errors during build
    }
  }

  const notificationHref = session
    ? session.role === "ADMIN"
      ? "/admin/notifications"
      : session.role === "PUBLISHER"
      ? "/publisher/notifications"
      : "/dashboard/notifications"
    : "/auth/sign-in";

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-semibold tracking-tight text-foreground">
            AfriiNovel
          </Link>
          <nav className="hidden items-center gap-4 md:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm font-medium text-slate-600 transition hover:text-foreground dark:text-slate-300">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {!session && <Link href="/auth/sign-up" className="hidden rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 sm:inline-flex">Sign up</Link>}
          <Link href="/search" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900">
            Search
          </Link>
          <Link
            href={notificationHref}
            className="relative inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            <Bell className="mr-2 h-4 w-4" />
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>
          <ModeToggle />
        </div>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-950/95">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-w-0 flex-col items-center gap-1 px-1 py-2 text-[10px] font-medium text-slate-500 transition hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
