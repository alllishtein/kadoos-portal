import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { exportDeliveriesCsv } from "@/lib/services/notifications/deliveries/export";

export async function GET(request: Request) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const file = await exportDeliveriesCsv(gate.actor, filters);
    return new Response(file.stream, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${file.fileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}
