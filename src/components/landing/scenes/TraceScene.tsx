"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { CONTAINER, HEADING } from "../layout";
import { SCROLL_SPRING } from "../motion";
import { HighlightStroke, SourcePage } from "./primitives";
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

/** On a navy band, a line draws from a chat answer back to the passage it used as the section scrolls into view. */
export function TraceScene() {
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start 0.7", "end end"] });
  const p = useSpring(scrollYProgress, SCROLL_SPRING);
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
      if (b.left < el.offsetWidth / 4) {
        // Stacked: straight down from the reference to the top of the passage.
        const x1 = a.left + a.width / 2;
        const y1 = a.top + a.height + 2;
        const x2 = b.left + b.width * 0.7; // Clear of the file name above the passage.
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

  const pathLength = useTransform(p, [0.25, 0.65], [0, 1]);
  const lineOpacity = useTransform(p, [0.24, 0.26], [0, 1]);

  return (
    <section ref={section} aria-label="Trace it back" className="bg-foreground text-background py-16 sm:py-24">
      <div className={CONTAINER}>
        <h2 className={HEADING}>Don&apos;t take its word for it</h2>
        <p className="mt-4 text-lg leading-relaxed opacity-80 max-w-2xl text-pretty">
          Chat answers list the passages they used. Open one and read the original yourself.
        </p>
      </div>
      <div className={cn(CONTAINER, "mt-10 sm:mt-14")}>
        <div ref={stage} className="relative grid lg:grid-cols-[1fr_1.25fr] gap-12 lg:gap-28 items-center">
          <div className="space-y-5">
            <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-primary text-primary-foreground px-4 py-2.5">
              {SAMPLE.trace.question}
            </p>
            <p className="text-lg lg:text-xl leading-relaxed">
              {SAMPLE.trace.answer}{" "}
              <span className="whitespace-nowrap">
                {SAMPLE.trace.answerEnd}
                <span ref={chip} className="citation-chip">1</span>
              </span>
            </p>
          </div>
          <SourcePage file={SAMPLE.trace.file} className="border-transparent sm:p-10">
            <div className="space-y-4 text-lg lg:text-xl leading-relaxed">
              <p className="hidden sm:block text-muted-foreground">{SAMPLE.trace.before}</p>
              <p ref={passage}>
                <HighlightStroke text={SAMPLE.trace.passage} progress={p} range={[0.62, 0.95]} />
              </p>
              <p className="hidden sm:block text-muted-foreground">{SAMPLE.trace.after}</p>
            </div>
          </SourcePage>
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <motion.path
              data-m
              d={d}
              fill="none"
              stroke="hsl(var(--highlight))"
              strokeWidth="3"
              style={{ pathLength, opacity: lineOpacity }}
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
