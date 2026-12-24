"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { HighlightStroke, PinnedScene, SourcePage, useBelow } from "./primitives";
import { SAMPLE } from "./sample";

/** Highlighting and lift-off take the first fifth; each output then gets an equal share. */
const START = 0.2;
const SHARE = (1 - START) / 5;
const windowOf = (i: number) => START + SHARE * i;

function Flashcard({ p }: { p: MotionValue<number> }) {
  const at = windowOf(1);
  const rotateY = useTransform(p, [at + SHARE * 0.4, at + SHARE * 0.7], [0, 180]);
  return (
    <div className="[perspective:1200px]">
      <motion.div style={{ rotateY }} className="scene-flip relative h-44 transform-style-3d will-change-transform">
        <div className="scene-face absolute inset-0 backface-hidden rounded-lg border border-border bg-background p-6 flex items-center font-serif text-xl">
          {SAMPLE.card.front}
        </div>
        <div className="scene-face scene-face-back absolute inset-0 backface-hidden rotate-y-180 rounded-lg border border-border bg-background p-6 flex items-center font-serif text-lg">
          {SAMPLE.card.back}
        </div>
      </motion.div>
    </div>
  );
}

function Quiz({ p }: { p: MotionValue<number> }) {
  const at = windowOf(2);
  const opacity = useTransform(p, [at + SHARE * 0.4, at + SHARE * 0.6], [0, 1]);
  return (
    <div>
      <p className="font-serif text-lg sm:text-xl leading-snug">{SAMPLE.quiz.question}</p>
      <ul className="mt-3 sm:mt-5 space-y-2">
        {SAMPLE.quiz.choices.map((c, i) => (
          <li key={c} className="relative rounded-md border border-border px-4 py-2 sm:py-3 text-sm flex justify-between">
            {c}
            {i === SAMPLE.quiz.correct && (
              <>
                <motion.span data-m aria-hidden="true" style={{ opacity }} className="absolute -inset-px rounded-md border-2 border-success" />
                <motion.span data-m style={{ opacity }} className="text-success">
                  <Check className="size-5" aria-label="Correct" />
                </motion.span>
              </>
            )}
          </li>
        ))}
      </ul>
      <motion.p data-m style={{ opacity }} className="mt-3 sm:mt-4 text-sm text-muted-foreground">{SAMPLE.quiz.why}</motion.p>
    </div>
  );
}

const WAVE = Array.from({ length: 48 }, (_, i) => {
  const h = 8 + 26 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37));
  return `M${i * 8 + 4} ${(40 - h).toFixed(1)}V${(40 + h).toFixed(1)}`;
}).join("");

