"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NovelSchema, NovelInput } from "@/lib/schemas";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NovelForm({ defaultValues = null }: { defaultValues?: any | null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<NovelInput>({ resolver: zodResolver(NovelSchema), defaultValues });

  const onSubmit = async (data: NovelInput) => {
    setLoading(true);
    try {
      const res = await fetch('/api/publisher/novels', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (res.ok) {
        const json = await res.json();
        router.push(`/publisher/novels/${json.id}`);
      } else {
        console.error('Failed');
      }
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm">Title</label>
        <input className="w-full rounded border p-2" {...register('title')} />
        {errors.title && <p className="text-red-600 text-sm">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block text-sm">Slug</label>
        <input className="w-full rounded border p-2" {...register('slug')} />
        {errors.slug && <p className="text-red-600 text-sm">{errors.slug.message}</p>}
      </div>

      <div>
        <label className="block text-sm">Description</label>
        <textarea className="w-full rounded border p-2" {...register('description')} />
      </div>

      <div className="flex items-center gap-2">
        <button type="submit" disabled={loading} className="rounded bg-slate-900 px-4 py-2 text-white">Create</button>
      </div>
    </form>
  );
}
