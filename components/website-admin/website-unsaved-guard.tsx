"use client";

import { useEffect } from "react";

type WebsiteUnsavedGuardProps = {
  dirty: boolean;
  message?: string;
};

/**
 * Warn before leaving the tab when the CMS editor has unsaved changes.
 */
export function WebsiteUnsavedGuard({
  dirty,
  message = "تغییرات ذخیره‌نشده دارید. آیا می‌خواهید خارج شوید؟",
}: WebsiteUnsavedGuardProps) {
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = message;
      return message;
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, message]);

  return null;
}
