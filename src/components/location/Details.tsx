import type { Location } from "@/lib/data";
import { FadeUp, Ph, RevealLines } from "../Reveal";
import { getI18n } from "@/lib/lang-server";

export async function Intro({ loc }: { loc: Location }) {
  const { d } = await getI18n();
  return (
    <section className="px-[var(--gutter)] py-[14vh]">
      <div className="grid grid-cols-12 gap-x-4 gap-y-10">
        <p className="eyebrow col-span-12 md:col-span-3">{loc.nickname}</p>
        <FadeUp className="col-span-12 md:col-span-8">
          <p className="text-[clamp(24px,2.6vw,40px)] leading-[1.2]">{loc.intro}</p>
        </FadeUp>
      </div>
      <dl className="mt-16 grid grid-cols-2 border-t border-line md:grid-cols-4">
        {loc.facts.map((f, i) => (
          <FadeUp key={f.k} delay={i * 0.05} className={`py-8 ${i ? "md:border-l md:border-line md:pl-6" : ""} ${i % 2 ? "border-l border-line pl-4 md:pl-6" : ""}`}>
            <dt className="eyebrow">{f.k}</dt>
            <dd className="num mt-2 text-5xl md:text-6xl" style={{ color: i === 0 ? loc.accent : undefined }}>
              {f.v}
            </dd>
          </FadeUp>
        ))}
      </dl>
      {loc.verify && <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#e9b25a]">{d.loc.verify} {loc.verify}</p>}
    </section>
  );
}

export async function Zones({ loc }: { loc: Location }) {
  const { d } = await getI18n();
  return (
    <section className="px-[var(--gutter)] py-[14vh]" aria-labelledby="zones-title">
      <div className="grid grid-cols-12 gap-4">
        <p className="eyebrow col-span-12 md:col-span-3">{d.loc.zones}</p>
        <RevealLines lines={[d.loc.zonesL1, <span key="s" style={{ color: loc.accent }}>{d.loc.zonesL2}</span>]} className="display col-span-12 text-[clamp(44px,7vw,120px)] md:col-span-9" />
        <span id="zones-title" className="sr-only">{d.loc.zonesSr}</span>
      </div>
      <ol className="mt-14 border-t border-line">
        {loc.zones.map((z, i) => (
          <li key={z.title} className="group grid grid-cols-12 items-baseline gap-4 border-b border-line py-8 transition-colors hover:bg-ink-2">
            <span className="col-span-2 font-mono text-[11px] text-stone md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="display col-span-10 text-4xl transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-3 md:col-span-5 md:text-6xl">
              {z.title}
            </h3>
            <p className="col-span-12 text-stone md:col-span-5 md:col-start-8">{z.body}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-stone">
        {d.loc.brands} <span className="text-bone">{loc.brands}</span>
      </p>
    </section>
  );
}

export async function Amenities({ loc }: { loc: Location }) {
  const { d } = await getI18n();
  return (
    <section className="px-[var(--gutter)] py-[10vh]" aria-labelledby="amen-title">
      <div className="grid grid-cols-12 gap-4 border-t border-line pt-10">
        <h2 id="amen-title" className="eyebrow col-span-12 md:col-span-3">
          {d.loc.amenities}
        </h2>
        <ul className="col-span-12 flex flex-wrap gap-2 md:col-span-9">
          {loc.amenities.map((a) => (
            <li key={a} className="rounded-full border border-line px-5 py-2.5 text-sm">
              <Ph label={d.ph}>{a}</Ph>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
