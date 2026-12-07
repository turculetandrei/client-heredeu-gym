"use client";

import { useEffect, useState } from "react";
import type { Location } from "@/lib/data";
import { oradeaWeekday } from "@/lib/hours";
import { useI18n } from "../LangProvider";
import { OpenNow } from "../OpenNow";
import { Magnetic } from "../Magnetic";
import { Ph } from "../Reveal";


/** Map behind a click-to-load facade: no third-party iframe until the visitor asks for it. */
export function Visit({ loc }: { loc: Location }) {
  const { d, c } = useI18n();
  const V = d.loc;
  const [map, setMap] = useState(false);
  const [today, setToday] = useState(-1);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Oradea weekday is only known in the browser; SSR renders no highlight
  useEffect(() => setToday(oradeaWeekday()), []);
  const q = encodeURIComponent(`${loc.name}, ${loc.address}`);
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${q}`;

  return (
    <section className="px-[var(--gutter)] py-[14vh]" aria-labelledby="visit-title">
      <div className="grid grid-cols-12 gap-x-4 gap-y-12">
        <div className="col-span-12 md:col-span-5">
          <p className="eyebrow">{V.visit}</p>
          <h2 id="visit-title" className="display mt-4 text-[clamp(44px,6vw,96px)]">
            {loc.address.split(",")[0]}
          </h2>
          <p className="mt-2 text-stone">Oradea{loc.postal ? ` ${loc.postal}` : ""} · Bihor</p>

          <div className="mt-10 border-t border-line pt-6">
            <OpenNow />
            <table className="mt-6 w-full text-left">
              <caption className="sr-only">{V.hoursCaption}</caption>
              <tbody>
                {c.hours.map((h) => {
                  const on = h.dow.includes(today);
                  return (
                    <tr key={h.days} className="border-b border-line">
                      <th scope="row" className={`py-3 font-normal ${on ? "text-bone" : "text-stone"}`}>
                        {h.days} {on && <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: loc.accent }}>{V.today}</span>}
                      </th>
                      <td className="num py-3 text-right text-2xl">
                        {h.open} – {h.close}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-stone">{V.holidays}</p>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Magnetic>
              <a
                href={directions}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-14 items-center rounded-full px-7 font-mono text-[12px] uppercase tracking-[0.16em] text-ink"
                style={{ background: loc.accent }}
              >
                {V.directions}
              </a>
            </Magnetic>
            <Magnetic>
              <a href={`tel:${loc.phoneHref}`} className="inline-flex h-14 items-center rounded-full border border-line px-7 font-mono text-[12px] uppercase tracking-[0.16em] hover:border-bone">
                {loc.phone}
              </a>
            </Magnetic>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-6 text-sm">
            <div>
              <dt className="eyebrow">{V.byCar}</dt>
              <dd className="mt-2 text-stone">{loc.parking}</dd>
            </div>
            <div>
              <dt className="eyebrow">{V.byTransit}</dt>
              <dd className="mt-2 text-stone"><Ph label={d.ph}>{V.phTransit}</Ph></dd>
            </div>
          </dl>
        </div>

        <div className="relative col-span-12 min-h-[420px] overflow-hidden border border-line md:col-span-7">
          {map ? (
            <iframe
              title={V.mapTitle(loc.name)}
              src={`https://maps.google.com/maps?q=${q}&z=16&output=embed`}
              className="absolute inset-0 h-full w-full grayscale invert-[.9] hue-rotate-180 contrast-[.9]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <button
              type="button"
              onClick={() => setMap(true)}
              className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ink-2"
            >
              <span
                aria-hidden
                className="absolute inset-0 opacity-50"
                style={{
                  backgroundImage: "linear-gradient(to right, #221f19 1px, transparent 1px), linear-gradient(to bottom, #221f19 1px, transparent 1px)",
                  backgroundSize: "40px 40px",
                }}
              />
              <span className="relative flex h-5 w-5 items-center justify-center" aria-hidden>
                <span className="absolute h-full w-full animate-ping rounded-full opacity-50" style={{ background: loc.accent }} />
                <span className="h-3 w-3 rounded-full" style={{ background: loc.accent }} />
              </span>
              <span className="relative font-mono text-[11px] uppercase tracking-[0.18em] text-bone">{V.loadMap}</span>
              <span className="relative text-xs text-stone">{V.loadsGoogle}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
