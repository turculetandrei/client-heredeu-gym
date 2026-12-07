import { pathFor, type LocationSlug } from "@/lib/data";
import { getI18n } from "@/lib/lang-server";
import { TransitionLink } from "../Transition";

export async function NextLocation({ current }: { current: LocationSlug }) {
  const { lang, d, c } = await getI18n();
  const i = c.locations.findIndex((l) => l.slug === current);
  const next = c.locations[(i + 1) % c.locations.length];
  return (
    <section className="border-t border-line">
      <TransitionLink
        href={pathFor(lang, `/${next.slug}`)}
        label={next.short}
        accent={next.accent}
        className="group block px-[var(--gutter)] py-[12vh]"
      >
        <p className="eyebrow">
          {d.loc.next} · {next.nickname}
        </p>
        <p className="display mt-6 flex items-end justify-between gap-6 text-[clamp(56px,13vw,220px)]">
          <span className="transition-colors duration-500 group-hover:text-[var(--n)]" style={{ ["--n" as string]: next.accent }}>
            {next.short}
          </span>
          <span className="mb-[0.15em] text-[0.35em] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-4" aria-hidden>
            →
          </span>
        </p>
        <p className="mt-4 text-stone">{next.address}</p>
      </TransitionLink>
    </section>
  );
}
