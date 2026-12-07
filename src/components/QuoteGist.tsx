/** English pages show quotes in the original Romanian plus a clearly labelled translation. */
export function QuoteGist({ gist, label }: { gist: string; label: string }) {
  if (!gist) return null;
  return (
    <p className="mb-4 max-w-2xl text-base leading-relaxed text-bone/80">
      <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.16em] text-gold">{label}</span>
      {gist}
    </p>
  );
}
