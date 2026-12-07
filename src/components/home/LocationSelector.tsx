"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { pathFor, type Location } from "@/lib/data";
import { useI18n } from "../LangProvider";
import { TransitionLink, useGo } from "../Transition";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Small stylized stand-in until the owners supply photos of Two and Three. */
export function LocationGlyph({ loc, className = "" }: { loc: Location; className?: string }) {
  if (loc.slug === "gold-gym-two") {
    // one-point perspective corridor
    return (
      <svg viewBox="0 0 400 260" className={className} aria-hidden>
        <rect width="400" height="260" fill="#0f0d0a" />
        {Array.from({ length: 9 }).map((_, i) => {
          const s = 1 - i / 9;
          const w = 400 * s, h = 260 * s;
          return <rect key={i} x={200 - w / 2} y={130 - h / 2} width={w} height={h} fill="none" stroke={loc.accent} strokeOpacity={0.15 + (i / 9) * 0.7} />;
        })}
        {[0, 400].map((x) => [0, 260].map((y) => <line key={`${x}${y}`} x1={x} y1={y} x2="200" y2="130" stroke={loc.accent} strokeOpacity=".35" />))}
      </svg>
    );
  }
  // stacked floors, axonometric
  return (
    <svg viewBox="0 0 400 260" className={className} aria-hidden>
      <rect width="400" height="260" fill="#0f0d0a" />
      {[0, 1, 2].map((i) => {
        const y = 180 - i * 58;
        return (
          <g key={i}>
            <path d={`M200 ${y - 34} L320 ${y} L200 ${y + 34} L80 ${y} Z`} fill={loc.accent} fillOpacity={0.06 + i * 0.05} stroke={loc.accent} strokeOpacity={0.5 + i * 0.2} />
            <path d={`M80 ${y} L80 ${y + 10} L200 ${y + 44} L320 ${y + 10} L320 ${y}`} fill="none" stroke={loc.accent} strokeOpacity=".3" />
          </g>
        );
      })}
    </svg>
  );
}

function Preview({ loc }: { loc: Location }) {
  const { d } = useI18n();
  return (
    <motion.div
      key={loc.slug}
      className="absolute inset-0"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(100% 0 0 0)" }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      {loc.photos[0] ? (
        <motion.div className="h-full w-full" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 0.8, ease: EASE }}>
          <Image src={loc.photos[0].src} alt={loc.photos[0].alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
        </motion.div>
      ) : (
        <LocationGlyph loc={loc} className="h-full w-full" />
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent p-5 pt-16">
        <p className="eyebrow" style={{ color: loc.accent }}>
          {loc.nickname} · {d.selector.since} {loc.openedYear}
        </p>
        <p className="mt-1 text-sm text-bone/85">{loc.tagline}</p>
      </div>
    </motion.div>
  );
}

