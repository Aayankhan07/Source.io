import type { SpringOptions, Transition, Variants } from "motion/react";

/** Shared landing motion. Only transform, opacity and SVG path length are animated. */

export const ENTER: Transition = { duration: 0.6, ease: [0.16, 1, 0.3, 1] };

/** Takes the steps out of wheel scrolling without the page feeling like it lags. */
export const SCROLL_SPRING: SpringOptions = { stiffness: 220, damping: 36, mass: 0.4, restDelta: 0.0005 };

export const VIEWPORT = { once: true, margin: "-60px" };

export const reveal: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: ENTER },
};
