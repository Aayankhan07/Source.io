"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { VIEWPORT, reveal } from "../motion";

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
  file,
  page,
}: {
  children: ReactNode;
  className?: string;
  file: string;
  page?: number;
}) {
  return (
    <div className={cn("rounded-lg border border-border bg-card text-foreground p-5 sm:p-7 font-serif", className)}>
      <div className="flex justify-between gap-4 font-sans text-xs text-muted-foreground mb-4">
        <span>{file}</span>
        {page && <span>Page {page}</span>}
      </div>
      {children}
    </div>
  );
}
