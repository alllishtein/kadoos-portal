import { redirect } from "next/navigation";

import { SiteFeaturesAdmin } from "@/components/site-features/site-features-admin";
import { SectionHeader } from "@/components/ui/section-header";
import { getCurrentUser } from "@/lib/auth/session";
import { listSiteFeaturesForAdmin } from "@/lib/services/site-features/admin";

export default async function SiteFeaturesPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    redirect("/dashboard");
  }

  const features = await listSiteFeaturesForAdmin(user);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="پلتفرم"
        dwgNo="SF-01"
        title="امکانات سایت"
        description="فقط مدیر ارشد پلتفرم — ماژول‌های فعال برای مدیرعامل و بقیه نقش‌های مشتری."
      />
      <SiteFeaturesAdmin initialFeatures={features} />
    </div>
  );
}
