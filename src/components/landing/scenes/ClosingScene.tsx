"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { SCROLL_SPRING } from "../motion";

/** The page folds shut and its cover carries the last call to action. */
export function ClosingScene() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, SCROLL_SPRING);
  const rotateX = useTransform(p, [0.1, 0.9], [-78, 0]);
  const under = useTransform(p, [0.5, 0.95], [1, 0]);

  return (
    <section ref={ref} aria-label="Get started" className="py-20 sm:py-32 px-4 sm:px-6">
      <div className="relative max-w-6xl mx-auto [perspective:1600px]">
        <motion.div
          aria-hidden="true"
          style={{ opacity: under }}
          className="scene-ghost absolute inset-0 rounded-2xl border border-border bg-card p-8 sm:p-14 space-y-4"
        >
          {[100, 94, 98, 60, 100, 88].map((w, i) => (
            <div key={i} className="h-2 rounded-full bg-accent" style={{ width: `${w}%` }} />
          ))}
        </motion.div>
        <motion.div
          data-m
          style={{ rotateX }}
          className="relative origin-top rounded-2xl bg-primary text-primary-foreground px-6 py-16 sm:px-16 sm:py-24 text-center will-change-transform"
        >
          <h2 className="text-4xl sm:text-6xl lg:text-7xl">Bring one thing you need to learn</h2>
          <p className="mt-4 text-lg opacity-80">Free to start. No card needed.</p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href="/auth?mode=signup"
              className="h-12 px-7 rounded-md bg-primary-foreground text-primary font-medium inline-flex items-center justify-center hover:opacity-90 transition-opacity"
            >
              Start free
            </Link>
            <Link
              href="/demo/quantum"
              className="h-12 px-7 rounded-md border border-primary-foreground/40 font-medium inline-flex items-center justify-center hover:border-primary-foreground transition-colors"
            >
              Open a sample
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
