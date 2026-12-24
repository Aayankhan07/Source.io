"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Loader2, Mic, Plus, Search, Trash2, Video, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PLANS } from "@/lib/plans";
import { DocumentRow } from "@/features/documents/types";
import { DEMO_DOCUMENTS } from "@/features/documents/data/mockDocuments";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useUserPlan } from "../hooks/useProfileTier";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryKeys } from "@/lib/queryKeys";

interface TactileSourceCardsProps {
  documents: DocumentRow[];
  isLoading?: boolean;
  onNewSource?: () => void;
  onExpandView?: () => void;
  /** Library view: render every document instead of the overview subset. */
  showAll?: boolean;
}

/** Sample documents bundled with the app (read-only demos). Only ids that exist in DEMO_DOCUMENTS are linked. */
const SAMPLE_SOURCES = Object.values(DEMO_DOCUMENTS).map((d) => ({
  id: d.document.id,
  title: d.document.title,
  source_type: d.document.source_type,
}));

/** Cards shown on the overview before "View all" is needed. */
const OVERVIEW_LIMIT = 6;

const TYPE_LABEL: Record<string, string> = {
  all: "All",
  pdf: "PDF",
  audio: "Audio",
  video: "Video",
  youtube: "YouTube",
  text: "Text",
};

const STATUS_LABEL: Record<DocumentRow["status"], string> = {
  ready: "Ready to study",
  processing: "Being read…",
  pending: "In the queue",
  failed: "Couldn't be read",
};

