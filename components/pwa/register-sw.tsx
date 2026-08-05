"use client";

import { useEffect } from "react";

/**
 * Registers the installability-only service worker in production.
 * Skipped in development to avoid HMR / hot-reload conflicts.
 */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      return;
    }
    if (!("serviceWorker" in navigator)) {
      return;
    }

    void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      /* fail-open — PWA install prompt may be unavailable */
    });
  }, []);

  return null;
}
