"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { REVIEWS } from "@/lib/data";
import { useI18n } from "../LangProvider";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Reviews() {
  const { lang, d } = useI18n();
  const R = d.reviews;
  const REVIEWS_SORTED = [...REVIEWS].sort((a, b) => Number(b.lang === lang) - Number(a.lang === lang));
  const [i, setI] = useState(0);
  const r = REVIEWS_SORTED[i];
  const next = () => setI((v) => (v + 1) % REVIEWS.length);
  const prev = () => setI((v) => (v - 1 + REVIEWS.length) % REVIEWS.length);

  return (
    <section className="px-[var(--gutter)] py-[16vh]" aria-labelledby="reviews-title" aria-roledescription={R.carousel}>
      <div className="grid grid-cols-12 gap-4">
        <p className="eyebrow col-span-12 md:col-span-3">{R.eyebrow}</p>
        <div className="col-span-12 md:col-span-9">
          <h2 id="reviews-title" className="sr-only">{R.sr}</h2>
          <dl className="flex flex-wrap gap-x-12 gap-y-4">
            {R.ratings.map(([v, k]) => (
              <div key={k} className="flex items-baseline gap-3">
                <dt className="order-2 font-mono text-[11px] uppercase tracking-[0.14em] text-stone">{k}</dt>
                <dd className="order-1 num text-5xl text-gold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-stone">{R.note}</p>
        </div>
      </div>

      <div className="mt-16 grid min-h-[44vh] grid-cols-12 gap-4 border-t border-line pt-12">
        <div className="col-span-12 md:col-span-9 md:col-start-4" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <blockquote lang={r.lang}>
                <p className="display text-[clamp(36px,5.6vw,96px)] leading-[0.95]" style={{ textTransform: "none" }}>
                  <span className="text-gold">„</span>
                  {r.text}
                  <span className="text-gold">”</span>
                </p>
              </blockquote>
              <figcaption className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-stone">
                <span className="text-bone">{r.who}</span>
                <span>· {r.gym}</span>
                {lang === "en" && r.lang === "ro" && <span className="text-gold/80">{R.original}</span>}
                <a href={r.src} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-gold">
                  {R.public}
                </a>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between md:justify-end md:gap-8">
        <span className="font-mono text-[11px] tracking-[0.14em] text-stone">
          {String(i + 1).padStart(2, "0")} / {String(REVIEWS.length).padStart(2, "0")}
        </span>
        <div className="flex gap-3">
          <button type="button" onClick={prev} aria-label={R.prev} className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition-colors hover:border-gold hover:text-gold">
            ←
          </button>
          <button type="button" onClick={next} aria-label={R.next} className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition-colors hover:border-gold hover:text-gold">
            →
          </button>
        </div>
      </div>
    </section>
  );
}
