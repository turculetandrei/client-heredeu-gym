"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Distorter } from "./Distort";
import { Ph } from "../Reveal";
import { useI18n } from "../LangProvider";

export type GalleryItem = { src?: string; alt: string; caption: string; placeholder?: string };

/**
 * A horizontal strip the visitor drives: drag with the mouse (with a little inertia),
 * trackpad / shift+wheel, the arrow buttons or the keyboard. It never hijacks the page's
 * vertical scroll. Images counter-drift slightly as the strip moves, and a shared WebGL
 * layer distorts the hovered one.
 */
export function Gallery({ items, title, eyebrow, accent = "var(--color-gold)" }: { items: GalleryItem[]; title: React.ReactNode; eyebrow: string; accent?: string }) {
  const { d } = useI18n();
  const track = useRef<HTMLUListElement>(null);
  const distorter = useRef<Distorter | null>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0, lastX: 0, lastT: 0, v: 0, raf: 0 });
  const [dragging, setDragging] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });

  // parallax + edge state follow the strip's own horizontal scroll
  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const vw = window.innerWidth;
    el.querySelectorAll<HTMLElement>("[data-parallax]").forEach((img) => {
      const r = img.parentElement!.getBoundingClientRect();
      const p = (r.left + r.width / 2 - vw / 2) / vw; // -1..1 across the viewport
      img.style.transform = `translate3d(${p * -6}%, 0, 0) scale(1.14)`;
    });
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 });
  }, []);

  useEffect(() => {
    onScroll();
    window.addEventListener("resize", onScroll);
    return () => window.removeEventListener("resize", onScroll);
  }, [onScroll]);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
    const s = drag.current;
    const move = (e: PointerEvent) => distorter.current?.move(e);
    if (fine) window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      distorter.current?.destroy();
      distorter.current = null;
      cancelAnimationFrame(s.raf);
    };
  }, []);

  // ── mouse drag (touch uses native swipe) ──
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !track.current) return;
    const s = drag.current;
    cancelAnimationFrame(s.raf);
    Object.assign(s, { active: true, moved: false, startX: e.clientX, startScroll: track.current.scrollLeft, lastX: e.clientX, lastT: performance.now(), v: 0 });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = drag.current;
    const el = track.current;
    if (!s.active || !el) return;
    const dx = e.clientX - s.startX;
    if (!s.moved && Math.abs(dx) > 4) {
      s.moved = true;
      setDragging(true);
      el.setPointerCapture(e.pointerId);
      distorter.current?.leave();
    }
    if (!s.moved) return;
    el.scrollLeft = s.startScroll - dx;
    const now = performance.now();
    s.v = (e.clientX - s.lastX) / Math.max(1, now - s.lastT);
    s.lastX = e.clientX;
    s.lastT = now;
  };
  const endDrag = () => {
    const s = drag.current;
    const el = track.current;
    if (!s.active) return;
    s.active = false;
    setDragging(false);
    if (!s.moved || !el) return;
    s.moved = false;
    // short inertial glide
    let v = s.v * 16;
    const glide = () => {
      if (Math.abs(v) < 0.5) return;
      el.scrollLeft -= v;
      v *= 0.92;
      s.raf = requestAnimationFrame(glide);
    };
    s.raf = requestAnimationFrame(glide);
  };

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.getBoundingClientRect().width ?? 400) + 16), behavior: "smooth" });
  };

  const enter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || drag.current.active) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const img = e.currentTarget.querySelector("img");
    if (!img) return;
    distorter.current ??= Distorter.create();
    distorter.current?.enter(e.currentTarget, img);
    distorter.current?.move(e.nativeEvent);
  };
  const leave = () => distorter.current?.leave();

  const arrow =
    "flex h-12 w-12 items-center justify-center rounded-full border border-line transition-colors hover:border-gold hover:text-gold disabled:opacity-30 disabled:hover:border-line disabled:hover:text-bone";

  return (
    <section className="relative overflow-hidden py-[12vh]" aria-label={d.gallery.label}>
      <div className="mb-10 flex items-end justify-between gap-6 px-[var(--gutter)]">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="display mt-4 text-[clamp(44px,6.5vw,112px)]">{title}</h2>
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <span className="eyebrow mr-2">{d.gallery.scroll}</span>
          <button type="button" className={arrow} onClick={() => step(-1)} disabled={edges.start} aria-label={d.gallery.prev}>
            ←
          </button>
          <button type="button" className={arrow} onClick={() => step(1)} disabled={edges.end} aria-label={d.gallery.next}>
            →
          </button>
        </div>
      </div>
      <ul
        ref={track}
        tabIndex={0}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className={`flex gap-4 overflow-x-auto px-[var(--gutter)] pb-4 outline-offset-[-2px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          dragging ? "cursor-grabbing select-none" : "cursor-grab snap-x snap-mandatory md:snap-none"
        }`}
      >
        {items.map((it, i) => (
          <li key={i} className={`shrink-0 snap-start ${i % 3 === 1 ? "lg:mt-[8vh]" : ""}`}>
            <figure>
              <div
                className={`relative overflow-hidden bg-ink-2 ${i % 2 ? "h-[46svh] w-[74vw] lg:h-[52vh] lg:w-[34vw]" : "h-[46svh] w-[84vw] lg:h-[60vh] lg:w-[46vw]"}`}
                onPointerEnter={it.src ? enter : undefined}
                onPointerLeave={it.src ? leave : undefined}
              >
                {it.src ? (
                  <Image
                    data-parallax
                    src={it.src}
                    alt={it.alt}
                    fill
                    draggable={false}
                    sizes="(min-width: 1024px) 46vw, 84vw"
                    className="pointer-events-none scale-[1.14] select-none object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between border border-dashed p-6" style={{ borderColor: `color-mix(in srgb, ${accent} 40%, transparent)` }}>
                    <svg viewBox="0 0 100 60" className="h-[16vw] w-auto opacity-10 lg:h-[8vw]" aria-hidden>
                      <text x="0" y="56" fontSize="70" fontWeight="800" fill={accent} fontFamily="var(--font-big-shoulders)">
                        {String(i + 1).padStart(2, "0")}
                      </text>
                    </svg>
                    <span className="text-sm">
                      <Ph label={d.ph}>{it.placeholder ?? d.gallery.phPro("")}</Ph>
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mt-3 flex justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                <span>{it.caption}</span>
                <span>{String(i + 1).padStart(2, "0")}</span>
              </figcaption>
            </figure>
          </li>
        ))}
        <li aria-hidden className="w-[var(--gutter)] shrink-0 lg:w-[8vw]" />
      </ul>
    </section>
  );
}
