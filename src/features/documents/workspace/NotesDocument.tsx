"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2, MoreHorizontal, Printer, RefreshCw, Trash2 } from "lucide-react";
import MarkdownView from "@/components/common/MarkdownView";
import { AiFeedbackButtons } from "@/components/common/AiFeedbackButtons";
import NotesSettingsPopover from "@/features/documents/components/NotesSettingsPopover";
import type { OutlineHeading } from "@/features/documents/components/WorkspaceOutline";
import type { DocumentRow, NoteRow } from "@/features/documents/types";
import { useSettings } from "@/features/settings/context/SettingsContext";
import type { NotesProgress } from "@/lib/services/pipeline";
import { stripCiteTags } from "@/lib/citations";
import { calculateReadTime, cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { NotesSkeleton, Placeholder } from "./StatusStates";

export interface NotesDocumentProps {
  doc: DocumentRow;
  note: NoteRow | null;
  assetsLoading: boolean;
  streaming: boolean;
  progress: NotesProgress | null;
  incomplete: string | null;
  onGenerate: (opts?: { force?: boolean }) => void;
  onRequestDelete: () => void;
  headings: OutlineHeading[];
  /** Show the "On this page" strip (desktop hides it while the outline rail is open). */
  showSummaryBanner: boolean;
  onJumpToHeading: (id: string) => void;
  /** Tighter padding for phones. */
  compact?: boolean;
}

const MENU_ITEM =
  "h-10 w-full px-3 text-sm font-medium rounded-md inline-flex items-center gap-2.5 text-left transition-colors hover:bg-muted disabled:opacity-50";

function progressLabel(progress: NotesProgress | null): string {
  return progress && progress.total > 0
    ? `Generating notes… Section ${progress.section} of ${progress.total}`
    : "Generating notes…";
}

/** The notes card and every notes state (loading, generating, paused, processing, failed). */
export function NotesDocument({
  doc,
  note,
  assetsLoading,
  streaming,
  progress,
  incomplete,
  onGenerate,
  onRequestDelete,
  headings,
  showSummaryBanner,
  onJumpToHeading,
  compact = false,
}: NotesDocumentProps) {
  const { settings, notesSettings } = useSettings();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const copiedTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
  }, []);

  const markdown = note?.markdown ?? "";
  const readTimeMinutes = calculateReadTime(markdown, settings?.readingTargetWpm || 200).readMinutes;
  const isProcessing = doc.status === "pending" || doc.status === "processing";

  const handleCopy = async () => {
    if (!markdown) return;
    try {
      await navigator.clipboard.writeText(stripCiteTags(markdown));
      setCopied(true);
      toast({ title: "Copied to clipboard", description: "Your notes are on the clipboard as Markdown." });
      copiedTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Couldn't copy", description: "Your browser blocked clipboard access.", variant: "destructive" });
    }
  };

  let body: React.ReactNode;
  if (assetsLoading) {
    body = <NotesSkeleton />;
  } else if (markdown) {
    body = (
      <div className="space-y-6 animate-fade-in pb-16">
        <div
          id="printable-notes-section"
          className={cn(
            "bg-card shadow-soft border border-border printable-note-card",
            compact ? "rounded-2xl p-5 sm:p-8" : "rounded-2xl p-6 sm:p-10 lg:p-12",
          )}
        >
          {/* Print-only header */}
          <div className="print-only mb-6 pb-4 border-b border-border-strong">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
              <span className="font-semibold">Source.io</span>
              <span>{new Date(doc.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
            </div>
            <h1 className="text-2xl font-semibold font-display text-foreground tracking-tight mb-2">{doc.title}</h1>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="font-semibold px-2 py-0.5 rounded bg-muted border border-border-strong">{doc.source_type}</span>
              <span>{readTimeMinutes} min read</span>
            </div>
          </div>

          {/* Metadata + actions (screen only) */}
          <div className={cn("flex items-center justify-between gap-3 border-b border-border no-print", compact ? "pb-3 mb-5" : "pb-6 mb-8")}>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xs px-2.5 py-1 rounded-full bg-muted text-foreground font-medium shrink-0">
                {doc.source_type}
              </span>
              <span className="text-xs text-muted-foreground shrink-0">{readTimeMinutes} min read</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Button hierarchy="tertiary-gray" size={compact ? "icon" : undefined} onClick={handleCopy}>
                {copied ? <Check className="text-success" aria-hidden="true" /> : <Copy aria-hidden="true" />}
                <span aria-live="polite" className={cn(compact && "sr-only")}>{copied ? "Copied" : "Copy"}</span>
              </Button>
              <Button hierarchy="tertiary-gray" size={compact ? "icon" : undefined} onClick={() => window.print()}>
                <Printer aria-hidden="true" />
                <span className={cn(compact && "sr-only")}>Export PDF</span>
              </Button>
              <Popover open={confirmRegenerate} onOpenChange={setConfirmRegenerate}>
                <PopoverTrigger asChild>
                  <Button size={compact ? "icon" : undefined} disabled={streaming}>
                    <RefreshCw className={cn(streaming && "animate-spin")} aria-hidden="true" />
                    <span className={cn(compact && "sr-only")}>Regenerate</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" aria-label="Regenerate notes" className="w-72 p-4 rounded-lg">
                  <p className="font-medium">Write these notes again?</p>
                  <p className="mt-1 text-sm text-muted-foreground">The new notes replace these ones and use an AI action.</p>
                  <div className="mt-4 flex gap-2">
                    <Button
                      hierarchy="primary"
                      onClick={() => {
                        setConfirmRegenerate(false);
                        onGenerate({ force: true });
                      }}
                    >
                      Regenerate notes
                    </Button>
                    <Button onClick={() => setConfirmRegenerate(false)}>Keep these</Button>
                  </div>
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button hierarchy="tertiary-gray" size="icon" aria-label="More actions">
                    <MoreHorizontal aria-hidden="true" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-56 p-1.5 rounded-lg">
                  <NotesSettingsPopover className={MENU_ITEM} onRegenerate={() => onGenerate({ force: true })} isStreaming={streaming} />
                  <button type="button" onClick={onRequestDelete} className={cn(MENU_ITEM, "text-destructive hover:bg-destructive/10")}>
                    <Trash2 className="size-4" aria-hidden="true" />
                    Delete document
                  </button>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <MarkdownView sourceText={doc.raw_text}>{markdown}</MarkdownView>

          <div className="pt-6 mt-8 border-t border-border flex flex-wrap items-center justify-between gap-2 no-print">
            <AiFeedbackButtons documentId={doc.id} feature="notes" model={settings.preferredModel} />
            <span className="text-xs text-muted-foreground">Source.io</span>
          </div>
        </div>
        {streaming && <GeneratingStatus progress={progress} />}
      </div>
    );
  } else if (streaming) {
    body = (
      <div className="space-y-4">
        <GeneratingStatus progress={progress} />
        <NotesSkeleton label={progressLabel(progress)} />
      </div>
    );
  } else if (doc.status === "ready") {
    body = (
      <div className="rounded-2xl border border-border p-10 text-center space-y-4 max-w-md mx-auto mt-12 bg-card shadow-soft animate-fade-in no-print">
        <div className="space-y-1">
          <h3 className="font-semibold text-foreground font-display text-base">Generate study notes</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your source is ready. Turn it into structured notes you can read, print and question.
          </p>
        </div>
        <Button hierarchy="primary" size="lg" onClick={() => onGenerate()}>Generate notes</Button>
      </div>
    );
  } else if (isProcessing) {
    body = <Placeholder title="Reading your source…" desc="This usually takes a minute or two. Your notes will appear here." loading />;
  } else if (doc.status === "failed") {
    body = <Placeholder title="We couldn't read this source" desc={doc.error_code ?? "Try uploading it again, or use a different file."} />;
  } else {
    body = <Placeholder title="Waiting to start" desc="This source is in the queue. Your notes will appear here." />;
  }

  return (
    <div className={cn("max-w-4xl mx-auto", compact ? "space-y-4" : "space-y-6 pb-16", streaming && "notes-streaming")}>
      {showSummaryBanner && notesSettings.showPageSummaryBanner && headings.length > 0 && (
        <nav
          aria-label="On this page"
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-card border border-border text-sm text-muted-foreground animate-fade-in no-print"
        >
          <span className="font-semibold text-foreground shrink-0">On this page:</span>
          <div className="flex items-center gap-1.5 overflow-x-auto truncate scrollbar-none">
            {headings.slice(0, 6).map((h, idx) => (
              <button
                key={h.id}
                type="button"
                onClick={() => onJumpToHeading(h.id)}
                className="hover:text-foreground hover:underline transition-colors shrink-0 text-left cursor-pointer"
              >
                {h.text}
                {idx < Math.min(headings.length, 6) - 1 ? " · " : ""}
              </button>
            ))}
            {headings.length > 6 && <span className="shrink-0 text-muted-foreground">+{headings.length - 6} more</span>}
          </div>
        </nav>
      )}

      {incomplete && !streaming && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning no-print"
        >
          <p className="leading-relaxed min-w-0 flex-1">{incomplete}</p>
          <Button hierarchy="primary" onClick={() => onGenerate()}>
            <RefreshCw aria-hidden="true" />
            Continue generating
          </Button>
        </div>
      )}

      {body}
    </div>
  );
}

function GeneratingStatus({ progress }: { progress: NotesProgress | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-xs text-foreground bg-muted px-3.5 py-2.5 rounded-full border border-border max-w-max no-print"
    >
      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      {progressLabel(progress)}
    </div>
  );
}
