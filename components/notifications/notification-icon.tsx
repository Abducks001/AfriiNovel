import { AlertTriangle, Award, BookOpen, Info, Mail, MessageSquare, ShoppingBag, Star, XCircle, CheckCircle, Megaphone } from "lucide-react";
import { getNotificationTypeConfig } from "@/lib/notification-types";

const iconMap: Record<string, React.ReactNode> = {
  "book-open": <BookOpen className="h-4 w-4" />,
  "check-circle": <CheckCircle className="h-4 w-4" />,
  "x-circle": <XCircle className="h-4 w-4" />,
  "award": <Award className="h-4 w-4" />,
  "message-square": <MessageSquare className="h-4 w-4" />,
  "megaphone": <Megaphone className="h-4 w-4" />,
  "star": <Star className="h-4 w-4" />,
  "shopping-bag": <ShoppingBag className="h-4 w-4" />,
  "mail": <Mail className="h-4 w-4" />,
  "info": <Info className="h-4 w-4" />,
  "alert-triangle": <AlertTriangle className="h-4 w-4" />,
};

const toneClasses: Record<string, string> = {
  NEW_CHAPTER: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200",
  NOVEL_APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  NOVEL_REJECTED: "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200",
  PUBLISHER_APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  PUBLISHER_REJECTED: "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200",
  REVIEW_ACTIVITY: "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-200",
  SYSTEM_ANNOUNCEMENT: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
};

export function NotificationIcon({ type }: { type: string }) {
  const config = getNotificationTypeConfig(type);
  const icon = iconMap[config.icon] ?? <Info className="h-4 w-4" />;

  return (
    <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${toneClasses[type] ?? "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>
      {icon}
    </span>
  );
}
