"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useAppShell } from "@/features/documents/context/AppShellContext";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDocumentsList } from "../hooks/useDocumentsList";
import { relativeTime } from "../lib/activity";

import { TactileTopBar } from "./TactileTopBar";
import { TactileSourceCards } from "./TactileSourceCards";
import { ActivityPanel } from "./ActivityPanel";
import { TactileDueReviews } from "./TactileDueReviews";

export function TactileDashboard() {
  const { user } = useAuth();
  const { openUpload, activeView, setActiveView, openSearch } = useAppShell();

  const { data: documents = [], isLoading } = useDocumentsList();

  // Most recently touched document (updated_at moves when processing or edits finish).
  const lastDocument = useMemo(
    () =>
      documents.length === 0
        ? null
        : [...documents].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())[0],
    [documents]
  );

  const inLibrary = activeView === "library";

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <TactileTopBar onOpenSearch={openSearch} />

      <div className="mb-6 flex items-end justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">{inLibrary ? "Library" : "Dashboard"}</h1>
        {inLibrary && (
          <Button hierarchy="tertiary-gray" onClick={() => setActiveView("dashboard")}>
            <ArrowLeft aria-hidden="true" />
            Dashboard
          </Button>
        )}
      </div>

      {inLibrary ? (
        <TactileSourceCards documents={documents} isLoading={isLoading} onNewSource={openUpload} showAll />
      ) : (
        <div className="space-y-10">
          <div
            className={cn(
              "bg-card rounded-2xl border border-border grid divide-y divide-border",
              user && lastDocument && "lg:grid-cols-[3fr_2fr] lg:divide-y-0 lg:divide-x",
            )}
          >
            <section aria-label="Continue" className="p-5 sm:p-8 min-w-0 flex flex-col justify-center">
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
            {user && lastDocument && (
              <section aria-label="Due today" className="p-5 sm:p-8 min-w-0">
                <TactileDueReviews />
              </section>
            )}
          </div>

          <TactileSourceCards
            documents={documents}
            isLoading={isLoading}
            onNewSource={openUpload}
            onExpandView={() => setActiveView("library")}
          />

          {user && documents.length > 0 && <ActivityPanel />}
        </div>
      )}
    </div>
  );
}
