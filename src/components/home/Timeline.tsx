"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "../LangProvider";
import { finishPin, isDone } from "@/lib/once";
import { Ph } from "../Reveal";

gsap.registerPlugin(ScrollTrigger);

// Known floor area at each step (sources: bihon 2014 → 1.000+ m², crisana 2021 → ~800 m²).
// Ioșia's post-expansion area and Three's area are unknown, so the count stops at what is documented.
const AREA = [1000, 1800, 1800, 1800];

const fmtInt = (n: number) => String(n);

function Counter({ value, format = fmtInt }: { value: number; format?: (n: number) => string }) {
  const el = useRef<HTMLSpanElement>(null);
  const cur = useRef({ v: value });
  useEffect(() => {
    const tween = gsap.to(cur.current, {
      v: value,
      duration: 0.45,
      ease: "power3.out",
      onUpdate: () => {
        if (el.current) el.current.textContent = format(Math.round(cur.current.v));
      },
    });
    return () => {
      tween.kill();
    };
  }, [value, format]);
  return <span ref={el}>{format(value)}</span>;
}

const fmtAreaRo = (n: number) => n.toLocaleString("ro-RO");
const fmtAreaEn = (n: number) => n.toLocaleString("en-GB");

export function Timeline() {
  const { lang, d, c } = useI18n();
  const TIMELINE = c.timeline;
  const T = d.timeline;
  const fmtArea = lang === "en" ? fmtAreaEn : fmtAreaRo;
  const YEARS = TIMELINE.map((s) => Number(s.year));
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  // once the story has been scrolled through it stays finished; the years become clickable instead
  const [done, setDone] = useState(false);

  useEffect(() => {
    const finish = () => {
      setDone(true);
      setStep(3);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || isDone("timeline")) {
      finish();
      return;
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: () => `+=${window.innerHeight * 1.5}`,
        pin: pin.current,
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (bar.current) bar.current.style.transform = `scaleX(${p})`;
          setStep(Math.min(3, Math.floor(p * 4 * 0.999)));
        },
        onLeave: (self) => finishPin(self, "timeline", finish),
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const t = TIMELINE[step];

  return (
    <section ref={root} className="relative" aria-labelledby="timeline-title">
      <div ref={pin} className="flex min-h-[100svh] flex-col justify-between px-[var(--gutter)] py-24 md:py-28">
        <div className="flex items-baseline justify-between">
          <p className="eyebrow">{T.eyebrow}</p>
          <h2 id="timeline-title" className="eyebrow text-right">
            {T.route}
          </h2>
        </div>

        <div className="grid grid-cols-12 items-end gap-4">
          <div className="col-span-12 md:col-span-7">
            <p className="num relative text-[clamp(120px,30vw,460px)] leading-[0.8] tracking-[-0.03em]" aria-live="polite">
              <span className="gold-text">
                <Counter value={YEARS[step]} />
              </span>
            </p>
          </div>
          <div className="col-span-12 md:col-span-5 md:pb-6">
            <div key={step} className="fade-in">
              <p className="display text-5xl md:text-6xl">{t.title}</p>
              <p className="mt-4 max-w-sm text-lg leading-snug text-bone/85">{t.body}</p>
            </div>
          </div>
        </div>

        <div>
          <div className="relative mb-8 h-px bg-line">
            <div ref={bar} className="absolute inset-0 origin-left bg-gold transition-transform duration-300" style={{ transform: done ? `scaleX(${step / 3})` : "scaleX(0)" }} />
            <ol className="absolute inset-x-0 -top-[5px] flex justify-between">
              {TIMELINE.map((s, i) => (
                <li key={s.year}>
                  <button
                    type="button"
                    disabled={!done}
                    onClick={() => setStep(i)}
                    aria-pressed={done ? i === step : undefined}
                    className="group/y -m-3 flex flex-col items-center p-3 enabled:cursor-pointer"
                  >
                    <span className={`h-[11px] w-[11px] rounded-full border transition-colors duration-300 group-enabled/y:group-hover/y:border-gold ${i <= step ? "border-gold bg-gold" : "border-stone bg-ink"}`} />
                    <span className={`mt-3 font-mono text-[10px] tracking-[0.14em] ${i === step ? "text-gold" : "text-stone"}`}>{s.year}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <dl className="mt-14 grid grid-cols-2 gap-y-6 md:grid-cols-5">
            <div>
              <dt className="eyebrow">{T.gyms}</dt>
              <dd className="num mt-1 text-5xl md:text-6xl"><Counter value={t.gyms} /></dd>
            </div>
            <div>
              <dt className="eyebrow">{T.years}</dt>
              <dd className="num mt-1 text-5xl md:text-6xl"><Counter value={YEARS[step] - 2014} /></dd>
            </div>
            <div>
              <dt className="eyebrow">{T.area}</dt>
              <dd className="num mt-1 text-5xl md:text-6xl"><Counter value={AREA[step]} format={fmtArea} />+</dd>
            </div>
            <div>
              <dt className="eyebrow">{T.members}</dt>
              <dd className="mt-3 text-base"><Ph label={d.ph}>{T.phMembers}</Ph></dd>
            </div>
            <div>
              <dt className="eyebrow">{T.machines}</dt>
              <dd className="mt-3 text-base"><Ph label={d.ph}>{T.phMachines}</Ph></dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
