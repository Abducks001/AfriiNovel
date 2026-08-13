"use client";
import NovelForm from "@/components/publisher/NovelForm";

export default function NewNovelPage() {
  return (
    <main>
      <h2 className="text-xl font-semibold">Create new novel</h2>
      <div className="mt-6 rounded border bg-white p-6">
        <NovelForm />
      </div>
    </main>
  );
}
