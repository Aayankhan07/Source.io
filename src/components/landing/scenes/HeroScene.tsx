import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTAINER } from "../layout";
import { FilmButton } from "./FilmButton";
import { WorkspacePreview } from "./WorkspacePreview";

/** Headline and actions are readable at once, with a working sample of the product right below. */
export function HeroScene() {
  return (
    <section aria-label="Introduction" className="pt-28 sm:pt-32 pb-16 sm:pb-24">
      <div className={cn(CONTAINER, "text-center")}>
        <h1 className="mx-auto max-w-4xl text-[2.75rem] leading-[1.12] sm:text-7xl sm:leading-[1.08]">
          Study notes that <span className="mark mark-draw hero-mark">show their source</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto text-pretty">
          Add a PDF, recording or video. Source.io writes AI study notes with references back to the original, then makes
          flashcards, quizzes and a podcast from the same material.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild hierarchy="primary" className="h-12 px-7 text-base w-full sm:w-auto">
            <Link href="/auth?mode=signup">Start free</Link>
          </Button>
          <Button asChild className="h-12 px-7 text-base w-full sm:w-auto">
            <Link href="/demo/quantum">Open a sample</Link>
          </Button>
        </div>
        <div className="mt-2">
          <FilmButton />
        </div>
      </div>
      <div id="modes" className={cn(CONTAINER, "mt-8 sm:mt-10 scroll-mt-24")}>
        <WorkspacePreview />
      </div>
    </section>
  );
}
