"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useStudyStreak } from "@/features/learning/useStudyStreak";
import { supabase } from "@/integrations/supabase/client";
import { accountKeys } from "@/lib/queryKeys";
import { cn } from "@/lib/utils";
import { useDashboardTelemetry } from "../hooks/useDashboardTelemetry";
import { useLeitnerBoxes } from "../hooks/useLeitnerBoxes";
import { bucketByDay, startOfLocalDay } from "../lib/activity";

type Period = 7 | 30;

/** Rows the user created since `sinceIso`. */
function useProgressCounts(sinceIso: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: accountKeys.weeklyProgress(user?.id, sinceIso),
    enabled: !!user?.id,
    staleTime: 30_000,
    queryFn: async () => {
      const head = { count: "exact", head: true } as const;
      const [docs, notes, cards, attempts] = await Promise.all([
        supabase.from("documents").select("id", head).gte("created_at", sinceIso),
        supabase.from("notes").select("id", head).gte("created_at", sinceIso),
        supabase.from("flashcards").select("id", head).gte("created_at", sinceIso),
        supabase.from("quiz_attempts").select("id", head).gte("created_at", sinceIso),
      ]);
      const firstError = docs.error ?? notes.error ?? cards.error ?? attempts.error;
      if (firstError) throw firstError;
      return {
        sources: docs.count ?? 0,
        notes: notes.count ?? 0,
        flashcards: cards.count ?? 0,
        quizzes: attempts.count ?? 0,
      };
    },
  });
}

/** Streak, daily activity, what was made and review progress. Real data only: zero means zero. */
export function ActivityPanel() {
  const [period, setPeriod] = useState<Period>(7);
  const sinceIso = useMemo(() => {
    const d = startOfLocalDay(new Date());
    d.setDate(d.getDate() - (period - 1));
    return d.toISOString();
  }, [period]);

  const { streak, isLoading: streakLoading, isError: streakError } = useStudyStreak();
  const telemetry = useDashboardTelemetry();
  const counts = useProgressCounts(sinceIso);
  const { data: boxes } = useLeitnerBoxes();

  const days = useMemo(
    () => bucketByDay(telemetry.data?.activityTimestamps ?? [], period),
    [telemetry.data, period],
  );
  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const reviewed = (boxes ?? []).reduce((sum, b) => sum + b.count, 0);
  const current = streak?.current ?? 0;

  return (
    <section aria-label="Activity" className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl">Activity</h2>
        <div role="group" aria-label="Period" className="flex gap-1.5">
          {([7, 30] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
              className={cn(
                "h-9 px-3 rounded-md text-sm transition-colors",
                period === p ? "bg-accent font-medium" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {p} days
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card grid lg:grid-cols-[1fr_2fr_1.2fr] divide-y lg:divide-y-0 lg:divide-x divide-border">
        <div className="p-5 sm:p-6">
          <h3 className="text-sm font-medium text-muted-foreground">Streak</h3>
          <p className="font-display text-4xl font-semibold mt-3">
            {streakLoading || streakError ? "–" : current}
            <span className="font-sans text-base font-normal text-muted-foreground"> {current === 1 ? "day" : "days"}</span>
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {streakError
              ? "Couldn't load your streak."
              : current === 0
                ? "Review a few cards to start one."
                : streak?.activeToday
                  ? "You've studied today."
                  : "Review a card today to keep it."}
          </p>
          {(streak?.longest ?? 0) > current && (
            <p className="text-sm text-muted-foreground mt-1">Your best is {streak?.longest} days.</p>
          )}
        </div>

        <div className="p-5 sm:p-6 min-w-0">
          <h3 className="text-sm font-medium text-muted-foreground">AI actions a day</h3>
          {telemetry.isLoading || telemetry.isError || total === 0 ? (
            <p className="text-sm text-muted-foreground mt-3">
              {telemetry.isLoading
                ? "Loading…"
                : telemetry.isError
                  ? "Couldn't load your activity."
                  : `Nothing in the last ${period} days.`}
            </p>
          ) : (
            <ol className={cn("mt-4 flex items-end h-28", period === 7 ? "gap-3" : "gap-1")}>
              {days.map((d, i) => (
                <li
                  key={d.date}
                  aria-label={`${d.label}: ${d.count}`}
                  title={`${d.label}: ${d.count}`}
                  className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-1.5"
                >
                  {period === 7 && d.count > 0 && <span className="text-xs">{d.count}</span>}
                  <span
                    className={cn("w-full max-w-8 rounded-sm", d.count ? "bg-foreground" : "bg-accent")}
                    style={{ height: d.count ? `${Math.round((d.count / max) * 60)}%` : 2 }}
                  />
                  <span className="h-4 text-xs text-muted-foreground whitespace-nowrap">
                    {period === 7 || i % 7 === 1 ? d.label : ""}
                  </span>
                </li>
              ))}
            </ol>
          )}
          {reviewed > 0 && (
            <p className="text-sm text-muted-foreground mt-4 pt-4 border-t border-border">
              Cards reviewed so far:{" "}
              {boxes!
                .filter((b) => b.count > 0)
                .map((b) => `${b.count} ${b.name.toLowerCase()}`)
                .join(", ")}
              .
            </p>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <h3 className="text-sm font-medium text-muted-foreground">Made and studied</h3>
          {counts.isError ? (
            <p className="text-sm text-muted-foreground mt-3">Couldn&apos;t load these counts.</p>
          ) : (
            <dl className="mt-3 space-y-2 text-sm">
              {(
                [
                  ["Sources added", "sources"],
                  ["Notes", "notes"],
                  ["Flashcards", "flashcards"],
                  ["Quizzes taken", "quizzes"],
                ] as const
              ).map(([label, key]) => (
                <div key={key} className="flex justify-between gap-3">
                  <dt>{label}</dt>
                  <dd className="font-medium">{counts.data?.[key] ?? "–"}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