function OradeaMap({ active, setActive }: { active: number; setActive: (i: number) => void }) {
  const go = useGo();
  const { lang, d, c } = useI18n();
  const LOCATIONS = c.locations;
  return (
    <svg viewBox="0 0 100 80" className="h-full w-full" role="img" aria-labelledby="map-title">
      <title id="map-title">{d.selector.mapTitle}</title>
      <defs>
        <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M5 0H0V5" fill="none" stroke="#2a261f" strokeWidth=".15" />
        </pattern>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#f1d892" stopOpacity=".9" />
          <stop offset="1" stopColor="#f1d892" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="80" fill="url(#grid)" />
      {/* Crișul Repede, crossing the city west → east */}
      <path d="M-2 47 C 12 43, 22 50, 34 46 S 52 38, 62 44 S 82 50, 102 42" fill="none" stroke="#3a3326" strokeWidth="2.2" />
      <path d="M-2 47 C 12 43, 22 50, 34 46 S 52 38, 62 44 S 82 50, 102 42" fill="none" stroke="#5a4e38" strokeWidth=".25" strokeDasharray=".8 1.2" />
      <text x="78" y="39" fontSize="1.9" fill="#6f6656" fontFamily="var(--font-plex-mono)" letterSpacing=".2">{d.selector.river}</text>
      <text x="45" y="52.5" fontSize="1.9" fill="#6f6656" fontFamily="var(--font-plex-mono)" letterSpacing=".2">{d.selector.centre}</text>
      {/* the brand's path through the city: 2014 → 2021 → 2026 */}
      <path
        d={`M${LOCATIONS[0].mapPos.x} ${LOCATIONS[0].mapPos.y * 0.8} L${LOCATIONS[1].mapPos.x} ${LOCATIONS[1].mapPos.y * 0.8} L${LOCATIONS[2].mapPos.x} ${LOCATIONS[2].mapPos.y * 0.8}`}
        fill="none"
        stroke="#d4af5a"
        strokeOpacity=".45"
        strokeWidth=".25"
        strokeDasharray="1 1"
      />
      {LOCATIONS.map((l, i) => {
        const x = l.mapPos.x, y = l.mapPos.y * 0.8;
        const on = active === i;
        return (
          <g
            key={l.slug}
            onPointerEnter={() => setActive(i)}
            onClick={() => go({ href: pathFor(lang, `/${l.slug}`), label: l.short, accent: l.accent })}
            style={{ cursor: "pointer" }}
          >
            <circle cx={x} cy={y} r={on ? 9 : 5} fill="url(#glow)" style={{ transition: "r .6s cubic-bezier(.16,1,.3,1)" }} />
            <circle cx={x} cy={y} r={on ? 1.6 : 1.1} fill={l.accent} style={{ transition: "r .4s" }} />
            <circle cx={x} cy={y} r="3.2" fill="none" stroke={l.accent} strokeWidth=".2" strokeOpacity={on ? 1 : 0.4} />
            <text x={i === 2 ? x + 4.5 : x + 4.5} y={i === 2 ? y + 6 : y + 0.7} fontSize="2" fill={on ? "#ede6d8" : "#a39a89"} textAnchor={i === 2 ? "end" : "start"} fontFamily="var(--font-plex-mono)" letterSpacing=".15">
              {String(i + 1).padStart(2, "0")} {l.short.toUpperCase()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function LocationSelector() {
  const { lang, d, c } = useI18n();
  const LOCATIONS = c.locations;
  const [active, setActive] = useState(0);
  const loc = LOCATIONS[active];

  return (
    <section id="sali" className="scroll-mt-20 px-[var(--gutter)] py-[16vh]" aria-labelledby="sali-title">
      <div className="mb-14 grid grid-cols-12 gap-4">
        <p className="eyebrow col-span-12 md:col-span-3">{d.selector.eyebrow}</p>
        <h2 id="sali-title" className="display col-span-12 text-[clamp(48px,8vw,140px)] md:col-span-9">
          {d.selector.title} <span className="text-stone">{d.selector.titleB}</span>
        </h2>
      </div>

      <div className="grid grid-cols-12 gap-x-4 gap-y-10">
        <div className="relative col-span-12 aspect-[5/4] border border-line md:col-span-7">
          <OradeaMap active={active} setActive={setActive} />
          <p className="eyebrow absolute bottom-3 left-4 text-[9px]">{d.selector.schematic}</p>
        </div>

        <div className="col-span-12 flex flex-col md:col-span-5">
          <div className="relative hidden aspect-[16/10] overflow-hidden border border-line md:block">
            <AnimatePresence initial={false}>
              <Preview loc={loc} />
            </AnimatePresence>
          </div>

          <ul className="md:mt-6">
            {LOCATIONS.map((l, i) => (
              <li key={l.slug} className="border-b border-line first:border-t">
                <TransitionLink
                  href={pathFor(lang, `/${l.slug}`)}
                  label={l.short}
                  accent={l.accent}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-4 py-5"
                >
                  <span className="font-mono text-[11px] text-stone">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="display block text-4xl transition-colors duration-300 md:text-5xl" style={{ color: active === i ? l.accent : undefined }}>
                      {l.short}
                    </span>
                    <span className="mt-1 block text-sm text-stone">
                      {l.address} · {lang === "en" ? l.rating.value.replace(",", ".") : l.rating.value} ★ Google ({l.rating.count})
                    </span>
                  </span>
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-line transition-all duration-500 group-hover:border-transparent group-hover:bg-[var(--a)] group-hover:text-ink"
                    style={{ ["--a" as string]: l.accent }}
                    aria-hidden
                  >
                    →
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
