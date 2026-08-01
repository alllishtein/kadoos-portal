"use client";

import { useEffect, useRef, useState } from "react";

import {
  applyConstructionProgress,
  CONSTRUCTION_MS,
  createHeroBuildingScene,
  disposeHeroBuilding,
  type HeroBuildingHandles,
} from "@/lib/website/hero-building";
import {
  canUseHeroOrbitControls,
  scheduleIdle,
  shouldSkipHeroWebgl,
} from "@/lib/website/hero-webgl-gate";

import { HomeHeroBlueprintArt } from "./home-hero-blueprint-art";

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
 * Hero atmosphere overlay: static SVG by default; lazy WebGL procedural
 * industrial building when gates pass. Construction plays once on view,
 * then idle yaw + desktop orbit. Decorative — aria-hidden.
 */
export function HomeHeroAtmosphereOverlay() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [useWebgl, setUseWebgl] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (shouldSkipHeroWebgl()) {
      return;
    }

    let cancelled = false;
    let raf = 0;
    let handles: HeroBuildingHandles | null = null;
    let controls: {
      enabled: boolean;
      update: () => void;
      dispose: () => void;
    } | null = null;
    let visible = false;
    let constructionStarted = false;
    let constructionDone = false;
    let constructionStartMs = 0;
    let idleYaw = 0;
    let hintTimer = 0;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let onPointerDown: ((event: PointerEvent) => void) | null = null;
    let boundCanvas: HTMLCanvasElement | null = null;

    const cancelIdle = scheduleIdle(() => {
      void (async () => {
        if (cancelled) return;
        if (!canCreateWebgl()) return;

        const canvas = canvasRef.current;
        const host = hostRef.current;
        if (!canvas || !host) return;
        boundCanvas = canvas;

        try {
          const THREE = await import("three");
          if (cancelled) return;

          handles = createHeroBuildingScene(THREE, canvas);

          const allowOrbit = canUseHeroOrbitControls();
          if (allowOrbit) {
            const { OrbitControls } = await import(
              "three/addons/controls/OrbitControls.js"
            );
            if (cancelled) {
              disposeHeroBuilding(handles);
              handles = null;
              return;
            }
            const orbit = new OrbitControls(handles.camera, canvas);
            orbit.enableZoom = false;
            orbit.enablePan = false;
            orbit.enableDamping = true;
            orbit.dampingFactor = 0.06;
            orbit.rotateSpeed = 0.55;
            orbit.minPolarAngle = 0.35;
            orbit.maxPolarAngle = Math.PI / 2 - 0.08;
            orbit.target.set(0.2, 1.0, 0);
            orbit.enabled = false;
            orbit.autoRotate = true;
            orbit.autoRotateSpeed = 0.35;
            orbit.update();
            controls = orbit;

            onPointerDown = () => {
              setShowHint(false);
              if (hintTimer) window.clearTimeout(hintTimer);
            };
            canvas.addEventListener("pointerdown", onPointerDown);
          }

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
              if (
                visible &&
                !constructionStarted &&
                handles &&
                !cancelled
              ) {
                constructionStarted = true;
                constructionStartMs = performance.now();
              }
            },
            { threshold: 0.12 },
          );
          intersectionObserver.observe(host);

          const tick = () => {
            if (cancelled || !handles) return;
            raf = requestAnimationFrame(tick);
            if (!visible) return;

            if (!constructionDone) {
              const elapsed = performance.now() - constructionStartMs;
              const t = constructionStarted
                ? Math.min(1, elapsed / CONSTRUCTION_MS)
                : 0;
              applyConstructionProgress(handles.stages, t);
              if (t >= 1) {
                constructionDone = true;
                if (controls) {
                  controls.enabled = true;
                  if (allowOrbit) {
                    setShowHint(true);
                    hintTimer = window.setTimeout(() => {
                      setShowHint(false);
                    }, 4000);
                  }
                }
              }
            } else if (!controls) {
              idleYaw += 0.0012;
              handles.root.rotation.y = -0.35 + idleYaw;
            }

            controls?.update();
            handles.renderer.render(handles.scene, handles.camera);
          };
          raf = requestAnimationFrame(tick);
          if (!cancelled) setUseWebgl(true);
        } catch {
          // Keep SVG fallback
          if (handles) {
            disposeHeroBuilding(handles);
            handles = null;
          }
        }
      })();
    });

    return () => {
      cancelled = true;
      cancelIdle();
      cancelAnimationFrame(raf);
      if (hintTimer) window.clearTimeout(hintTimer);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (onPointerDown && boundCanvas) {
        boundCanvas.removeEventListener("pointerdown", onPointerDown);
      }
      controls?.dispose();
      controls = null;
      if (handles) {
        disposeHeroBuilding(handles);
        handles = null;
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="absolute inset-0 opacity-70 mix-blend-screen"
      aria-hidden
    >
      <canvas
        ref={canvasRef}
        tabIndex={-1}
        className="absolute inset-0 h-full w-full"
        style={{
          opacity: useWebgl ? 1 : 0,
          pointerEvents: useWebgl ? "auto" : "none",
          touchAction: "pan-y",
        }}
        data-hero-webgl={useWebgl ? "active" : "idle"}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ opacity: useWebgl ? 0 : 1 }}
      >
        <HomeHeroBlueprintArt />
      </div>
      {showHint ? (
        <p
          className="pointer-events-none absolute bottom-6 left-1/2 z-[1] -translate-x-1/2 text-center font-mono text-[11px] tracking-wide text-paper/70 transition-opacity duration-500"
          data-latin-nums="true"
        >
          <span className="block text-paper/55">{"// DRAG TO ORBIT"}</span>
          <span className="mt-0.5 block">بکشید تا بچرخد</span>
        </p>
      ) : null}
    </div>
  );
}
