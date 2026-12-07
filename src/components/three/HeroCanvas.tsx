"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCanvasGate } from "./useGate";
import { PlateFallback } from "./PlateFallback";

const loadScene = () => import("./HeroScene");
const HeroScene = dynamic(loadScene, { ssr: false });

export function HeroCanvas({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { quality, mounted, active } = useCanvasGate(ref, "0px", { eager: true });
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const use3D = quality !== "none" && mounted;

  // desktops fetch the three.js chunk right away; phones fetch it when the scene mounts (just after load)
  useEffect(() => {
    if (quality === "high") void loadScene();
  }, [quality]);

  return (
    <div ref={ref} className={className}>
      <div
        className="absolute inset-0 flex items-center justify-center transition-opacity duration-300"
        style={{ opacity: use3D && ready ? 0 : 1 }}
      >
        <PlateFallback className="h-[84%] w-auto opacity-90 drop-shadow-[0_40px_80px_rgba(212,175,90,0.18)]" />
      </div>
      {use3D && (
        <div className="absolute inset-0 transition-opacity duration-300" style={{ opacity: ready ? 1 : 0 }}>
          <HeroScene active={active} quality={quality === "high" ? "high" : "low"} onReady={onReady} />
        </div>
      )}
    </div>
  );
}
