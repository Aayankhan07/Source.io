"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { PinnedScene } from "./primitives";

const ROLES = [
  { who: "Undergraduates", add: "A lecture recording and its slides", get: "Notes with the formulas worked through, and a quiz before the exam." },
  { who: "High school students", add: "A chapter for next week's test", get: "Cornell-style notes, worked examples and flashcards to review each day." },
  { who: "Postgraduates", add: "A dense clinical or legal text", get: "Deeper notes, comparison tables and case-style questions." },
  { who: "Researchers", add: "A paper you need to assess", get: "A critique of its methods and claims, with APA references." },
  { who: "Teachers", add: "The reading for Monday's class", get: "A lesson plan, discussion questions and a printable quiz." },
  { who: "Self-learners", add: "A talk you want to remember", get: "Balanced defaults you can adjust, and a podcast for the walk home." },
];

/** Role examples move sideways while you scroll. On phones they are a plain vertical list. */
export function RolesScene() {
  return (
    <PinnedScene id="personas" label="Made for how you study" length={2} phoneLength={0} className="scene-wide flex flex-col justify-center">
      {(p) => <RolesStage p={p} />}
    </PinnedScene>
  );
}

function RolesStage({ p }: { p: MotionValue<number> }) {
  const track = useRef<HTMLUListElement>(null);
  const [distance, setDistance] = useState(0);
  useEffect(() => {
    const measure = () => {
      const el = track.current;
      if (el) setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const x = useTransform(p, [0.05, 0.95], [0, -distance]);

  return (
    <>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 mb-8 md:mb-14">
        <h2 className="text-4xl sm:text-6xl lg:text-7xl">Made for how you study</h2>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
          Tell it who you are and it sets the depth and format. Change any of it later.
        </p>
      </div>
      <motion.ul
        ref={track}
        data-m
        style={{ x }}
        className="scene-track flex flex-col md:flex-row md:w-max gap-4 md:gap-6 px-4 sm:px-6 md:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]"
      >
        {ROLES.map((r) => (
          <li key={r.who} className="md:w-[25rem] rounded-2xl border border-border bg-card p-6 md:p-8 flex flex-col">
            <h3 className="font-display text-2xl md:text-3xl">{r.who}</h3>
            <p className="mt-5 text-sm text-muted-foreground">Add</p>
            <p className="text-lg">{r.add}</p>
            <p className="mt-4 text-sm text-muted-foreground">Get</p>
            <p className="text-lg">{r.get}</p>
          </li>
        ))}
      </motion.ul>
    </>
  );
}
