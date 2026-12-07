import { SITE, pathFor } from "@/lib/data";
import { getI18n } from "@/lib/lang-server";
import { TransitionLink } from "./Transition";

export async function Footer() {
  const { lang, d, c } = await getI18n();
  return (
    <footer className="border-t border-line px-[var(--gutter)] pb-10 pt-20">
      <div className="grid gap-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="display text-[clamp(56px,9vw,140px)]">
            <span className="gold-text">Heredeu</span>
          </p>
          <p className="mt-4 max-w-sm text-stone">{d.footer.tagline}</p>
        </div>
        <div className="grid gap-10 sm:grid-cols-3 md:col-span-7">
          {c.locations.map((l) => (
            <div key={l.slug}>
              <p className="eyebrow mb-3" style={{ color: l.accent }}>
                {l.nickname}
              </p>
              <TransitionLink href={pathFor(lang, `/${l.slug}`)} label={l.short} accent={l.accent} className="display text-3xl hover:text-gold">
                {l.short}
              </TransitionLink>
              <address className="mt-3 not-italic text-sm leading-relaxed text-stone">
                {l.address}
                <br />
                <a href={`tel:${l.phoneHref}`} className="text-bone hover:text-gold">
                  {l.phone}
                </a>
              </address>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-16 grid gap-6 border-t border-line pt-6 md:grid-cols-12">
        <ul className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-stone md:col-span-6">
          {c.hours.map((h) => (
            <li key={h.days}>
              {h.days}{" "}
              <span className="text-bone">
                {h.open}–{h.close}
              </span>
            </li>
          ))}
        </ul>
        <ul className="flex gap-6 font-mono text-[11px] uppercase tracking-[0.14em] md:col-span-4">
          <li>
            <a href={SITE.facebook} target="_blank" rel="noreferrer" className="hover:text-gold">
              Facebook
            </a>
          </li>
          <li>
            <a href={SITE.instagram} target="_blank" rel="noreferrer" className="hover:text-gold">
              Instagram
            </a>
          </li>
          <li>
            <a href={SITE.youtube} target="_blank" rel="noreferrer" className="hover:text-gold">
              YouTube
            </a>
          </li>
        </ul>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone md:col-span-2 md:text-right">{d.footer.demo}</p>
      </div>
    </footer>
  );
}
