"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { Button } from "@/components/ui/button";
import { SCROLL_SPRING } from "../motion";
import { FilmButton } from "./FilmButton";
import { HighlightStroke, SourcePage } from "./primitives";
import { SAMPLE } from "./sample";

/** Headline and actions are readable at once. The page below stays flat and comes closer on scroll. */
export function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, SCROLL_SPRING);
  const scale = useTransform(p, [0.15, 0.9], [0.9, 1]);
  const y = useTransform(p, [0.15, 0.9], [40, 0]);

  return (
    <section aria-label="Introduction" className="pt-28 sm:pt-36 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto text-center">
        <h1 className="text-[2.9rem] leading-[1.14] sm:text-7xl lg:text-[6.5rem] sm:leading-[1.1] lg:leading-[1.1]">
          Study notes that <span className="mark mark-draw hero-mark">show their source</span>.
        </h1>
        <p className="mt-6 sm:mt-8 text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto text-pretty">
          Add a PDF, recording or video. Source.io writes AI study notes with references back to the original, then makes
          flashcards, quizzes and a podcast from the same material.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild hierarchy="primary" className="h-12 px-7 text-base w-full sm:w-auto">
            <Link href="/auth?mode=signup">Start free</Link>
          </Button>
          <Button asChild className="h-12 px-7 text-base w-full sm:w-auto">
            <Link href="/demo/quantum">Open a sample</Link>
          </Button>
        </div>
        <div className="mt-3">
          <FilmButton />
        </div>
      </div>

      <div ref={ref} className="mt-10 sm:mt-14 max-w-6xl mx-auto">
        <motion.div data-m style={{ scale, y }} className="origin-top will-change-transform">
          <SourcePage className="shadow-float sm:px-20 sm:py-14 lg:px-32 lg:py-20">
            <p className="text-2xl sm:text-4xl lg:text-6xl font-semibold tracking-tight">{SAMPLE.title}</p>
            <div className="mt-6 sm:mt-8 space-y-4 lg:space-y-6 text-lg sm:text-xl lg:text-3xl lg:leading-relaxed leading-relaxed">
              <p>{SAMPLE.before}</p>
              <p>
                <HighlightStroke text={SAMPLE.passage} progress={p} range={[0.55, 0.95]} />
              </p>
              <p>{SAMPLE.after}</p>
            </div>
          </SourcePage>
        </motion.div>
      </div>
    </section>
  );
}
