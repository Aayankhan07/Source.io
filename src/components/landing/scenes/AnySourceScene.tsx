"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { PinnedScene, useBelow } from "./primitives";

const BARS = [30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 75, 40, 85, 55, 30, 65, 90, 45];

const FRAGMENTS: { label: string; detail: string; from: [number, number, number]; rest: [number, number]; art: ReactNode }[] = [
  {
    label: "PDFs and Word files",
    detail: "Chapters, papers, handouts",
    from: [2, -16, -10],
    rest: [-3, -4],
    art: (
      <div className="space-y-2">
        {[90, 100, 96, 70, 100, 84].map((w, i) => (
          <div key={i} className="h-1.5 rounded-full bg-accent" style={{ width: `${w}%` }} />
        ))}
      </div>
    ),
  },
  {
    label: "Recordings",
    detail: "MP3, WAV, M4A and video",
    from: [34, 4, 8],
    rest: [2.5, -1],
    art: (
      <div className="flex h-14 items-center gap-1">
        {BARS.map((h, i) => (
          <div key={i} className="flex-1 rounded-full bg-foreground" style={{ height: `${h}%` }} />
        ))}
      </div>
    ),
  },
  {
    label: "YouTube links",
    detail: "Lectures and explainers",
    from: [-1, 52, 7],
    rest: [-1.5, 2],
    art: (
      <div className="h-16 rounded-md bg-foreground grid place-items-center">
        <div className="ml-1 size-0 border-y-8 border-y-transparent border-l-[14px] border-l-background" />
      </div>
    ),
  },
  {
    label: "Pasted text",
    detail: "Your own notes, anything typed",
    from: [26, 44, -6],
    rest: [0, 5],
    art: <p className="font-serif text-base leading-snug">A qubit can hold a combination of 0 and 1 until it is measured.</p>,
  },
];

function Fragment({ f, i, p, phone }: { f: (typeof FRAGMENTS)[number]; i: number; p: MotionValue<number>; phone: boolean }) {
  const end = 0.5 + i * 0.1;
  const x = useTransform(p, [0, end], [phone ? "0vw" : `${f.from[0]}vw`, "0vw"]);
  const y = useTransform(p, [0, end], [phone ? `${4 + i * 24}svh` : `${f.from[1]}svh`, `${i * (phone ? 4.5 : 6.5)}rem`]);
  const rotate = useTransform(p, [0, end], [phone ? 0 : f.from[2], f.rest[0]]);
  const scale = useTransform(p, [0, end], [1.1 - i * 0.06, 1]);
  return (
    <motion.li
      data-m
      style={{ x, y, rotate, scale, zIndex: i }}
      className="scene-layer inset-x-0 top-0 rounded-lg border border-border bg-card p-5 lg:p-8 shadow-float will-change-transform"
    >
      <p className="text-base lg:text-2xl font-medium leading-tight">{f.label}</p>
      <p className="text-sm lg:text-base text-muted-foreground mb-4 lg:mb-6">{f.detail}</p>
      {f.art}
    </motion.li>
  );
}

/** Four kinds of source drift in at different depths and settle into one stack. */
export function AnySourceScene() {
  const phone = useBelow(1024);
  return (
    <PinnedScene id="how-it-works" label="Any source" length={1.7} phoneLength={1.6} className="flex items-center">
      {(p) => (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-6 sm:gap-12 lg:gap-20 items-center">
          <div className="relative z-10 text-center lg:text-left">
            <h2 className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl">Start with whatever you have</h2>
            <p className="mt-4 lg:mt-8 text-lg sm:text-xl text-muted-foreground">Add one source. Source.io reads it from start to finish.</p>
          </div>
          <ul className="scene-stack relative w-full mx-auto max-w-xs sm:max-w-sm lg:max-w-lg h-[22rem] lg:h-[33rem]">
            {FRAGMENTS.map((f, i) => (
              <Fragment key={f.label} f={f} i={i} p={p} phone={phone} />
            ))}
          </ul>
        </div>
      )}
    </PinnedScene>
  );
}
