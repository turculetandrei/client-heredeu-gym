import { getI18n } from "@/lib/lang-server";
import { FadeUp, RevealLines } from "../Reveal";

export async function Why() {
  const { d } = await getI18n();
  const w = d.why;
  return (
    <section className="px-[var(--gutter)] py-[16vh]" aria-labelledby="why-title">
      <div className="grid grid-cols-12 gap-4">
        <p className="eyebrow col-span-12 md:col-span-3">{w.eyebrow}</p>
        <RevealLines
          lines={[w.lines[0], <span key="b" className="text-stone">{w.lines[1]}</span>]}
          className="display col-span-12 text-[clamp(48px,8vw,140px)] md:col-span-9"
        />
        <span id="why-title" className="sr-only">
          {w.sr}
        </span>
      </div>
      <ol className="mt-16 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
        {w.points.map((p, i) => (
          <li key={p.title} className="group relative border-b border-line py-10 sm:pr-8 lg:[&:nth-child(3n+2)]:px-8 lg:[&:nth-child(3n)]:pl-8">
            <FadeUp delay={(i % 3) * 0.08}>
              <span className="font-mono text-[11px] text-gold">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display mt-6 text-4xl md:text-[44px]">{p.title}</h3>
              <p className="mt-4 max-w-sm leading-relaxed text-stone">{p.body}</p>
            </FadeUp>
            <span className="absolute bottom-[-1px] left-0 h-px w-full origin-left scale-x-0 bg-gold transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100" aria-hidden />
          </li>
        ))}
      </ol>
    </section>
  );
}
