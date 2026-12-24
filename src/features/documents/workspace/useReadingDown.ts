import { useEffect, useState, type RefObject } from "react";

/** Below this much hidden content there is nothing to gain by moving the controls away. */
const MIN_ROOM = 240;
/** Hiding controls makes the page taller, which shifts the very end. Stay still there. */
const END_ZONE = 120;

/**
 * True while the reader moves down through any scroll area next to `ref`; false again as soon as
 * they move up, reach the top or `resetKey` changes.
 */
export function useReadingDown(ref: RefObject<HTMLElement | null>, resetKey: string) {
  const [down, setDown] = useState(false);

  useEffect(() => setDown(false), [resetKey]);

  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    let target: EventTarget | null = null;
    let last = 0;
    const onScroll = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLElement)) return;
      const room = el.scrollHeight - el.clientHeight;
      if (room < MIN_ROOM) return;
      const y = el.scrollTop;
      if (el !== target) {
        target = el;
        last = 0;
      }
      if (y > 40 && room - y < END_ZONE) {
        last = y;
        return;
      }
      if (Math.abs(y - last) < 8) return;
      setDown(y > last && y > 80);
      last = y;
    };
    // Scroll events do not bubble, but they can be captured on the way down.
    root.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => root.removeEventListener("scroll", onScroll, { capture: true });
  }, [ref]);

  return [down, setDown] as const;
}