function Podcast({ p }: { p: MotionValue<number> }) {
  const at = windowOf(3);
  const pathLength = useTransform(p, [at, at + SHARE * 0.85], [0, 1]);
  return (
    <div>
      <svg viewBox="0 0 384 80" className="w-full" aria-hidden="true">
        <path d={WAVE} stroke="hsl(var(--border))" strokeWidth="3.5" strokeLinecap="round" />
        <motion.path data-m d={WAVE} style={{ pathLength }} stroke="hsl(var(--foreground))" strokeWidth="3.5" fill="none" />
      </svg>
      <dl className="mt-3 sm:mt-5 space-y-2 sm:space-y-3">
        {SAMPLE.podcast.map((l) => (
          <div key={l.host}>
            <dt className="text-sm text-muted-foreground">{l.host}</dt>
            <dd className="font-serif text-lg leading-snug">{l.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const WAYS: { title: string; blurb: string; body: (p: MotionValue<number>) => ReactNode }[] = [
  {
    title: "Notes",
    blurb: "Structured, in the depth you choose.",
    body: () => (
      <div className="font-serif">
        <p className="text-2xl font-semibold">Decoherence</p>
        <p className="mt-3 text-lg leading-relaxed">
          Noise from the environment makes a qubit lose its state. It is the biggest engineering hurdle in today&apos;s
          quantum computers. <span className="citation-chip">p. 22</span>
        </p>
      </div>
    ),
  },
  { title: "Flashcards", blurb: "They come back when you're due to review them.", body: (p) => <Flashcard p={p} /> },
  { title: "Quiz", blurb: "Every answer is explained.", body: (p) => <Quiz p={p} /> },
  { title: "Podcast", blurb: "Two hosts, for when you can't look at a page.", body: (p) => <Podcast p={p} /> },
  {
    title: "Chat",
    blurb: "Ask anything. See the passages it used.",
    body: () => (
      <div className="space-y-4">
        <p className="ml-auto w-fit max-w-[85%] rounded-lg bg-primary text-primary-foreground px-4 py-2.5 text-sm">{SAMPLE.chat.question}</p>
        <p className="text-base leading-relaxed">
          {SAMPLE.chat.answer}<span className="citation-chip">1</span>
        </p>
      </div>
    ),
  },
];

function Way({ i, p, stacked }: { i: number; p: MotionValue<number>; stacked: boolean }) {
  const way = WAYS[i];
  const at = windowOf(i);
  const last = i === WAYS.length - 1;
  const opacity = useTransform(p, last ? [at - 0.02, at + 0.03] : [at - 0.02, at + 0.03, at + SHARE - 0.03, at + SHARE], last ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(p, last ? [at - 0.02, at + 0.03] : [at - 0.02, at + 0.03, at + SHARE - 0.03, at + SHARE], last ? [48, 0] : [48, 0, 0, -48]);
  const scale = useTransform(p, [at - 0.02, at + 0.03], [stacked ? 1 : 0.94, 1]);
  return (
    <motion.li data-m style={{ opacity, y, scale }} className="scene-layer inset-0 flex flex-col justify-center will-change-transform">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-8">
        <div className="mb-3 sm:mb-5">
          <h3 className="font-display text-2xl">{way.title}</h3>
          <p className="hidden sm:block text-sm text-muted-foreground mt-1">{way.blurb}</p>
        </div>
        {way.body(p)}
      </div>
    </motion.li>
  );
}

function Tick({ i, p }: { i: number; p: MotionValue<number> }) {
  const at = windowOf(i);
  const scaleX = useTransform(p, [at, at + SHARE], [0, 1]);
  return (
    <span className="flex-1 min-w-0 text-xs text-muted-foreground">
      <span className="block h-1 mb-1.5 rounded-full bg-accent overflow-hidden">
        <motion.span style={{ scaleX }} className="block h-full origin-left bg-foreground" />
      </span>
      {WAYS[i].title}
    </span>
  );
}

/** Signature scene: one passage is highlighted, lifts off the page and becomes five kinds of study material. */
export function FiveWaysScene() {
  const stacked = useBelow(1024);
  return (
    <PinnedScene id="modes" label="One page, five ways" length={4.2} phoneLength={3.8} className="flex items-center">
      {(p) => <FiveWaysStage p={p} stacked={stacked} />}
    </PinnedScene>
  );
}

function FiveWaysStage({ p, stacked }: { p: MotionValue<number>; stacked: boolean }) {
  // On wide screens the page opens filling the view, then pulls back to make room for what the passage becomes.
  const pageX = useTransform(p, [0.09, 0.16], [stacked ? "0%" : "56%", "0%"]);
  const zoom = useTransform(p, [0.08, 0.16], [stacked ? 1 : 1.75, 1]);
  const heading = useTransform(p, [0.11, 0.17], [stacked ? 1 : 0, 1]);
  const labels = useTransform(p, [0.1, 0.16], [0, 1]);
  const lift = useTransform(p, [0.11, 0.15], [0, 1]);
  const ghostX = useTransform(p, [0.14, 0.21], ["0%", stacked ? "0%" : "95%"]);
  const ghostY = useTransform(p, [0.11, 0.15, 0.21], [0, -10, stacked ? 160 : -10]);
  const ghostOpacity = useTransform(p, [0.11, 0.125, 0.18, 0.215], [0, 1, 1, 0]);
  const dim = useTransform(lift, [0, 1], [1, 0.68]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6">
      <motion.div data-m style={{ opacity: heading }} className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2 mb-4 lg:mb-12">
        <h2 className="text-2xl sm:text-5xl lg:text-6xl">One page, five ways to learn it</h2>
        <Link href="/demo/quantum" className="hidden sm:block text-sm underline underline-offset-4 text-muted-foreground hover:text-foreground">
          Try this document
        </Link>
      </motion.div>
      <div className="grid lg:grid-cols-2 gap-3 lg:gap-16 items-center">
        <motion.div data-m style={{ x: pageX, scale: zoom }} className="relative z-10">
          <SourcePage className="!p-4 lg:!p-10">
            <div className="text-sm sm:text-base lg:text-xl leading-relaxed space-y-4">
              <motion.p data-m style={{ opacity: dim }} className="hidden lg:block">{SAMPLE.before}</motion.p>
              <p className="relative">
                <HighlightStroke text={SAMPLE.passage} progress={p} range={[0.01, 0.1]} />
                <motion.span
                  aria-hidden="true"
                  style={{ x: ghostX, y: ghostY, opacity: ghostOpacity }}
                  className="scene-ghost absolute -inset-3 rounded-md bg-highlight text-highlight-foreground p-3 shadow-float will-change-transform"
                >
                  {SAMPLE.passage}
                </motion.span>
              </p>
              <motion.p data-m style={{ opacity: dim }} className="hidden lg:block">{SAMPLE.after}</motion.p>
            </div>
          </SourcePage>
        </motion.div>
        <div>
          <ul className="scene-stack relative h-[20.5rem] sm:h-[27rem]">
            {WAYS.map((w, i) => (
              <Way key={w.title} i={i} p={p} stacked={stacked} />
            ))}
          </ul>
          <motion.div aria-hidden="true" style={{ opacity: labels }} className="scene-ticks flex gap-1.5 mt-3">
            {WAYS.map((w, i) => (
              <Tick key={w.title} i={i} p={p} />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
