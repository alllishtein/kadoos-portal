"use client";

import { useEffect } from "react";

const HEARTBEAT_MS = 30_000;

export function MessengerHeartbeat() {
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;

    const sendHeartbeat = () => {
      void fetch("/api/messenger/presence/heartbeat", {
        method: "POST",
        cache: "no-store",
      }).catch(() => {
        /* fail-open */
      });
    };

    const start = () => {
      sendHeartbeat();
      timer = setInterval(sendHeartbeat, HEARTBEAT_MS);
    };

    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = undefined;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        start();
      } else {
        stop();
      }
    };

    if (document.visibilityState === "visible") {
      start();
    }

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return null;
}
