"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
  { value: "chapter", label: "Chapters" },
  { value: "novel", label: "Novels" },
  { value: "publisher", label: "Publishers" },
  { value: "review", label: "Reviews" },
  { value: "system", label: "System" },
];

type NotificationFiltersProps = {
  activeFilter: string;
};

export function NotificationFilters({ activeFilter }: NotificationFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleFilterChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete("filter");
    } else {
      params.set("filter", value);
    }
    const query = params.toString();
    router.push(`${pathname}${query ? `?${query}` : ""}`);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map((filter) => (
        <button
          key={filter.value}
          type="button"
          onClick={() => handleFilterChange(filter.value)}
          className={`inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold transition ${
            activeFilter === filter.value
              ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
          }`}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
