import type { CSSProperties } from "react";

/*
 * Scroll reveals are plain server-rendered markup. One shared observer (RevealObserver)
 * adds `.is-in`; CSS does the motion. Nothing here hydrates, which keeps the page light.
 */

/** Masked line-by-line rise. Pass lines as an array to control breaks precisely. */
export function RevealLines({
  lines,
  className = "",
  lineClassName = "",
  delay = 0,
  as: Tag = "h2",
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p";
}) {
  return (
    <Tag className={className} data-reveal="lines">
      {lines.map((line, i) => (
        <span key={i} className="-mt-[0.14em] block overflow-hidden pb-[0.06em] pt-[0.14em]">
          <span className={`block ${lineClassName}`} style={{ "--d": `${delay + i * 0.05}s` } as CSSProperties}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

export function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <div className={className} data-reveal="up" style={{ "--d": `${delay}s` } as CSSProperties}>
      {children}
    </div>
  );
}

/**
 * Renders "[PLACEHOLDER: x]" strings as a visible marker; anything else passes through.
 * `label` is the localized "to fill in" prefix.
 */
export function Ph({ children, label = "de completat" }: { children: string; label?: string }) {
  if (!children.startsWith("[PLACEHOLDER")) return <>{children}</>;
  return <span className="ph">{children.replace(/^\[PLACEHOLDER: /, `${label}: `).replace(/\]$/, "")}</span>;
}
