"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Location } from "@/lib/data";
import { useI18n } from "../LangProvider";
import { finishPin, isDone } from "@/lib/once";

gsap.registerPlugin(ScrollTrigger);

const FRAMES = 14;
const STEP = 360;

/**
 * Gold Gym Two's hero: a one-point-perspective corridor (members describe the gym as one long corridor).
 * Scroll walks you down it. Pure CSS 3D, no WebGL.
 */
export function Corridor({ loc }: { loc: Location }) {
  const { d } = useI18n();
  const root = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const endZ = STEP * (FRAMES - 4);
    // after one walk-through the corridor stays at its end point, title back in place
    const finish = () => {
      gsap.set(world.current, { z: endZ });
      gsap.set(title.current, { opacity: 1, y: 0 });
    };
    const ctx = gsap.context(() => {
      if (isDone("corridor")) {
        finish();
        return;
      }
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.1}`,
          pin: true,
          scrub: 0.3,
          onLeave: (self) => finishPin(self, "corridor", finish),
        },
      });
      tl.to(world.current, { z: endZ, ease: "none" }, 0);
      tl.to(title.current, { opacity: 0, y: -60, ease: "power1.in", duration: 0.25 }, 0);
    }, root);
    // ambient drift so the corridor is alive before scrolling
    const breathe = gsap.to(world.current, { rotationY: 1.2, rotationX: -0.6, duration: 6, yoyo: true, repeat: -1, ease: "sine.inOut" });
    return () => {
      breathe.kill();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={root} className="relative h-[100svh] overflow-hidden bg-ink" aria-labelledby="loc-title">
      <div className="absolute inset-0" style={{ perspective: "520px", perspectiveOrigin: "50% 52%" }} aria-hidden>
        <div ref={world} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: "preserve-3d" }}>
          {Array.from({ length: FRAMES }).map((_, i) => (
            <div
              key={i}
              className="absolute border"
              style={{
                width: "min(92vw, 1400px)",
                height: "78svh",
                left: "calc(min(92vw, 1400px) / -2)",
                top: "-39svh",
                transform: `translateZ(${-i * STEP}px)`,
                borderColor: loc.accent,
                opacity: Math.max(0.08, 0.9 - i * 0.06),
              }}
            />
          ))}
          {/* floor line */}
          <div
            className="absolute"
            style={{
              width: 2,
              height: STEP * FRAMES,
              left: -1,
              top: "39svh",
              background: `linear-gradient(${loc.accent}, transparent)`,
              transform: "rotateX(90deg)",
              transformOrigin: "top center",
            }}
          />
        </div>
      </div>

      <div ref={title} className="relative z-10 flex h-full flex-col justify-end px-[var(--gutter)] pb-10">
        <p className="eyebrow" style={{ color: loc.accent }}>
          {loc.nickname} · {loc.district} · {d.loc.since} {loc.openedYear}
        </p>
        <h1 id="loc-title" className="display mt-4 text-[clamp(64px,15vw,260px)]">
          <span className="-mt-[0.14em] block overflow-hidden pt-[0.14em]"><span className="rise">Gold Gym</span></span>
          <span className="-mt-[0.14em] block overflow-hidden pt-[0.14em]"><span className="rise" style={{ color: loc.accent, animationDelay: "0.05s" }}>Two</span></span>
        </h1>
        <p className="fade-in mt-6 max-w-md text-lg text-bone/85" style={{ animationDelay: "0.23s" }}>
          {loc.tagline}
        </p>
      </div>
    </section>
  );
}
