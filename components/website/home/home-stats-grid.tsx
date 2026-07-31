"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import type { HomeStatItem } from "@/lib/website/home-content";
import { cn } from "@/lib/utils/cn";

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

type HomeStatsGridProps = {
  items: HomeStatItem[];
  className?: string;
};

function AnimatedValue({
  value,
  active,
  reducedMotion,
}: {
  value: number;
  active: boolean;
  reducedMotion: boolean;
}) {
  // SSR / pre-intersect: show the real value (never ship "0+" in HTML).
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reducedMotion || !active) return;

    let frame = 0;
    const durationMs = 900;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - t) ** 3;
      setDisplay(Math.round(value * eased));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, reducedMotion, value]);

  return <span>{display}</span>;
}

/**
 * Home editorial statistics — count-up on scroll-in; static under reduced motion.
 */
export function HomeStatsGrid({ items, className }: HomeStatsGridProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const active = reducedMotion || inView;

  useEffect(() => {
    if (reducedMotion) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5",
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="border border-paper/15 bg-blueprint/40 px-4 py-6 text-center sm:px-5"
        >
          <p
            className="font-mono text-3xl font-medium tabular-nums text-paper sm:text-4xl"
            data-latin-nums="true"
          >
            <AnimatedValue
              value={item.value}
              active={active}
              reducedMotion={reducedMotion}
            />
            {item.suffix ? <span className="text-line">{item.suffix}</span> : null}
          </p>
          <p className="website-small mt-2 text-paper/75">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
