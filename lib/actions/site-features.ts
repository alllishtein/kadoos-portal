"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/auth/session";
import {
  listSiteFeaturesForAdmin,
  SiteFeatureServiceError,
  updateSiteFeatureForAdmin,
} from "@/lib/services/site-features/admin";

export async function listSiteFeaturesAction() {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, message: "Unauthorized" };
  try {
    const data = await listSiteFeaturesForAdmin(user);
    return { ok: true as const, data };
  } catch (error) {
    if (error instanceof SiteFeatureServiceError) {
      return { ok: false as const, message: error.message, code: error.code };
    }
    throw error;
  }
}

export async function setSiteFeatureAction(key: string, enabled: boolean) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, message: "Unauthorized" };
  try {
    const data = await updateSiteFeatureForAdmin(user, key, enabled);
    revalidatePath("/admin/site-features");
    revalidatePath("/", "layout");
    return { ok: true as const, data };
  } catch (error) {
    if (error instanceof SiteFeatureServiceError) {
      return { ok: false as const, message: error.message, code: error.code };
    }
    throw error;
  }
}
