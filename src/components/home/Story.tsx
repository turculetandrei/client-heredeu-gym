import Image from "next/image";
import { getI18n } from "@/lib/lang-server";
import { FadeUp, RevealLines } from "../Reveal";
import { QuoteGist } from "../QuoteGist";

export async function Story() {
  const { d, q } = await getI18n();
  const s = d.story;
  const quote = q.founder2014;
  return (
    <section className="relative px-[var(--gutter)] py-[18vh]" aria-labelledby="story-title">
      <div className="grid grid-cols-12 gap-x-4 gap-y-16">
        <p className="eyebrow col-span-12 md:col-span-3">{s.eyebrow}</p>

        <div className="col-span-12 md:col-span-9">
          <RevealLines lines={s.lines} className="display text-[clamp(48px,8.5vw,148px)]" />
          <span id="story-title" className="sr-only">
            {s.sr}
          </span>
        </div>

        <FadeUp className="col-span-12 md:col-span-5 md:col-start-4">
          <p className="text-xl leading-relaxed text-bone/90">{s.p1}</p>
          <p className="mt-6 leading-relaxed text-stone">{s.p2}</p>
        </FadeUp>

        <FadeUp delay={0.1} className="col-span-12 md:col-span-4 md:col-start-9">
          <figure className="relative overflow-hidden border border-line bg-black">
            <Image src="/brand/logo-wide.webp" alt={s.emblemAlt} width={639} height={359} className="h-auto w-full opacity-90 grayscale" />
            <figcaption className="eyebrow border-t border-line px-4 py-3">{s.emblem}</figcaption>
          </figure>
        </FadeUp>

        <FadeUp className="col-span-12">
          <blockquote className="border-t border-line pt-10 md:grid md:grid-cols-12 md:gap-4">
            <p lang="ro" className="display text-[clamp(28px,3.6vw,56px)] leading-[1.1] md:col-span-9 md:col-start-4" style={{ textTransform: "none" }}>
              <span className="accent-text">„</span>
              {quote.text}
              <span className="accent-text">”</span>
            </p>
            <footer className="mt-6 md:col-span-9 md:col-start-4">
              <QuoteGist gist={quote.gist} label={s.translation} />
              <cite className="not-italic">
                <span className="text-bone">{quote.who}</span>
                <span className="text-stone">, {quote.where} · </span>
                <a href={quote.src} target="_blank" rel="noreferrer" className="text-stone underline decoration-line underline-offset-4 hover:text-gold">
                  {s.source}
                </a>
              </cite>
            </footer>
          </blockquote>
        </FadeUp>

        <ul className="col-span-12 grid grid-cols-2 border-t border-line md:grid-cols-4">
          {s.creds.map((c, i) => (
            <li key={c.k} className={`border-line py-8 pr-4 ${i % 2 ? "pl-4 md:pl-6" : "md:pl-0"} ${i > 0 ? "md:border-l md:pl-6" : ""}`}>
              <FadeUp delay={i * 0.06}>
                <p className="display text-4xl text-gold md:text-5xl">{c.k}</p>
                <p className="mt-2 text-sm text-stone">{c.v}</p>
              </FadeUp>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
