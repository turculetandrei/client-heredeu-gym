/** Static, zero-JS gold plate used before WebGL loads and as the reduced-motion / low-end fallback. */
export function PlateFallback({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden>
      <defs>
        <radialGradient id="pf-face" cx="38%" cy="32%" r="80%">
          <stop offset="0" stopColor="#fbe7ad" />
          <stop offset=".35" stopColor="#d4af5a" />
          <stop offset=".7" stopColor="#8a6a26" />
          <stop offset="1" stopColor="#3a2b0e" />
        </radialGradient>
        <linearGradient id="pf-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2c8" />
          <stop offset=".3" stopColor="#c99d46" />
          <stop offset=".65" stopColor="#5e4415" />
          <stop offset="1" stopColor="#e2c27a" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="196" fill="url(#pf-rim)" />
      <circle cx="200" cy="200" r="172" fill="url(#pf-face)" />
      <circle cx="200" cy="200" r="168" fill="none" stroke="#5e4415" strokeOpacity=".6" />
      <circle cx="200" cy="200" r="70" fill="url(#pf-rim)" />
      <circle cx="200" cy="200" r="24" fill="#0b0a08" />
    </svg>
  );
}
