"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useAppShell } from "@/features/documents/context/AppShellContext";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDocumentsList } from "../hooks/useDocumentsList";
import { relativeTime } from "../lib/activity";

import { TactileTopBar } from "./TactileTopBar";
import { TactileSourceCards } from "./TactileSourceCards";
import { ActivityPanel } from "./ActivityPanel";
import { StreakCard } from "./StreakCard";
import { TactileDueReviews } from "./TactileDueReviews";

const CARD = "min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-soft";

/** The dashboard overview, or every source when `view` is "library" (/app/library). */
export function TactileDashboard({ view = "dashboard" }: { view?: "dashboard" | "library" }) {
  const router = useRouter();
  const { user } = useAuth();
  const { openUpload, openSearch } = useAppShell();

  const { data: documents = [], isLoading } = useDocumentsList();

  // Most recently touched document (updated_at moves when processing or edits finish).
  const lastDocument = useMemo(
    () =>
      documents.length === 0
        ? null
        : [...documents].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())[0],
    [documents]
  );

  const inLibrary = view === "library";
  const showProgress = Boolean(user && lastDocument);

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <TactileTopBar onOpenSearch={openSearch} />

      <div className="mb-6 flex items-end justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">{inLibrary ? "Library" : "Dashboard"}</h1>
      </div>

      {inLibrary ? (
        <TactileSourceCards documents={documents} isLoading={isLoading} onNewSource={openUpload} showAll />
      ) : (
        <div className="space-y-10">
          <div className={cn("grid gap-4 lg:gap-5", showProgress && "md:grid-cols-2 xl:grid-cols-[1.7fr_1fr_1.15fr]")}>
            <section
              aria-label="Continue"
              className={cn(CARD, "sm:p-8 flex flex-col justify-center", showProgress && "md:col-span-2 xl:col-span-1")}
            >
              {isLoading ? (
                <p role="status" className="text-sm text-muted-foreground py-8">Loading your library…</p>
              ) : lastDocument ? (
                <>
                  <p className="text-sm text-muted-foreground">Continue, updated {relativeTime(lastDocument.updated_at)}</p>
                  <h2 className="text-2xl sm:text-3xl mt-2 pb-1 line-clamp-3">{lastDocument.title}</h2>
                  {lastDocument.status === "ready" ? (
                    <div className="flex flex-wrap gap-2 mt-6">
                      <Button asChild hierarchy="primary" size="xl">
                        <Link href={`/app/doc/${lastDocument.id}?tab=notes`}>Open notes</Link>
                      </Button>
                      <Button asChild size="xl">
                        <Link href={`/app/doc/${lastDocument.id}?tab=cards`}>Flashcards</Link>
                      </Button>
                      <Button asChild size="xl">
                        <Link href={`/app/doc/${lastDocument.id}?tab=quiz`}>Quiz</Link>
                      </Button>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground mt-3">
                        {lastDocument.status === "failed"
                          ? "We couldn't read this source. Open it to see what went wrong."
                          : "Still being read. Your study tools unlock when it's ready."}
                      </p>
                      <div className="mt-6">
                        <Button asChild size="xl">
                          <Link href={`/app/doc/${lastDocument.id}`}>Open</Link>
                        </Button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <>
                  <h2 className="text-2xl sm:text-3xl">Add your first source</h2>
                  <p className="text-base text-muted-foreground mt-2 max-w-prose">
                    Upload a PDF, paste text, or add a recording or YouTube link. You&apos;ll get notes, flashcards, a
                    quiz and a podcast from it.
                  </p>
                  <div className="mt-6">
                    <Button hierarchy="primary" size="xl" onClick={openUpload}>
                      <Plus aria-hidden="true" />
                      Add a source
                    </Button>
                  </div>
                </>
              )}
            </section>
            {showProgress && (
              <>
                <section aria-label="Study streak" className={CARD}>
                  <StreakCard />
                </section>
                <section aria-label="Due today" className={CARD}>
                  <TactileDueReviews />
                </section>
              </>
            )}
          </div>

          <TactileSourceCards
            documents={documents}
            isLoading={isLoading}
            onNewSource={openUpload}
            onExpandView={() => router.push("/app/library")}
          />

          {user && documents.length > 0 && <ActivityPanel />}
        </div>
      )}
    </div>
  );
}
