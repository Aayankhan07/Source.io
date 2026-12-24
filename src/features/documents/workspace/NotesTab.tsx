"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ListTree, MessageSquareText } from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import WorkspaceOutline, { type OutlineHeading } from "@/features/documents/components/WorkspaceOutline";
import { useAppShell } from "@/features/documents/context/AppShellContext";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useSettings } from "@/features/settings/context/SettingsContext";
import { cn } from "@/lib/utils";
import { AskTab } from "./AskTab";
import { NotesDocument, type NotesDocumentProps } from "./NotesDocument";
import { DESKTOP_NOTES_QUERY, useMediaQuery } from "./useMediaQuery";

type NotesTabProps = Omit<NotesDocumentProps, "showSummaryBanner" | "onJumpToHeading" | "compact"> & {
  headings: OutlineHeading[];
};

const FLOATING_BTN =
  "h-9 px-3.5 rounded-full bg-card border border-border text-foreground hover:bg-accent text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer";

/**
 * Notes + outline + Ask. Exactly one layout is mounted (chosen by a media query),
 * so MarkdownView and AskPanel render once and the chat keeps a single state.
 */
export function NotesTab(props: NotesTabProps) {
  const isDesktop = useMediaQuery(DESKTOP_NOTES_QUERY);
  const { setCopilotOpen } = useAppShell();
  const { preferences } = useSettings();
  /** Chat can be switched off in Settings → Study tools. */
  const askEnabled = preferences?.enabledModes?.includes("ask") ?? true;
  const [outlineOpen, setOutlineOpen] = useState(true);
  const [outlineRetracted, setOutlineRetracted] = useState(false);
  const [askPanelWanted, setAskPanelOpen] = useState(true);
  const askPanelOpen = askEnabled && askPanelWanted;
  const stageRef = useRef<HTMLDivElement>(null);
  const [askSheetOpen, setAskSheetOpen] = useState(false);
  const [askHidden, setAskHidden] = useState(false);
  const lastScroll = useRef(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);

  // Lets the app shell place the quota pill clear of the Ask rail.
  useEffect(() => {
    setCopilotOpen(isDesktop && askPanelOpen);
    return () => setCopilotOpen(false);
  }, [isDesktop, askPanelOpen, setCopilotOpen]);

  /** Scrolls the notes to a heading (summary strip, Ask citations). */
  const jumpToHeading = useCallback((id: string) => {
    setActiveHeadingId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const ask = (onClose?: () => void) => (
    <AskTab
      documentId={props.doc.id}
      noteMarkdown={props.note?.markdown}
      headings={props.headings}
      onJumpToHeading={jumpToHeading}
      onClose={onClose}
    />
  );

  if (!isDesktop) {
    return (
      <div
        className="h-full overflow-y-auto"
        onScroll={(e) => {
          // Step aside while reading down; come back on the way up.
          const y = e.currentTarget.scrollTop;
          if (Math.abs(y - lastScroll.current) < 8) return;
          setAskHidden(y > lastScroll.current && y > 80);
          lastScroll.current = y;
        }}
      >
        <div className="px-3 pt-1 sm:p-6 pb-24 max-w-3xl mx-auto space-y-3 sm:space-y-4">
          <NotesDocument {...props} showSummaryBanner onJumpToHeading={jumpToHeading} compact />
        </div>
        {askEnabled && (
          <>
            <button
              type="button"
              onClick={() => setAskSheetOpen(true)}
              className={cn(
                "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-6 z-40 h-12 px-5 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-float inline-flex items-center gap-2 focus-ring no-print",
                "transition-[transform,opacity] duration-200 focus-visible:translate-y-0 focus-visible:opacity-100",
                askHidden && "translate-y-6 opacity-0 pointer-events-none",
              )}
            >
              <MessageSquareText className="size-4" aria-hidden="true" />
              Ask
            </button>
            <Drawer open={askSheetOpen} onOpenChange={setAskSheetOpen} shouldScaleBackground={false}>
              <DrawerContent className="h-[85dvh] text-foreground">
                <DrawerTitle className="sr-only">Ask about this document</DrawerTitle>
                <DrawerDescription className="sr-only">Answers come from your source and link to the passage used.</DrawerDescription>
                <div className="min-h-0 flex-1 p-3">{ask(() => setAskSheetOpen(false))}</div>
              </DrawerContent>
            </Drawer>
          </>
        )}
      </div>
    );
  }

  const stageSize = outlineOpen
    ? outlineRetracted
      ? askPanelOpen ? 72 : 96
      : askPanelOpen ? 56 : 80
    : askPanelOpen ? 76 : 100;

  return (
    <div className="h-full w-full relative">
      <ResizablePanelGroup direction="horizontal" className="h-full w-full">
        {outlineOpen && (
          <>
            <ResizablePanel
              id="workspace-outline-panel"
              order={1}
              defaultSize={outlineRetracted ? 4 : 20}
              minSize={outlineRetracted ? 4 : 14}
              maxSize={outlineRetracted ? 5 : 28}
              className="no-print"
            >
              <div className="h-full p-2.5 pl-3 pr-1">
                <WorkspaceOutline
                  markdown={props.note?.markdown}
                  activeHeadingId={activeHeadingId}
                  onSelectHeading={setActiveHeadingId}
                  isRetracted={outlineRetracted}
                  onToggleRetract={() => setOutlineRetracted((v) => !v)}
                  onClose={() => setOutlineOpen(false)}
                  scrollContainerRef={stageRef}
                />
              </div>
            </ResizablePanel>
            <ResizableHandle className="w-1.5 bg-transparent hover:bg-foreground/5 transition-colors cursor-col-resize no-print" />
          </>
        )}

        <ResizablePanel id="workspace-notes-stage" order={2} defaultSize={stageSize}>
          <div ref={stageRef} className="h-full overflow-y-auto relative bg-background p-2.5 px-2">
            <NotesDocument
              {...props}
              showSummaryBanner={!outlineOpen || outlineRetracted}
              onJumpToHeading={jumpToHeading}
            />
          </div>
        </ResizablePanel>

        {askPanelOpen && (
          <>
            <ResizableHandle className="w-1.5 bg-transparent hover:bg-foreground/5 transition-colors cursor-col-resize no-print" />
            <ResizablePanel id="workspace-ask-panel" order={3} defaultSize={24} minSize={18} maxSize={35} className="no-print">
              <div className="h-full p-2.5 pr-3 pl-1">{ask(() => setAskPanelOpen(false))}</div>
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>

      {!outlineOpen && (
        <div className="absolute left-4 top-4 z-30 animate-fade-in no-print">
          <button
            type="button"
            onClick={() => {
              setOutlineOpen(true);
              setOutlineRetracted(false);
            }}
            className={FLOATING_BTN}
          >
            <ListTree className="size-3.5 text-foreground" aria-hidden="true" />
            <span>Outline</span>
          </button>
        </div>
      )}

      {askEnabled && !askPanelOpen && (
        <div className="absolute right-4 top-4 z-30 animate-fade-in no-print">
          <button type="button" onClick={() => setAskPanelOpen(true)} className={FLOATING_BTN}>
            <MessageSquareText className="size-3.5" aria-hidden="true" />
            <span>Ask</span>
          </button>
        </div>
      )}
    </div>
  );
}
