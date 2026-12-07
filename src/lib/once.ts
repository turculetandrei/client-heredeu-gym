import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/components/SmoothScroll";

/*
 * Pinned scroll stories play once. When the visitor reaches the end, the pin is removed and the
 * section stays in its final state; scrolling back up (or returning to the page in the same visit)
 * never makes them scroll through it again.
 */

const key = (id: string) => `heredeu:done:${id}`;

export function isDone(id: string) {
  try {
    return sessionStorage.getItem(key(id)) === "1";
  } catch {
    return false;
  }
}

function markDone(id: string) {
  try {
    sessionStorage.setItem(key(id), "1");
  } catch {
    /* private mode — the section still finishes for this page view */
  }
}

/**
 * Remove a finished pin without a visible jump: the pin's spacer disappears, which pulls the rest of
 * the page up by the pin distance, so the scroll position moves up by the same amount.
 */
export function finishPin(self: ScrollTrigger, id: string, applyFinal: () => void) {
  markDone(id);
  requestAnimationFrame(() => {
    const distance = self.end - self.start;
    const target = Math.max(0, window.scrollY - distance);
    self.kill();
    applyFinal();
    // refresh first: it restores the scroll position it recorded, which would undo the correction
    ScrollTrigger.refresh();
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
    window.scrollTo(0, target);
    ScrollTrigger.update();
  });
}
