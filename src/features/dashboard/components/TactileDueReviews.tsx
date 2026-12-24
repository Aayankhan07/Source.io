"use client";

import Link from "next/link";
import { BellRing, ChevronRight } from "lucide-react";
import { useDueCards } from "@/features/learning/useDueCards";
import { dueReviewHref } from "@/features/learning/dueSummary";
import { useDocumentsList } from "../hooks/useDocumentsList";
import { useBrowserDueReminder } from "../hooks/useBrowserDueReminder";

const MAX_ROWS = 3;

function cards(n: number) {
  return `${n} card${n === 1 ? "" : "s"}`;
}

/** "N cards due today" with one review link per document. */
export function TactileDueReviews() {
  const { summary, isLoading, isError } = useDueCards();
  const { data: documents = [] } = useDocumentsList();
  const reminder = useBrowserDueReminder(summary.totalDue);

  const titleById = new Map(documents.map((d) => [d.id, d.title]));
  const rows = summary.documents.slice(0, MAX_ROWS);
  const hidden = summary.documents.length - rows.length;

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl">
            {isLoading || isError
              ? "Due today"
              : summary.totalDue > 0
                ? `${cards(summary.totalDue)} due today`
                : "Nothing due today"}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isError
              ? "Could not load your review schedule. Try refreshing."
              : isLoading
                ? "Checking your review schedule…"
                : summary.totalDue > 0
                  ? "A few minutes now saves relearning later."
                  : "You're caught up. Cards come back here when it's time to review them."}
          </p>
        </div>
      </div>

      {rows.length > 0 && (
        <ul className="divide-y divide-border border-y border-border">
          {rows.map((row) => (
            <li key={row.documentId}>
              <Link
                href={dueReviewHref(row.documentId)}
                className="flex items-center justify-between gap-3 py-3 text-sm hover:underline"
              >
                <span className="font-medium text-foreground truncate">
                  {titleById.get(row.documentId) ?? "Untitled source"}
                </span>
                <span className="flex items-center gap-1 shrink-0 text-muted-foreground">
                  <span className="font-semibold text-foreground">{row.due}</span>
                  <span>due</span>
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 && <p className="text-sm text-muted-foreground">+ {hidden} more sources with due cards</p>}

      {summary.totalDue > 0 && reminder.supported && reminder.permission !== "denied" && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-sm text-muted-foreground">
            {reminder.active
              ? "We will remind you here once a day while this tab is open in the background."
              : "Get a reminder while this tab is open. No emails, no push."}
          </p>
          <button
            type="button"
            onClick={() => (reminder.active ? reminder.disable() : void reminder.enable())}
            className="h-9 px-3 rounded-md border border-border hover:bg-muted text-sm font-medium flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <BellRing className="size-3.5" aria-hidden="true" />
            {reminder.active ? "Turn off reminder" : "Remind me"}
          </button>
        </div>
      )}
      {summary.totalDue > 0 && reminder.permission === "denied" && (
        <p className="text-sm text-muted-foreground">
          Browser notifications are blocked for this site. Allow them in your browser settings to get reminders.
        </p>
      )}
    </div>
  );
}
