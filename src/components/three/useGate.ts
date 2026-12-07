"use client";

import { useEffect, useState, type RefObject } from "react";

export type Quality = "high" | "low" | "none";

/** Decide once per visit whether we can afford WebGL, and how much. */
export function detectQuality(): Quality {
  if (typeof window === "undefined") return "none";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "none";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "none";
  try {
    const c = document.createElement("canvas");
    if (!c.getContext("webgl2")) return "none";
  } catch {
    return "none";
  }
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  if (cores <= 2 || mem <= 2) return "none";
  const small = window.matchMedia("(max-width: 767px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  return small || coarse || cores <= 4 ? "low" : "high";
}

/**
 * Mount a canvas only once the browser is idle and the element is near the viewport;
 * pause it (active=false) whenever it scrolls out, so only one WebGL scene renders at a time.
 */
export function useCanvasGate(ref: RefObject<HTMLElement | null>, rootMargin = "200px", { eager = false }: { eager?: boolean } = {}) {
  const [quality, setQuality] = useState<Quality>("none");
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const q = detectQuality();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only read after hydration; SSR renders the neutral state
    setQuality(q);
    if (q === "none" || !ref.current) return;
    const el = ref.current;
    let idle = 0;
    // Phones show the static SVG first. Non-eager scenes boot WebGL on the first touch/scroll;
    // eager ones (the hero) also start by themselves 1.5s after the page has loaded, so the 3D boot
    // never competes with the first paint.
    let interacted = q === "high";
    const deferAuto = eager && q === "low";
    let autoTimer = 0;
    const startAuto = () => {
      autoTimer = window.setTimeout(() => {
        interacted = true;
        tryMount();
      }, 1500);
    };
    if (deferAuto) {
      if (document.readyState === "complete") startAuto();
      else window.addEventListener("load", startAuto, { once: true });
    }
    let visible = false;
    const tryMount = () => {
      if (!visible || !interacted) return;
      if (eager) {
        setMounted(true);
        return;
      }
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: object) => number }).requestIdleCallback;
      if (ric) idle = ric(() => setMounted(true), { timeout: 1200 });
      else idle = window.setTimeout(() => setMounted(true), 300);
    };
    const events = ["pointerdown", "touchstart", "scroll", "keydown", "wheel"] as const;
    const onFirst = () => {
      interacted = true;
      events.forEach((e) => window.removeEventListener(e, onFirst));
      tryMount();
    };
    if (!interacted) events.forEach((e) => window.addEventListener(e, onFirst, { passive: true }));
    const io = new IntersectionObserver(
      ([entry]) => {
        setActive(entry.isIntersecting);
        visible = entry.isIntersecting;
        tryMount();
      },
      { rootMargin },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(idle);
      events.forEach((e) => window.removeEventListener(e, onFirst));
      window.removeEventListener("load", startAuto);
      clearTimeout(autoTimer);
    };
  }, [ref, rootMargin, eager]);

  return { quality, mounted, active };
}
