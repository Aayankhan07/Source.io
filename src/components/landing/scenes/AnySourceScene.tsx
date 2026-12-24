import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CONTAINER, HEADING, LEAD, SECTION } from "../layout";
import { Reveal } from "./primitives";

const BARS = [30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 75, 40, 85, 55, 30, 65, 90, 45];

const SOURCES: { label: string; detail: string; art: ReactNode }[] = [
  {
    label: "PDFs and Word files",
    detail: "Chapters, papers, handouts",
    art: (
      <div className="w-full space-y-2.5">
        {[90, 100, 96, 70, 84].map((w, i) => (
          <div key={i} className="h-1.5 rounded-full bg-accent" style={{ width: `${w}%` }} />
        ))}
      </div>
    ),
  },
  {
    label: "Recordings",
    detail: "MP3, WAV, M4A and video",
    art: (
      <div className="flex h-16 w-full items-center gap-1">
        {BARS.map((h, i) => (
          <div key={i} className="flex-1 rounded-full bg-primary" style={{ height: `${h}%` }} />
        ))}
      </div>
    ),
  },
  {
    label: "YouTube links",
    detail: "Lectures and explainers",
    art: (
      <div className="grid h-20 w-full place-items-center rounded-lg bg-foreground">
        <div className="ml-1 size-0 border-y-[10px] border-y-transparent border-l-[17px] border-l-background" />
      </div>
    ),
  },
  {
    label: "Pasted text",
    detail: "Your own notes, anything typed",
    art: <p className="text-base leading-relaxed">A qubit can hold a combination of 0 and 1 until it is measured.</p>,
  },
];

/** The kinds of source you can add. */
export function AnySourceScene() {
  return (
    <section id="how-it-works" aria-label="Any source" className={cn(CONTAINER, SECTION)}>
      <Reveal>
        <h2 className={HEADING}>Start with whatever you have</h2>
        <p className={LEAD}>Add one source. Source.io reads it from start to finish, then writes your notes from it.</p>
      </Reveal>
      <ul className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {SOURCES.map((s, i) => (
          <li key={s.label}>
            <Reveal delay={i * 0.06} className="flex h-full flex-col rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-soft">
              <div aria-hidden="true" className="flex h-28 items-center">
                {s.art}
              </div>
              <h3 className="mt-4 text-base sm:text-lg leading-snug">{s.label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.detail}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
