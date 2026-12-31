import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/**
 * Runs `read` at most once a frame while the page scrolls or resizes, and once
 * on mount. Listens in the capture phase, as the design does, so a scroll inside
 * any container counts too.
 */
export function useScrollFrame(read: () => void) {
  const latest = useRef(read);
  useEffect(() => {
    latest.current = read;
  });

  useEffect(() => {
    let frame = 0;
    const look = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        latest.current();
      });
    };
    window.addEventListener("scroll", look, { capture: true, passive: true });
    window.addEventListener("resize", look);
    look();
    return () => {
      window.removeEventListener("scroll", look, { capture: true });
      window.removeEventListener("resize", look);
      cancelAnimationFrame(frame);
    };
  }, []);
}

/**
 * How far the visitor has scrolled through a tall "run" element, 0 to 1: 0 when
 * its top reaches the top of the screen, 1 when its bottom reaches the bottom.
 * Rounded to 1/1000 so a still page never re-renders.
 */
export function useRunProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  useScrollFrame(() => {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const room = b.height - window.innerHeight;
    setP(Math.round(clamp01(room > 0 ? -b.top / room : 0) * 1000) / 1000);
  });
  return [ref, p] as const;
}

/** True for visitors who asked their system for less motion. */
export const stillPlease = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

let told = false;

/**
 * The scenes only move when you scroll, so if you stop inside one that is not
 * done, the person behind you speaks up. Soon the first time; after that you
 * know, so it waits twice as long and never talks over your reading. `up` is
 * where the scene's top was when they last spoke.
 */
export function useNudge(run: RefObject<HTMLElement | null>, unfinished: boolean) {
  const [nudge, setNudge] = useState({ talk: false, up: 0 });
  const open = useRef(unfinished);
  useEffect(() => {
    open.current = unfinished;
  });

  useEffect(() => {
    let timer = 0;
    const scrolled = () => {
      clearTimeout(timer);
      setNudge((n) => (n.talk ? { ...n, talk: false } : n));
      timer = window.setTimeout(
        () => {
          const el = run.current;
          if (!el || !open.current) return;
          const v = window.innerHeight;
          const b = el.getBoundingClientRect();
          if (b.top > v * 0.72 || b.bottom < v - 1) return;
          told = true;
          setNudge({ talk: true, up: Math.max(0, Math.round(b.top)) });
        },
        told ? 4000 : 1800,
      );
    };
    window.addEventListener("scroll", scrolled, { capture: true, passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", scrolled, { capture: true });
    };
  }, [run]);

  return nudge;
}
