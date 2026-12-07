import Image from "next/image";
import { getI18n } from "@/lib/lang-server";
import { FadeUp } from "../Reveal";
import { QuoteGist } from "../QuoteGist";

export async function Coaches() {
  const { d, c, q } = await getI18n();
  const k = d.coaches;
  const quote = q.paul;
  return (
    <section className="px-[var(--gutter)] py-[16vh]" aria-labelledby="coaches-title">
      <div className="grid grid-cols-12 gap-4">
        <p className="eyebrow col-span-12 md:col-span-3">{k.eyebrow}</p>
        <h2 id="coaches-title" className="display col-span-12 text-[clamp(48px,8vw,140px)] md:col-span-9">
          {k.title} <span className="gold-text">{k.titleGold}</span> {k.titleEnd}
        </h2>
      </div>

      <ul className="mt-16 grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
        {c.coaches.map((coach, i) => (
          <li key={coach.name} className="group bg-ink">
            <FadeUp delay={i * 0.06} className="flex h-full flex-col">
              <div className="relative aspect-[4/5] overflow-hidden bg-ink-2">
                <Image
                  src={coach.photo.src}
                  alt={coach.photo.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover object-top grayscale transition-[filter,transform] duration-500 group-hover:scale-[1.03] group-hover:grayscale-0"
                />
                <span className="absolute left-4 top-4 rounded-full bg-ink/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-gold">
                  {coach.gym}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="eyebrow text-gold">{coach.role}</p>
                <h3 className="display mt-3 text-4xl">{coach.name}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-stone">{coach.note}</p>
                <a
                  href={coach.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 self-start font-mono text-[11px] uppercase tracking-[0.16em] text-bone/80 underline decoration-line underline-offset-4 hover:text-gold"
                >
                  {k.profile} ↗
                </a>
              </div>
            </FadeUp>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-stone">{k.more}</p>

      <FadeUp className="mt-16 grid grid-cols-12 gap-4">
        <blockquote className="col-span-12 md:col-span-8 md:col-start-4">
          <p lang="ro" className="text-2xl leading-snug md:text-3xl">
            „{quote.text}”
          </p>
          <footer className="mt-4 text-sm text-stone">
            <QuoteGist gist={quote.gist} label={d.story.translation} />
            {quote.who}, {quote.where} ·{" "}
            <a href={quote.src} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-gold">
              {d.story.source}
            </a>
          </footer>
        </blockquote>
      </FadeUp>
    </section>
  );
}
