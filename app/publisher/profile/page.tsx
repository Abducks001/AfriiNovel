import { getCurrentSession } from "@/lib/auth";
import { getUserPublisherProfile } from "@/lib/db";
import AvatarUpload from "@/components/publisher/AvatarUpload";
import Link from "next/link";
import { UserRole } from "@prisma/client";

export default async function PublisherProfilePage() {
  const session = await getCurrentSession();
  if (!session || (session.role !== UserRole.PUBLISHER && session.role !== UserRole.ADMIN)) return <p className="text-sm">Access denied.</p>;

  const profile = await getUserPublisherProfile(session.userId);
  if (!profile) return (
    <main>
      <p className="text-sm">No publisher profile created yet. Create one in settings.</p>
    </main>
  );

  return (
    <main>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 rounded border bg-white p-6">
          <h2 className="text-lg font-semibold">Profile</h2>
          <p className="mt-2 text-sm text-slate-600">Display name: {profile.displayName}</p>
          <p className="mt-1 text-sm text-slate-600">Bio: {profile.bio}</p>
        </div>

        <aside className="rounded border bg-white p-6">
          <h3 className="text-sm font-medium">Avatar</h3>
          <div className="mt-3">
            {/* @ts-ignore client component */}
            <AvatarUpload currentUrl={profile.avatarUrl} />
          </div>
          <div className="mt-4">
            <Link href="/publisher/profile/edit" className="text-sm text-slate-600">Edit profile</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
