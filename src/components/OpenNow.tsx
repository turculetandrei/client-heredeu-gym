"use client";

import { useEffect, useState } from "react";
import { getOpenState, type OpenState } from "@/lib/hours";
import { useI18n } from "./LangProvider";

/** Live open/closed indicator in Oradea time. All 3 gyms share the same hours. */
export function OpenNow({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  const { d } = useI18n();
  const [s, setS] = useState<OpenState | null>(null);
  useEffect(() => {
    const update = () => setS(getOpenState(d.open));
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, [d]);

  return (
    <p className={`flex items-center gap-2.5 ${className}`} aria-live="polite">
      <span className="relative flex h-2 w-2" aria-hidden>
        {s?.open && <span className="absolute inset-0 animate-ping rounded-full bg-[#7fd18b] opacity-60" />}
        <span className={`relative h-2 w-2 rounded-full ${s ? (s.open ? "bg-[#7fd18b]" : "bg-[#d0705a]") : "bg-stone"}`} />
      </span>
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-bone">{s ? s.label : d.open.hours}</span>
      {!compact && s && <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone">· {s.detail}</span>}
    </p>
  );
}
