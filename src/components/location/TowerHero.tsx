import Image from "next/image";
import type { Location } from "@/lib/data";
import { getI18n } from "@/lib/lang-server";

/** Gold Gym Three intro: architectural title plate, then the 3D floors take over below. */
export async function TowerHero({ loc }: { loc: Location }) {
  const { d } = await getI18n();
  return (
    <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-[var(--gutter)] pb-10 pt-28" aria-labelledby="loc-title">
      {/* the real floor (photo by the owner, Google Maps), fading into the blueprint */}
      {loc.photos[0] && (
        <div className="absolute inset-y-0 right-0 w-full md:w-[48vw]" aria-hidden={false}>
          <Image src={loc.photos[0].src} alt={loc.photos[0].alt} fill priority sizes="(min-width: 768px) 48vw, 100vw" className="object-cover object-center opacity-35 md:opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30 md:bg-gradient-to-r md:from-ink md:via-ink/50 md:to-transparent" />
        </div>
      )}
      {/* blueprint grid + level datum lines */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: `linear-gradient(to right, #1f1c16 1px, transparent 1px), linear-gradient(to bottom, #1f1c16 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          maskImage: "radial-gradient(ellipse at 70% 40%, #000 20%, transparent 75%)",
        }}
      />
      <div aria-hidden className="absolute inset-x-0 top-[22%] flex flex-col gap-[14svh] px-[var(--gutter)]">
        {["+2", "+1", "±0"].map((lvl, i) => (
          <div key={lvl} className="fade-in flex flex-row-reverse items-center gap-4 opacity-70" style={{ animationDelay: `${0.15 + i * 0.08}s` }}>
            <span className="font-mono text-[10px] tracking-[0.2em]" style={{ color: loc.accent }}>
              {d.loc.level} {lvl}
            </span>
            <span className="h-px flex-1" style={{ background: `linear-gradient(270deg, ${loc.accent}, transparent)` }} />
          </div>
        ))}
      </div>

      <div className="relative z-10">
        <p className="eyebrow fade-in" style={{ color: loc.accent }}>
          {loc.nickname} · {d.loc.openedOn}
        </p>
        <h1 id="loc-title" className="display mt-4 text-[clamp(64px,15vw,260px)]">
          <span className="-mt-[0.14em] block overflow-hidden pt-[0.14em]"><span className="rise">Gold Gym</span></span>
          <span className="-mt-[0.14em] block overflow-hidden pt-[0.14em]">
            <span className="rise" style={{ color: loc.accent, animationDelay: "0.05s" }}>Three</span>
          </span>
        </h1>
        <div className="mt-8 grid grid-cols-12 gap-y-6 border-t border-line pt-6">
          <p className="fade-in col-span-12 max-w-md text-lg text-bone/90 md:col-span-6" style={{ animationDelay: "0.23s" }}>
            {loc.intro}
          </p>
          <p className="eyebrow fade-in col-span-12 self-end md:col-span-6 md:text-right" style={{ animationDelay: "0.32s" }}>
            {d.loc.scrollDown}
          </p>
        </div>
      </div>
    </section>
  );
}
