import { pathFor } from "@/lib/data";
import { getI18n } from "@/lib/lang-server";
import { Magnetic } from "../Magnetic";
import { TransitionLink } from "../Transition";
import { RevealLines } from "../Reveal";

export async function Cta() {
  const { lang, d, c, q } = await getI18n();
  const quote = q.founder2018;
  return (
    <section className="relative overflow-hidden border-t border-line px-[var(--gutter)] py-[18vh]" aria-labelledby="cta-title">
      <p className="eyebrow">{d.cta.eyebrow}</p>
      <RevealLines
        as="h2"
        lines={[d.cta.l1, <span key="g" className="gold-text">{d.cta.l2}</span>]}
        className="display mt-8 text-[clamp(56px,11vw,200px)]"
      />
      <span id="cta-title" className="sr-only">
        {d.cta.sr}
      </span>
      <div className="mt-16 grid grid-cols-12 gap-y-10">
        <div className="col-span-12 max-w-md text-lg text-stone md:col-span-5">
          <p lang="ro">
            „{quote.text}” <span className="text-bone">— {quote.who}</span>
          </p>
          {quote.gist && (
            <p className="mt-3 text-base text-bone/70">
              <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.16em] text-gold">{d.story.translation}</span>
              {quote.gist}
            </p>
          )}
        </div>
        <ul className="col-span-12 flex flex-col gap-3 md:col-span-7 md:items-end">
          {c.locations.map((l) => (
            <li key={l.slug}>
              <Magnetic strength={0.2}>
                <TransitionLink
                  href={pathFor(lang, `/${l.slug}`)}
                  label={l.short}
                  accent={l.accent}
                  className="group inline-flex h-14 items-center gap-4 rounded-full border border-line pl-6 pr-2 transition-colors hover:border-transparent hover:bg-[var(--a)] hover:text-ink"
                  style={{ ["--a" as string]: l.accent }}
                >
                  <span className="font-mono text-[12px] uppercase tracking-[0.16em]">{l.short}</span>
                  <span className="hidden text-sm text-stone group-hover:text-ink/70 sm:inline">{l.address.replace(", Oradea", "")}</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-bone/5 group-hover:bg-ink group-hover:text-[var(--a)]" aria-hidden>
                    →
                  </span>
                </TransitionLink>
              </Magnetic>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
