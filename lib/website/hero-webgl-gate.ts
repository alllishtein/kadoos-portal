/**
 * Client-side gates for Home hero WebGL — keep in sync with docs.
 * Heavier scenes (procedural building) use stricter thresholds than the
 * legacy sparse wireframe: width < 1024, deviceMemory ≤ 8.
 */

export type NavigatorWithDeviceMemory = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/** True when WebGL hero should not mount (fallback to photo + SVG). */
export function shouldSkipHeroWebgl(): boolean {
  if (typeof window === "undefined") return true;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }

  if (window.innerWidth < 1024) {
    return true;
  }

  const nav = navigator as NavigatorWithDeviceMemory;
  if (nav.connection?.saveData) {
    return true;
  }
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 8) {
    return true;
  }

  return false;
}

/** Desktop fine-pointer only — orbit must not fight touch scroll. */
export function canUseHeroOrbitControls(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: fine)").matches;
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
