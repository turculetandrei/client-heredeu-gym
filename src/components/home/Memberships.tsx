"use client";

import { useState } from "react";
import { motion, LayoutGroup } from "motion/react";
import type { LocationSlug } from "@/lib/data";
import { Magnetic } from "../Magnetic";
import { useI18n } from "../LangProvider";

type Plan = { id: string; name: string; note: string; prices: { label?: string; value: number }[]; featured?: boolean };

export function Memberships() {
  const { d, c } = useI18n();
  const P = d.plans;
  const pr = c.prices;
  const filters: { id: LocationSlug | "all"; label: string }[] = [{ id: "all", label: P.all }, ...c.locations.map((l) => ({ id: l.slug, label: l.short }))];
  const [filter, setFilter] = useState<LocationSlug | "all">("all");
  const loc = c.locations.find((l) => l.slug === filter);
  const phoneLoc = loc ?? c.locations[0];

  const gold: Plan = { id: "gold", name: "GOLD", note: P.goldNote, prices: [{ label: P.month, value: pr.gold }], featured: true };
  let plans: Plan[];
  if (filter === "all") {
    const days = Object.values(pr.perGym).map((g) => g.day);
    plans = [
      gold,
      { id: "day", name: P.day, note: P.dayNoteAll, prices: [{ label: P.from, value: Math.min(...days) }] },
      { id: "student", name: P.student, note: P.studentNote, prices: [{ label: P.month, value: pr.perGym["gold-gym"].student }] },
      { id: "senior", name: P.senior, note: P.seniorNoteAll, prices: [{ label: P.month, value: pr.perGym["gold-gym"].senior ?? 0 }] },
    ];
  } else {
    const g = pr.perGym[filter];
    plans = [
      { id: "day", name: P.day, note: P.dayNote, prices: [{ value: g.day }] },
      ...(g.silver
        ? [{ id: "silver", name: "SILVER", note: P.silverNote(loc!.short), prices: g.silver.map((v, i) => ({ label: P.silverTerms[i], value: v })) }]
        : []),
      gold,
      { id: "student", name: P.student, note: P.studentNote, prices: [{ label: P.month, value: g.student }] },
      ...(g.senior ? [{ id: "senior", name: P.senior, note: P.seniorNote, prices: [{ label: P.month, value: g.senior }] }] : []),
      ...(g.aerobic ? [{ id: "aerobic", name: P.aerobic, note: P.aerobicNote, prices: [{ label: P.month, value: g.aerobic }] }] : []),
    ];
  }

  return (
    <section id="abonamente" className="scroll-mt-20 px-[var(--gutter)] py-[16vh]" aria-labelledby="plans-title">
      <div className="grid grid-cols-12 gap-4">
        <p className="eyebrow col-span-12 md:col-span-3">{P.eyebrow}</p>
        <div className="col-span-12 md:col-span-9">
          <h2 id="plans-title" className="display text-[clamp(48px,8vw,140px)]">
            {P.title} <span className="text-stone">{P.titleB}</span>
          </h2>
          <p className="mt-6 max-w-xl text-stone">{P.intro}</p>
        </div>
      </div>

      <LayoutGroup>
        <div role="radiogroup" aria-label={P.filter} className="mt-14 flex flex-wrap gap-2">
          {filters.map((f) => {
            const on = filter === f.id;
            const accent = c.locations.find((l) => l.slug === f.id)?.accent ?? "var(--color-gold)";
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setFilter(f.id)}
                className="relative h-11 rounded-full border border-line px-5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors"
                style={{ color: on ? "#0b0a08" : undefined }}
              >
                {on && <motion.span layoutId="plan-pill" className="absolute inset-0 rounded-full" style={{ background: accent }} transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="relative">{f.label}</span>
              </button>
            );
          })}
        </div>

        <motion.ul layout className="mt-10 grid grid-cols-1 border-l border-t border-line md:grid-cols-2 xl:grid-cols-3">
          {plans.map((p) => (
            <motion.li
              layout
              key={`${filter}-${p.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className={`relative flex flex-col border-b border-r border-line p-7 ${p.featured ? "bg-ink-2" : "bg-ink"}`}
            >
              {p.featured && <span className="absolute inset-x-0 top-0 h-[2px] bg-gold" aria-hidden />}
              <p className="eyebrow">{p.featured ? P.goldTag : loc ? loc.short : P.allGyms}</p>
              <h3 className={`display mt-5 text-5xl ${p.featured ? "gold-text" : ""}`}>{p.name}</h3>
              <p className="mt-3 min-h-[3em] text-sm leading-relaxed text-stone">{p.note}</p>
              <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
                {p.prices.map((x, i) => (
                  <div key={i}>
                    {x.label && <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">{x.label}</dt>}
                    <dd className="num text-4xl">
                      {x.value} <span className="text-lg text-stone">lei</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </motion.li>
          ))}
        </motion.ul>
      </LayoutGroup>

      <div className="grid grid-cols-1 border-l border-line md:grid-cols-3">
        <div className="border-b border-r border-line bg-ink p-7">
          <p className="eyebrow text-gold">{P.longTerm}</p>
          <ul className="mt-4 space-y-1">
            {pr.longTerm.map((x) => (
              <li key={x.months} className="flex justify-between text-sm">
                <span className="text-stone">{P.months(x.months)}</span>
                <span className="num text-xl">−{x.off}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-stone">{P.noStack}</p>
        </div>
        <div className="border-b border-r border-line bg-ink p-7">
          <p className="eyebrow text-gold">{P.loyalty}</p>
          <p className="num mt-4 text-3xl">−10%</p>
          <p className="mt-2 text-sm text-stone">{P.loyaltyNote}</p>
        </div>
        <div className="border-b border-r border-line bg-ink p-7">
          <p className="eyebrow text-gold">FAMILY</p>
          <p className="num mt-4 text-3xl">−10%</p>
          <p className="mt-2 text-sm text-stone">{P.familyNote}</p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-12 items-end gap-y-8">
        <div className="col-span-12 space-y-2 text-sm text-stone md:col-span-8">
          <p>
            <span className="text-gold">THREE · </span>
            {P.firstFree}
          </p>
          <p>{P.extra}</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em]">
            {P.sourceLabel}{" "}
            <a href={pr.source} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-gold">
              Instagram @heredeu.goldgym
            </a>
          </p>
        </div>
        <div className="col-span-12 md:col-span-4 md:text-right">
          <Magnetic>
            <a
              href={`tel:${phoneLoc.phoneHref}`}
              className="inline-flex h-14 items-center gap-3 rounded-full border border-gold px-7 font-mono text-[12px] uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold hover:text-ink"
            >
              {P.call} · {phoneLoc.phone}
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
