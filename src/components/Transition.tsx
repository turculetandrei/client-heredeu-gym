"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type Pending = { href: string; label?: string; accent?: string } | null;
const Ctx = createContext<(p: NonNullable<Pending>) => void>(() => {});

const EASE = [0.76, 0, 0.24, 1] as const;

/** Romanian pages are served from /ro internally; compare paths without that prefix. */
const norm = (p: string) => p.split("#")[0].replace(/^\/ro(?=\/|$)/, "") || "/";

/**
 * Page transition: a gold-edged curtain rises carrying the destination's name,
 * the route swaps underneath, then the curtain leaves upward.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, setPending] = useState<Pending>(null);
  const [covered, setCovered] = useState(false);
  const target = useRef<string | null>(null);

  const go = useCallback(
    (p: NonNullable<Pending>) => {
      if (norm(p.href) === norm(pathname)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(p.href);
        return;
      }
      target.current = p.href;
      router.prefetch(p.href);
      setPending(p);
    },
    [pathname, router],
  );

  useEffect(() => {
    if (pending && covered && target.current && norm(pathname) === norm(target.current)) {
      const t = setTimeout(() => {
        setPending(null);
        setCovered(false);
      }, 80);
      return () => clearTimeout(t);
    }
  }, [pathname, pending, covered]);

  return (
    <Ctx.Provider value={go}>
      {children}
      <AnimatePresence>
        {pending && (
          <motion.div
            key="curtain"
            aria-hidden
            className="fixed inset-0 z-[80] flex items-end bg-ink-2"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: EASE }}
            onAnimationComplete={(def) => {
              if (target.current && !covered && (def as { clipPath?: string }).clipPath === "inset(0% 0 0 0)") {
                setCovered(true);
                router.push(target.current);
              }
            }}
          >
            <div className="absolute inset-x-0 top-0 h-px" style={{ background: pending.accent ?? "var(--color-gold)" }} />
            <div className="w-full px-[var(--gutter)] pb-[8vh]">
              <motion.p
                className="eyebrow mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.12 }}
              >
                Heredeu Gold Gym
              </motion.p>
              <motion.p
                className="display text-[18vw] md:text-[12vw]"
                style={{ color: pending.accent ?? "var(--color-gold)" }}
                initial={{ y: "40%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, ease: EASE, delay: 0.05 }}
              >
                {pending.label ?? ""}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}

export const useGo = () => useContext(Ctx);

export function TransitionLink({
  href,
  label,
  accent,
  children,
  onClick,
  ...rest
}: React.ComponentProps<typeof Link> & { href: string; label?: string; accent?: string }) {
  const go = useContext(Ctx);
  return (
    <Link
      href={href}
      // the route is prefetched on click while the curtain covers the screen (0.7s),
      // so viewport prefetching would only add main-thread work on load
      prefetch={false}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || href.startsWith("#")) return;
        e.preventDefault();
        go({ href, label, accent });
      }}
    >
      {children}
    </Link>
  );
}
