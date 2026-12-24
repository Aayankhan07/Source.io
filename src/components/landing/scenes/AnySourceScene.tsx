"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { PinnedScene, useBelow } from "./primitives";

const BARS = [30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 75, 40, 85, 55, 30, 65, 90, 45];

const FRAGMENTS: { label: string; detail: string; from: [number, number, number]; rest: [number, number]; art: ReactNode }[] = [
  {
    label: "PDFs and Word files",
    detail: "Chapters, papers, handouts",
    from: [-32, 1, -10],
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
    from: [33, 2, 8],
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
    from: [-29, 22, 7],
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
    from: [30, 24, -6],
    rest: [0, 5],
    art: <p className="font-serif text-base leading-snug">A qubit can hold a combination of 0 and 1 until it is measured.</p>,
  },
];

function Fragment({ f, i, p, phone }: { f: (typeof FRAGMENTS)[number]; i: number; p: MotionValue<number>; phone: boolean }) {
  const end = 0.5 + i * 0.1;
  const x = useTransform(p, [0, end], [phone ? "0vw" : `${f.from[0]}vw`, "0vw"]);
  const y = useTransform(p, [0, end], [phone ? `${4 + i * 24}svh` : `${f.from[1]}svh`, `${i * 4.5}rem`]);
  const rotate = useTransform(p, [0, end], [phone ? 0 : f.from[2], f.rest[0]]);
  const scale = useTransform(p, [0, end], [1.1 - i * 0.06, 1]);
  return (
    <motion.li
      data-m
      style={{ x, y, rotate, scale, zIndex: i }}
      className="scene-layer inset-x-0 top-0 rounded-lg border border-border bg-card p-5 shadow-float will-change-transform"
    >
      <p className="text-base font-medium leading-tight">{f.label}</p>
      <p className="text-sm text-muted-foreground mb-4">{f.detail}</p>
      {f.art}
    </motion.li>
  );
}

/** Four kinds of source drift in at different depths and settle into one stack. */
export function AnySourceScene() {
  const phone = useBelow(1024);
  return (
    <PinnedScene id="how-it-works" label="Any source" length={2.4} phoneLength={2} className="flex flex-col items-center justify-center px-4">
      {(p) => (
        <>
          <div className="relative z-10 text-center max-w-2xl mb-6 sm:mb-14">
            <h2 className="text-3xl sm:text-5xl">Start with whatever you have</h2>
            <p className="mt-4 text-lg text-muted-foreground">Add one source. Source.io reads it from start to finish.</p>
          </div>
          <ul className="scene-stack relative w-full max-w-xs sm:max-w-sm h-[22rem]">
            {FRAGMENTS.map((f, i) => (
              <Fragment key={f.label} f={f} i={i} p={p} phone={phone} />
            ))}
          </ul>
        </>
      )}
    </PinnedScene>
  );
}
