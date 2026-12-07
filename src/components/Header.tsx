"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { TransitionLink } from "./Transition";
import { pathFor, type Lang } from "@/lib/data";
import { OpenNow } from "./OpenNow";
import { useI18n } from "./LangProvider";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-baseline gap-2 leading-none ${className}`}>
      <span className="display text-[26px] tracking-[0.02em] text-bone">Heredeu</span>
      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold">Gold Gym</span>
    </span>
  );
}

/** Path without the language prefix, whatever form the router reports it in. */
export const barePath = (p: string) => p.replace(/^\/(ro|en)(?=\/|$)/, "") || "/";

function LangToggle({ className = "" }: { className?: string }) {
  const { lang, d } = useI18n();
  const bare = barePath(usePathname());
  return (
    <nav aria-label={d.nav.lang} className={`flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] ${className}`}>
      {(["ro", "en"] as Lang[]).map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span className="text-stone/40" aria-hidden>/</span>}
          {l === lang ? (
            <span aria-current="true" className="px-1 text-gold">
              {l}
            </span>
          ) : (
            <TransitionLink
              href={pathFor(l, bare)}
              hrefLang={l}
              lang={l}
              label={l === "en" ? "English" : "Română"}
              className="flex h-11 items-center px-1 text-bone/70 transition-colors hover:text-bone"
              aria-label={l === "en" ? "English version" : "Versiunea în română"}
            >
              {l}
            </TransitionLink>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Header() {
  const pathname = usePathname();
  const { lang, d, c } = useI18n();
  const bare = barePath(pathname);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // close the menu whenever the route changes (state adjusted during render, no effect)
  const [shownPath, setShownPath] = useState(pathname);
  if (pathname !== shownPath) {
    setShownPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const plans = `${pathFor(lang, "/")}#abonamente`;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${scrolled && !open ? "bg-ink/85 backdrop-blur-sm" : ""}`}>
      <div className="flex h-16 items-center justify-between px-[var(--gutter)] md:h-20">
        <TransitionLink href={pathFor(lang, "/")} label="Heredeu" className="relative z-10">
          <Wordmark />
          <span className="sr-only">{d.home}</span>
        </TransitionLink>

        <nav aria-label={d.nav.main} className="hidden items-center gap-10 lg:flex">
          {c.locations.map((l) => (
            <TransitionLink
              key={l.slug}
              href={pathFor(lang, `/${l.slug}`)}
              label={l.short}
              accent={l.accent}
              className="group relative font-mono text-[11px] uppercase tracking-[0.18em] text-bone/80 transition-colors hover:text-bone"
              aria-current={bare === `/${l.slug}` ? "page" : undefined}
            >
              {l.short}
              <span
                className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100 group-aria-[current=page]:scale-x-100"
                style={{ background: l.accent }}
              />
            </TransitionLink>
          ))}
          <Link href={plans} prefetch={false} className="font-mono text-[11px] uppercase tracking-[0.18em] text-bone/80 hover:text-bone">
            {d.nav.plans}
          </Link>
        </nav>

        <div className="relative z-10 flex items-center gap-6">
          <OpenNow compact className="hidden xl:flex" />
          <LangToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="flex h-11 items-center gap-3 lg:hidden"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.18em]">{open ? d.nav.close : d.nav.menu}</span>
            <span className="relative block h-3 w-6" aria-hidden>
              <span className={`absolute left-0 h-px w-full bg-bone transition-transform duration-500 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-px w-full bg-bone transition-transform duration-500 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 flex flex-col justify-end bg-ink px-[var(--gutter)] pb-10 pt-24 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label={d.nav.mobile} className="flex flex-col gap-2">
              {c.locations.map((l, i) => (
                <motion.div
                  key={l.slug}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 + i * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <TransitionLink href={pathFor(lang, `/${l.slug}`)} label={l.short} accent={l.accent} className="flex items-baseline justify-between border-b border-line py-4">
                    <span className="display text-[13vw]">{l.short}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color: l.accent }}>
                      {l.nickname}
                    </span>
                  </TransitionLink>
                </motion.div>
              ))}
              <Link href={plans} prefetch={false} onClick={() => setOpen(false)} className="display py-4 text-[13vw] text-stone">
                {d.nav.plans}
              </Link>
            </nav>
            <OpenNow className="mt-6" />
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
