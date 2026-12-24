"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { HighlightStroke, PinnedScene, SourcePage } from "./primitives";
import { SAMPLE } from "./sample";

/** Position inside `stage` from layout alone, so transforms in progress do not shift it. */
function boxIn(stage: HTMLElement, el: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let n: HTMLElement | null = el; n && n !== stage; n = n.offsetParent as HTMLElement | null) {
    left += n.offsetLeft;
    top += n.offsetTop;
  }
  return { left, top, width: el.offsetWidth, height: el.offsetHeight };
}

/** From a chat answer, a line draws back to the passage it used, which lights up on the page. */
export function TraceScene() {
  return (
    <PinnedScene label="Trace it back" length={3} phoneLength={2.4} className="flex items-center">
      {(p) => <TraceStage p={p} />}
    </PinnedScene>
  );
}

function TraceStage({ p }: { p: MotionValue<number> }) {
  const stage = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const passage = useRef<HTMLParagraphElement>(null);
  const [d, setD] = useState("");

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      if (!chip.current || !passage.current) return;
      const a = boxIn(el, chip.current);
      const b = boxIn(el, passage.current);
      if (b.left < a.left + a.width) {
        // Stacked: straight down from the reference to the top of the passage.
        const x1 = a.left + a.width / 2;
        const y1 = a.top + a.height + 2;
        const x2 = b.left + b.width / 2;
        const y2 = b.top - 4;
        const m = (y1 + y2) / 2;
        setD(`M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`);
      } else {
        // Side by side: drop below the answer so the line never crosses its text, then run across.
        const x1 = a.left + a.width / 2;
        const y1 = a.top + a.height + 2;
        const x2 = b.left - 8;
        const y2 = b.top + b.height / 2;
        const turn = Math.max(x1 + 40, x2 - 110);
        const low = y1 + 40;
        setD(`M${x1} ${y1}Q${x1} ${low} ${x1 + 40} ${low}H${turn}C${x2 - 30} ${low} ${turn} ${y2} ${x2} ${y2}`);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  const pathLength = useTransform(p, [0.2, 0.55], [0, 1]);
  const lineOpacity = useTransform(p, [0.19, 0.21], [0, 1]);
  const page = useTransform(p, [0.1, 0.5], [0.7, 1]);
  const pageY = useTransform(p, [0, 0.5], [60, 0]);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6">
      <div className="max-w-2xl mb-6 lg:mb-14">
        <h2 className="text-3xl sm:text-5xl">Don&apos;t take its word for it</h2>
        <p className="mt-4 text-lg text-muted-foreground">
          Chat answers list the passages they used. Open one and read the original yourself.
        </p>
      </div>
      <div ref={stage} className="relative grid lg:grid-cols-[2fr_3fr] gap-12 lg:gap-32 items-center">
        <div className="space-y-4">
          <p className="ml-auto w-fit max-w-[90%] rounded-lg bg-primary text-primary-foreground px-4 py-2.5">{SAMPLE.chat.question}</p>
          <p className="text-lg leading-relaxed">
            {SAMPLE.chat.answer}
            <span ref={chip} className="citation-chip">1</span>
          </p>
        </div>
        <motion.div data-m style={{ y: pageY, opacity: page }}>
          <SourcePage className="!p-6 lg:!p-10">
            <div className="space-y-4 text-base lg:text-xl leading-relaxed">
              <p className="hidden lg:block text-muted-foreground">{SAMPLE.before}</p>
              <p ref={passage}>
                <HighlightStroke text={SAMPLE.passage} progress={p} range={[0.55, 0.85]} />
              </p>
              <p className="hidden sm:block text-muted-foreground">{SAMPLE.after}</p>
            </div>
          </SourcePage>
        </motion.div>
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <motion.path
            data-m
            d={d}
            fill="none"
            stroke="hsl(var(--foreground))"
            strokeWidth="2"
            style={{ pathLength, opacity: lineOpacity }}
          />
        </svg>
      </div>
    </div>
  );
}
