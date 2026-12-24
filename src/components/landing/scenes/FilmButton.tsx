"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** Secondary link that opens the 20-second film. The video is only fetched when opened. */
export function FilmButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 decoration-border-strong transition-colors"
      >
        <Play className="size-3.5" aria-hidden="true" />
        Watch the 20-second film
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="light max-w-4xl p-0 gap-0 overflow-hidden rounded-2xl">
          <DialogTitle className="px-5 py-4 text-lg">Source.io in 20 seconds</DialogTitle>
          <DialogDescription className="sr-only">
            A short film showing a document turning into notes, flashcards, a quiz and a podcast.
          </DialogDescription>
          <video
            src="/videos/brag.mp4"
            poster="/videos/brag.jpg"
            controls
            autoPlay
            muted
            playsInline
            className="aspect-video w-full bg-foreground"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
