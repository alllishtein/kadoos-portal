import type { Metadata } from "next";
import Link from "next/link";

import { ProfileEditForm } from "@/components/profile/profile-edit-form";
import { ProfilePasswordChangeForm } from "@/components/profile/profile-password-change-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { canAccessProfileActivity } from "@/lib/services/audit/permissions";
import { getSelfProfile } from "@/lib/services/profile";

export const metadata: Metadata = { title: "پروفایل من" };

export default async function ProfilePage() {
  const user = await requireAuth();
  const profile = await getSelfProfile(user);
  const showActivity = canAccessProfileActivity(user.role);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="PROFILE"
        title="پروفایل من"
        dwgNo="PRF-00"
        description="اطلاعات فردی، کاری، تصویر و رزومه خود را تکمیل یا اصلاح کنید."
      />

      {showActivity ? (
        <p className="text-sm text-ink-soft">
          <Link
            href="/profile/activity"
            className="underline-offset-2 hover:underline"
          >
            مشاهده فعالیت‌های من
          </Link>
        </p>
      ) : null}

      <ProfileEditForm initial={profile} />
      <ProfilePasswordChangeForm enabled={profile.passwordLoginEnabled} />
    </div>
  );
}
