"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";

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

type WebsiteRevealProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  /** Stagger delay in ms once visible (e.g. card index * 60). */
  delayMs?: number;
  /** Root margin for IntersectionObserver — show slightly before fully in view. */
  rootMargin?: string;
};

/**
 * Scroll-triggered soft lift using `.website-reveal` (transform-only).
 * Content stays visible for SSR / no-JS / reduced motion.
 */
export function WebsiteReveal({
  children,
  className,
  delayMs = 0,
  rootMargin = "0px 0px -8% 0px",
  style,
  ...props
}: WebsiteRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  useEffect(() => {
    if (reduceMotion) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduceMotion, rootMargin]);

  const playReveal = inView && !reduceMotion;
  const mergedStyle: CSSProperties = {
    ...style,
    ...(playReveal && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : null),
  };

  return (
    <div
      ref={ref}
      className={cn(playReveal && "website-reveal", className)}
      style={mergedStyle}
      {...props}
    >
      {children}
    </div>
  );
}