export function TactileSourceCards({
  documents,
  isLoading,
  onNewSource,
  onExpandView,
  showAll = false,
}: TactileSourceCardsProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);
  const plan = useUserPlan();

  const hasDocuments = documents.length > 0;
  const activeCount = documents.length;
  const slotLimit = plan.documents;
  const isFull = activeCount >= slotLimit;
  const upgradeLimit = plan.documents < PLANS.scholar.documents ? PLANS.scholar.documents : null;
  const types = [...new Set(documents.map((d) => d.source_type.toLowerCase()))].sort();

  const displayList = documents.map((doc) => ({
    id: doc.id,
    title: doc.title,
    summary: STATUS_LABEL[doc.status] ?? doc.status,
    failed: doc.status === "failed",
    ready: doc.status === "ready",
    source_type: doc.source_type,
    date: new Date(doc.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
  }));

  const filteredList = displayList.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = item.title.toLowerCase().includes(q);
    const matchesType = filterType === "all" || item.source_type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });
  const visibleList = showAll ? filteredList : filteredList.slice(0, OVERVIEW_LIMIT);
  const hiddenCount = filteredList.length - visibleList.length;

  const requestDelete = (docId: string, title: string) => {
    if (deletingId) return;
    setPendingDelete({ id: docId, title });
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const docId = pendingDelete.id;
    setPendingDelete(null);
    setDeletingId(docId);
    try {
      const { error } = await supabase.from("documents").delete().eq("id", docId);
      if (error) throw error;
      toast({
        title: "Document deleted",
        description: "There's room for one more.",
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.documents });
      queryClient.invalidateQueries({ queryKey: ["active_saved_documents_count"] });
    } catch (err: unknown) {
      toast({
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Could not delete document",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const getSourceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "audio":
        return <Mic className="size-4" aria-hidden="true" />;
      case "video":
        return <Video className="size-4" aria-hidden="true" />;
      case "youtube":
        return <Youtube className="size-4" aria-hidden="true" />;
      default:
        return <FileText className="size-4" aria-hidden="true" />;
    }
  };

  return (
    <section aria-label="Sources" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className={showAll ? "sr-only" : "text-2xl"}>Sources</h2>
          {hasDocuments && (
            <p className={isFull ? "text-sm font-medium mt-1" : "text-sm text-muted-foreground mt-1"}>
              {activeCount} of {slotLimit} used on {plan.name}
              {isFull && ". Your library is full."}
            </p>
          )}
        </div>

        {hasDocuments && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Search sources"
                placeholder="Search sources"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            {onNewSource &&
              (isFull ? (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button size="lg">
                      <Plus aria-hidden="true" />
                      Add
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-80 p-5 rounded-lg">
                    <p className="font-medium">All {slotLimit} places are in use</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {upgradeLimit
                        ? `Delete a source to make room, or upgrade to keep up to ${upgradeLimit}.`
                        : "Delete a source to make room for another."}
                    </p>
                    <div className="flex gap-2 mt-4">
                      {upgradeLimit && (
                        <Button asChild hierarchy="primary">
                          <Link href="/app/settings?tab=billing">See plans</Link>
                        </Button>
                      )}
                      {!showAll && onExpandView && <Button onClick={onExpandView}>Manage sources</Button>}
                    </div>
                  </PopoverContent>
                </Popover>
              ) : (
                <Button hierarchy="primary" size="lg" onClick={onNewSource}>
                  <Plus aria-hidden="true" />
                  Add
                </Button>
              ))}
          </div>
        )}
      </div>

      {types.length > 1 && (
        <div role="group" aria-label="Filter by type" className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {["all", ...types].map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={filterType === id}
              onClick={() => setFilterType(id)}
              className={cn(
                "h-9 px-3.5 rounded-full text-sm whitespace-nowrap border transition-colors",
                filterType === id
                  ? "border-foreground font-medium"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-border-strong",
              )}
            >
              {TYPE_LABEL[id] ?? id}
            </button>
          ))}
        </div>
      )}

      {/* Responsive Cards Grid */}
      {isLoading ? (
        <div role="status" aria-label="Loading sources" className="grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 rounded-lg border border-border bg-card shadow-soft p-5 space-y-3" aria-hidden="true">
              <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
              <div className="h-4 w-1/2 rounded bg-muted animate-pulse" />
            </div>
          ))}
        </div>
      ) : !hasDocuments ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Nothing here yet. Your {plan.name} plan holds {slotLimit} sources. Try a sample to see what you&apos;ll get:
          </p>
          <ul className="grid sm:grid-cols-3 gap-4">
            {SAMPLE_SOURCES.map((sample) => (
              <li key={sample.id}>
                <Link
                  href={`/app/doc/${sample.id}`}
                  className="h-full p-5 rounded-lg border border-border bg-card shadow-soft hover:border-border-strong transition-colors flex flex-col gap-2"
                >
                  <span className="text-xs text-muted-foreground">Sample</span>
                  <span className="font-display text-lg leading-snug line-clamp-3">{sample.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : filteredList.length === 0 ? (
        <div className="py-12 text-center">
          <h3 className="text-base">No matching sources</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {searchQuery
              ? `No sources matched "${searchQuery}". Try a different term or format.`
              : "No sources in this format yet."}
          </p>
        </div>
      ) : (
        <>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            {visibleList.map((item) => (
              <li
                key={item.id}
                className="relative group rounded-lg border border-border bg-card shadow-soft p-5 min-h-40 flex flex-col justify-between gap-6 hover:border-border-strong focus-within:border-border-strong transition-colors"
              >
                <h3 className="font-display text-lg leading-snug line-clamp-3 pr-8">
                  <Link href={`/app/doc/${item.id}`} className="after:absolute after:inset-0 after:rounded-lg">
                    {item.title}
                  </Link>
                </h3>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  {getSourceIcon(item.source_type)}
                  <span>{TYPE_LABEL[item.source_type.toLowerCase()] ?? item.source_type}</span>
                  <span aria-hidden="true">·</span>
                  {item.ready ? <span>{item.date}</span> : <span className={cn(item.failed && "text-destructive")}>{item.summary}</span>}
                </p>
                <button
                  type="button"
                  onClick={() => requestDelete(item.id, item.title)}
                  disabled={deletingId === item.id}
                  aria-label={`Delete ${item.title}`}
                  className="absolute right-2 top-2 z-10 size-10 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-[opacity,color,background-color] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
                >
                  {deletingId === item.id ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                </button>
              </li>
            ))}
          </ul>

          {!showAll && onExpandView && hiddenCount > 0 && (
            <Button onClick={onExpandView}>View all {filteredList.length}</Button>
          )}
        </>
      )}

      <AlertDialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this source?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{pendingDelete?.title}&rdquo; and its notes, flashcards, quizzes, podcast, and chat history will be
              permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
