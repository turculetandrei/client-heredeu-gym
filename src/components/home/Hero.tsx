import { HeroCanvas } from "../three/HeroCanvas";
import { Magnetic } from "../Magnetic";
import { OpenNow } from "../OpenNow";
import { getI18n } from "@/lib/lang-server";

export async function Hero() {
  const { d } = await getI18n();
  const h = d.hero;
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden px-[var(--gutter)] pb-8 pt-24 md:pt-28" aria-labelledby="hero-title">
      {/* 3D plate sits behind the type, offset right — never centred */}
      <HeroCanvas className="absolute right-[-20vw] top-[9svh] h-[52svh] w-[110vw] md:right-[-4vw] md:top-[6svh] md:h-[78svh] md:w-[60vw]" />

      <div className="relative z-10 grid grid-cols-12 gap-4">
        <p className="eyebrow fade-in col-span-12 md:col-span-4" style={{ animationDelay: "0.27s" }}>
          {h.eyebrow}
        </p>
      </div>

      <div className="relative z-10 mt-auto">
        <h1 id="hero-title" className="display text-[clamp(64px,min(14vw,24svh),250px)]">
          <span className="-mt-[0.14em] block overflow-hidden pt-[0.14em]">
            <span className="rise">{h.l1}</span>
          </span>
          <span className="-mt-[0.14em] block overflow-hidden pt-[0.14em]">
            <span className="rise gold-text" style={{ animationDelay: "0.05s" }}>
              {h.l2}
            </span>
          </span>
        </h1>

        <div className="mt-8 grid grid-cols-12 items-end gap-y-8 border-t border-line pt-6 md:mt-10">
          <p className="fade-in col-span-12 max-w-md text-lg leading-snug text-bone/90 md:col-span-5" style={{ animationDelay: "0.23s" }}>
            {h.body}
          </p>
          <div className="fade-in col-span-12 flex flex-wrap items-center gap-x-10 gap-y-4 md:col-span-7 md:justify-end" style={{ animationDelay: "0.32s" }}>
            <OpenNow />
            <Magnetic>
              <a
                href="#sali"
                className="group inline-flex h-14 items-center gap-4 rounded-full bg-gold pl-7 pr-2 font-mono text-[12px] uppercase tracking-[0.16em] text-ink transition-colors hover:bg-gold-hi"
              >
                {h.cta}
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-gold transition-transform duration-500 group-hover:rotate-90" aria-hidden>
                  ↓
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
