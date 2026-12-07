"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Location } from "@/lib/data";
import { useI18n } from "../LangProvider";

gsap.registerPlugin(ScrollTrigger);

/** Gold Gym (Ioșia): the real hall, full bleed, with an ultra-slow push-in and scroll parallax. */
export function PhotoHero({ loc }: { loc: Location }) {
  const { d } = useI18n();
  const root = useRef<HTMLElement>(null);
  const img = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(img.current, { scale: 1.18 }, { scale: 1.04, duration: 1.6, ease: "expo.out" });
      gsap.to(img.current, { yPercent: 18, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  const photo = loc.photos[0];
  return (
    <section ref={root} className="relative h-[100svh] overflow-hidden" aria-labelledby="loc-title">
      <div ref={img} className="absolute inset-0 will-change-transform">
        <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,10,8,.55)_0%,rgba(11,10,8,.15)_35%,rgba(11,10,8,.92)_100%)]" />
      <div className="absolute inset-0 mix-blend-color" style={{ background: loc.accentDeep, opacity: 0.35 }} />
      <div className="relative z-10 flex h-full flex-col justify-end px-[var(--gutter)] pb-10">
        <p className="eyebrow fade-in" style={{ color: loc.accent }}>
          {loc.nickname} · {loc.district} · {d.loc.since} {loc.openedYear}
        </p>
        <h1 id="loc-title" className="display mt-4 text-[clamp(64px,15vw,260px)]">
          <span className="-mt-[0.14em] block overflow-hidden pt-[0.14em]"><span className="rise">Gold Gym</span></span>
        </h1>
        <p className="fade-in mt-6 max-w-md text-lg text-bone/90" style={{ animationDelay: "0.18s" }}>
          {loc.tagline}
        </p>
      </div>
    </section>
  );
}
