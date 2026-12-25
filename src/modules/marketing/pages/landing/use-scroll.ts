import { useEffect, useRef, useState } from "react";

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
 * Rounded to 1/500 so a still page never re-renders.
 */
export function useRunProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  useScrollFrame(() => {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const room = b.height - window.innerHeight;
    setP(Math.round(clamp01(room > 0 ? -b.top / room : 0) * 500) / 500);
  });
  return [ref, p] as const;
}

/** The design's phone layout, which starts at 640px wide. */
export function useSlim() {
  const query = "(max-width: 640px)";
  const [slim, setSlim] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setSlim(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return slim;
}
