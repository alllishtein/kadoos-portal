/**
 * Client-side gates for Home hero WebGL — keep in sync with docs.
 */

export type NavigatorWithDeviceMemory = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function shouldSkipHeroWebgl(): boolean {
  if (typeof window === "undefined") return true;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }

  if (window.innerWidth < 768) {
    return true;
  }

  const nav = navigator as NavigatorWithDeviceMemory;
  if (nav.connection?.saveData) {
    return true;
  }
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) {
    return true;
  }

  return false;
}

export function scheduleIdle(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const ric = (
    window as Window & {
      requestIdleCallback?: (
        cb: IdleRequestCallback,
        opts?: IdleRequestOptions,
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    }
  ).requestIdleCallback;

  if (typeof ric === "function") {
    const id = ric(() => callback(), { timeout: 1800 });
    return () => {
      window.cancelIdleCallback?.(id);
    };
  }

  const id = window.setTimeout(callback, 0);
  return () => window.clearTimeout(id);
}
