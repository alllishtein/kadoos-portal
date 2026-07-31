"use client";

import { useEffect, useRef, useState } from "react";

import {
  scheduleIdle,
  shouldSkipHeroWebgl,
} from "@/lib/website/hero-webgl-gate";
import {
  createStructuralBayScene,
  disposeStructuralBay,
} from "@/lib/website/structural-bay";

import { HomeHeroBlueprintArt } from "./home-hero-blueprint-art";

type BayHandles = ReturnType<typeof createStructuralBayScene>;

function canCreateWebgl(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(
      probe.getContext("webgl2") ?? probe.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

/**
 * Hero atmosphere overlay: static SVG by default; lazy WebGL structural bay
 * when gates pass. Decorative only — pointer-events none, aria-hidden.
 */
export function HomeHeroAtmosphereOverlay() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [useWebgl, setUseWebgl] = useState(false);

  useEffect(() => {
    if (shouldSkipHeroWebgl()) {
      return;
    }

    let cancelled = false;
    let raf = 0;
    let handles: BayHandles | null = null;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let onPointer: ((event: PointerEvent) => void) | null = null;

    const cancelIdle = scheduleIdle(() => {
      void (async () => {
        if (cancelled) return;
        if (!canCreateWebgl()) return;

        const canvas = canvasRef.current;
        const host = hostRef.current;
        if (!canvas || !host) return;

        try {
          const THREE = await import("three");
          if (cancelled) return;

          handles = createStructuralBayScene(THREE, canvas);

          const resize = () => {
            if (!handles || !host) return;
            const { width, height } = host.getBoundingClientRect();
            if (width < 2 || height < 2) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            handles.renderer.setPixelRatio(dpr);
            handles.renderer.setSize(width, height, false);
            handles.camera.aspect = width / height;
            handles.camera.updateProjectionMatrix();
          };

          resize();
          resizeObserver = new ResizeObserver(resize);
          resizeObserver.observe(host);

          intersectionObserver = new IntersectionObserver(
            ([entry]) => {
              visible = Boolean(entry?.isIntersecting);
            },
            { threshold: 0.05 },
          );
          intersectionObserver.observe(host);

          onPointer = (event: PointerEvent) => {
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            pointerX = (event.clientX - cx) / Math.max(cx, 1);
            pointerY = (event.clientY - cy) / Math.max(cy, 1);
          };
          window.addEventListener("pointermove", onPointer, { passive: true });

          let yaw = 0;
          const tick = () => {
            if (cancelled || !handles) return;
            raf = requestAnimationFrame(tick);
            if (!visible) return;

            yaw += 0.0018;
            handles.bay.rotation.y = yaw + pointerX * 0.1;
            handles.bay.rotation.x = 0.18 + pointerY * -0.08;
            handles.renderer.render(handles.scene, handles.camera);
          };
          raf = requestAnimationFrame(tick);
          if (!cancelled) setUseWebgl(true);
        } catch {
          // Keep SVG fallback
        }
      })();
    });

    return () => {
      cancelled = true;
      cancelIdle();
      cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (onPointer) {
        window.removeEventListener("pointermove", onPointer);
      }
      if (handles) {
        disposeStructuralBay(handles);
        handles = null;
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute inset-0 opacity-60 mix-blend-screen"
      aria-hidden
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ opacity: useWebgl ? 1 : 0 }}
        data-hero-webgl={useWebgl ? "active" : "idle"}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ opacity: useWebgl ? 0 : 1 }}
      >
        <HomeHeroBlueprintArt />
      </div>
    </div>
  );
}
