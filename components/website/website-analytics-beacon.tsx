"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function sessionHash(): string {
  try {
    const key = "kds_web_sid";
    let value = sessionStorage.getItem(key);
    if (!value) {
      value = `s_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
      sessionStorage.setItem(key, value);
    }
    return value;
  } catch {
    return "anon";
  }
}

export function trackWebsiteEvent(input: {
  eventType: "page_view" | "cta_click" | "search" | "funnel_step";
  path?: string;
  label?: string;
  metadata?: Record<string, unknown>;
}) {
  void fetch("/api/website/analytics/collect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...input,
      sessionHash: sessionHash(),
    }),
    keepalive: true,
  }).catch(() => {
    // ignore
  });
}

/**
 * Lightweight page-view beacon for marketing routes.
 */
export function WebsiteAnalyticsBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    trackWebsiteEvent({ eventType: "page_view", path: pathname });
  }, [pathname]);

  return null;
}
