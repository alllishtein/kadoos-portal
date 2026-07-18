import { getWebsiteSettingJson } from "./resolve";
import {
  getWebsiteMaintenanceEnvMessage,
  isWebsiteMaintenanceEnvEnabled,
} from "@/lib/website/maintenance-env";

export type WebsiteMaintenanceState = {
  enabled: boolean;
  message: string;
  source: "env" | "cms" | "off";
};

/**
 * Resolve maintenance mode — env hard switch OR CMS WebsiteSetting.
 * Env wins when set so ops can force maintenance without DB access.
 */
export async function getWebsiteMaintenanceState(): Promise<WebsiteMaintenanceState> {
  if (isWebsiteMaintenanceEnvEnabled()) {
    return {
      enabled: true,
      message: getWebsiteMaintenanceEnvMessage(),
      source: "env",
    };
  }

  const cms = await getWebsiteSettingJson<{
    enabled?: boolean;
    message?: string;
  }>("maintenanceMode", { enabled: false });

  if (cms.enabled) {
    return {
      enabled: true,
      message: cms.message?.trim() || getWebsiteMaintenanceEnvMessage(),
      source: "cms",
    };
  }

  return {
    enabled: false,
    message: getWebsiteMaintenanceEnvMessage(),
    source: "off",
  };
}

export { isWebsiteMaintenanceEnvEnabled } from "@/lib/website/maintenance-env";
