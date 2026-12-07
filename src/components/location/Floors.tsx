"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { useCanvasGate } from "../three/useGate";
import { LocationGlyph } from "../home/LocationSelector";
import { useI18n } from "../LangProvider";
import { finishPin, isDone } from "@/lib/once";

gsap.registerPlugin(ScrollTrigger);
const FloorsScene = dynamic(() => import("../three/FloorsScene"), { ssr: false });

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Centerpiece of Gold Gym Three. Scroll pins the section: first the three levels separate,
 * then each level is brought forward in turn. Clicking a level (canvas or list) locks focus to it.
 */
export function Floors({ accent }: { accent: string }) {
  const { d, c } = useI18n();
  const FLOORS = c.floors;
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [scrollFloor, setScrollFloor] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const { quality, mounted, active: inView } = useCanvasGate(stage);
  const active = picked ?? scrollFloor;

  useEffect(() => {
    // after one pass the building stays open (levels separated) and is explored by clicking
    const finish = () => {
      progress.current = 0.3;
      setScrollFloor(null);
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || isDone("floors")) {
      finish();
      return;
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: () => `+=${window.innerHeight * 1.6}`,
        pin: true,
        scrub: true,
        onUpdate: (self) => {
          progress.current = self.progress;
          const p = self.progress;
          // 0–.3 explode, then floors 0,1,2 take a third each of the remainder
          setScrollFloor(p < 0.32 ? null : Math.min(2, Math.floor(((p - 0.32) / 0.68) * 3)));
        },
        onLeave: (self) => finishPin(self, "floors", finish),
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const onSelect = useCallback((i: number) => setPicked((cur) => (i < 0 || cur === i ? null : i)), []);
  const floor = active !== null ? FLOORS[active] : null;
  const three = c.locations[2];

  return (
    <section ref={root} className="relative h-[100svh] overflow-hidden" aria-labelledby="floors-title">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between px-[var(--gutter)] pt-24 md:pt-28">
        <div>
          <p className="eyebrow">{d.loc.architecture}</p>
          <h2 id="floors-title" className="display mt-3 text-[clamp(44px,7vw,120px)]">
            {d.loc.floorsL1}
            <br />
            <span style={{ color: accent }}>{d.loc.floorsL2}</span>
          </h2>
        </div>
        <p className="eyebrow hidden text-right md:block">
          {d.loc.floorsHint[0]}
          <br />
          {d.loc.floorsHint[1]}
        </p>
      </div>

      <div ref={stage} className="absolute inset-x-0 bottom-[30svh] top-[24svh] md:inset-0">
        {quality === "none" || !mounted ? (
          <div className="flex h-full items-center justify-center md:justify-end md:pr-[10vw] md:pt-24">
            <LocationGlyph loc={three} className="h-auto w-[86vw] max-w-[640px] opacity-80 md:w-[46vw]" />
          </div>
        ) : (
          <div className="h-full w-full md:pl-[22vw]">
            <FloorsScene progress={progress} active={active} onSelect={onSelect} accent={accent} running={inView} quality={quality === "high" ? "high" : "low"} />
          </div>
        )}
      </div>

      {/* floor list + detail */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-[var(--gutter)] pb-8 md:bottom-auto md:left-auto md:right-auto md:top-1/2 md:w-[30vw] md:-translate-y-1/4 md:pb-0">
        <ol className="flex gap-2 md:flex-col md:gap-0">
          {[2, 1, 0].map((i) => {
            const f = FLOORS[i];
            const on = active === i;
            return (
              <li key={i} className="flex-1 md:border-b md:border-line">
                <button
                  type="button"
                  onClick={() => onSelect(i)}
                  aria-pressed={on}
                  className="flex w-full flex-col items-start gap-1 border border-line px-3 py-3 text-left transition-colors md:border-0 md:px-0 md:py-4"
                  style={{ borderColor: on ? accent : undefined }}
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: on ? accent : "var(--color-stone)" }}>
                    {f.level}
                  </span>
                  <span className={`display text-base leading-tight transition-colors md:text-3xl ${on ? "text-bone" : "text-bone/50"}`}>{f.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-3 min-h-[84px] text-sm md:mt-4 md:min-h-[96px] md:text-base" aria-live="polite">
          <AnimatePresence mode="wait">
            {floor && (
              <motion.div key={floor.level} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
                <p className="text-stone">{floor.detail}</p>
                {floor.demo && <p className="ph mt-3 inline-block">{d.loc.floorsDemo}</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
