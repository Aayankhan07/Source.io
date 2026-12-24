"use client";

import { Check, Flame } from "lucide-react";
import { useStudyStreak } from "@/features/learning/useStudyStreak";
import { cn } from "@/lib/utils";

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/** Current streak, best streak and the last seven days. Real activity only: zero means zero. */
export function StreakCard() {
  const { streak, week, isLoading, isError } = useStudyStreak();
  const current = streak?.current ?? 0;
  const ready = !isLoading && !isError;
  const status = isError
    ? "Couldn't load your streak."
    : isLoading
      ? "Loading…"
      : current === 0
        ? "Review a few cards to start one."
        : streak?.activeToday
          ? "You've studied today."
          : "Study something today to keep it.";

  return (
    <div className="flex h-full flex-col">
      <h2 className="text-xl">Study streak</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{status}</p>
      <div className="my-auto flex items-center gap-4 py-6">
        <span
          className={cn(
            "grid size-16 shrink-0 place-items-center rounded-full",
            current > 0 ? "bg-streak/10 text-streak" : "bg-muted text-muted-foreground",
          )}
        >
          <Flame className={cn("size-8", current > 0 && "fill-current")} aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-4xl font-bold leading-tight">{ready ? days(current) : "–"}</p>
          <p className="text-sm text-muted-foreground">
            Best: {ready ? days(streak?.longest ?? 0) : "–"}
          </p>
        </div>
      </div>
      {ready && (
        <ol aria-label="Last seven days" className="grid grid-cols-7 gap-1">
          {week.map((d, i) => (
            <li key={i} className="flex flex-col items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-full border",
                  d.studied ? "border-streak bg-streak text-card" : i === 6 ? "border-border-strong" : "border-border bg-muted",
                )}
              >
                {d.studied && <Check className="size-4" aria-hidden="true" />}
              </span>
              {d.label}
              <span className="sr-only">{d.studied ? "studied" : "no activity"}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
