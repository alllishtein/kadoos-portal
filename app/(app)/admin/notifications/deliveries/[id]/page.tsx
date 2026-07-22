import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { DeliveryDetail } from "@/components/notifications/delivery-detail";
import { DeliveryHeader } from "@/components/notifications/delivery-header";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getDeliveryDetail } from "@/lib/services/notifications/deliveries/detail";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { hasNotificationAdminAccess } from "@/lib/services/notifications/permissions";

export const metadata: Metadata = { title: "جزئیات تحویل اعلان" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function NotificationDeliveryDetailPage({
  params,
}: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasNotificationAdminAccess(actor))) redirect("/dashboard");

  const { id } = await params;

  let detail;
  try {
    detail = await getDeliveryDetail(actor, id);
  } catch (error) {
    if (
      error instanceof NotificationServiceError &&
      error.code === "NOT_FOUND"
    ) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="NOTIFICATIONS · DELIVERY DETAIL"
        title="جزئیات تحویل"
        dwgNo="NTF-DLV-01"
        description={`شناسه ${detail.delivery.id}`}
      />
      <DeliveryHeader detail={detail} />
      <DeliveryDetail detail={detail} />
    </div>
  );
}
