"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { SCROLL_SPRING, VIEWPORT, reveal } from "../motion";

/** True below `width` once mounted. Only changes how far things travel, never what is shown. */
export function useBelow(width: number) {
  const [below, setBelow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${width - 1}px)`);
    const update = () => setBelow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [width]);
  return below;
}

/**
 * A stage that stays put while the page scrolls past it. `children` receives 0 to 1 progress.
 * With reduced motion, no JavaScript or a very short screen, globals.css turns it into an
 * ordinary section: mark animated parts with `data-m` so they show their final state there.
 */
export function PinnedScene({
  id,
  label,
  length,
  phoneLength,
  className,
  children,
}: {
  id?: string;
  label: string;
  /** Scroll distance in viewport heights. */
  length: number;
  phoneLength: number;
  className?: string;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, SCROLL_SPRING);
  return (
    <section
      ref={ref}
      id={id}
      aria-label={label}
      className="scene"
      style={{ "--scene": `${length * 100}svh`, "--scene-phone": `${phoneLength * 100}svh` } as CSSProperties}
    >
      <div className={cn("scene-stage", className)}>{children(progress)}</div>
    </section>
  );
}

/** Fades content up once, as it enters. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      data-m
      className={className}
      variants={reveal}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

function Stroke({ word, progress, from, to }: { word: string; progress: MotionValue<number>; from: number; to: number }) {
  const scaleX = useTransform(progress, [from, to], [0, 1]);
  return (
    <span className="relative inline-block whitespace-pre">
      <motion.span
        data-m
        aria-hidden="true"
        style={{ scaleX }}
        className="absolute -inset-x-px top-[0.1em] bottom-[0.02em] origin-left bg-highlight"
      />
      <span className="relative">{word}</span>
    </span>
  );
}

/** Highlights text word by word as `progress` moves through `range`, wherever the lines happen to wrap. */
export function HighlightStroke({
  text,
  progress,
  range,
}: {
  text: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const words = text.split(" ");
  const step = (range[1] - range[0]) / words.length;
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <Stroke
            word={i < words.length - 1 ? `${w} ` : w}
            progress={progress}
            from={range[0] + step * i}
            to={range[0] + step * (i + 1)}
          />
          <wbr />
        </span>
      ))}
    </>
  );
}

/** A sample document, drawn as a printed page. */
export function SourcePage({
  children,
  className,
  file = "quantum_intro.pdf",
  page = "22",
}: {
  children: ReactNode;
  className?: string;
  file?: string;
  page?: string | null;
}) {
  return (
    <div className={cn("rounded-lg border border-border bg-card text-foreground p-6 sm:p-10 font-serif", className)}>
      <div className="flex justify-between font-sans text-xs text-muted-foreground mb-3 lg:mb-6">
        <span>{file}</span>
        {page && <span>{page}</span>}
      </div>
      {children}
    </div>
  );
}
