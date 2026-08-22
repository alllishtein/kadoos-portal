import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { loadActiveSessionUser } from "@/lib/auth/active-user";
import {
  isCurrentPathAllowedBySiteFeatures,
  siteFeatureDisabledResponse,
} from "@/lib/auth/site-feature-gate";
import type { Actor } from "@/lib/services/crm/visibility";

export type SessionActor = Actor & {
  name: string | null;
  mobile: string;
};

export type SessionActorResult =
  | { ok: true; actor: SessionActor }
  | { ok: false; response: NextResponse };

const DEFAULT_UNAUTHORIZED = "لطفاً دوباره وارد شوید.";

/**
 * Shared API identity + site-feature route gate.
 * SUPER_ADMIN bypasses the feature intersection; everyone else is blocked
 * when the current path maps to a disabled SiteFeatureFlag.
 */
export async function requireSessionActor(
  unauthorizedMessage = DEFAULT_UNAUTHORIZED,
): Promise<SessionActorResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "UNAUTHORIZED", message: unauthorizedMessage },
        { status: 401 },
      ),
    };
  }

  const live = await loadActiveSessionUser(session.user.id);
  if (!live) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "UNAUTHORIZED", message: unauthorizedMessage },
        { status: 401 },
      ),
    };
  }

  if (!(await isCurrentPathAllowedBySiteFeatures(live.role))) {
    return { ok: false, response: siteFeatureDisabledResponse() };
  }

  return {
    ok: true,
    actor: {
      id: live.id,
      role: live.role,
      appRoleId: live.appRoleId,
      name: live.name,
      mobile: live.mobile,
    },
  };
}
