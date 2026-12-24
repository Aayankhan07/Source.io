"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Check, FileText, Headphones, Layers, ListChecks, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { SourcePage } from "./primitives";
import { SAMPLE, type PageNumber } from "./sample";

const TABS = [
  { id: "notes", label: "Notes", Icon: FileText },
  { id: "flashcards", label: "Flashcards", Icon: Layers },
  { id: "quiz", label: "Quiz", Icon: ListChecks },
  { id: "podcast", label: "Podcast", Icon: Headphones },
] as const;

type TabId = (typeof TABS)[number]["id"];

function Notes({ page, onPage }: { page: PageNumber; onPage: (page: PageNumber) => void }) {
  return (
    <>
      <p className="font-serif text-2xl font-semibold tracking-tight">{SAMPLE.notes.heading}</p>
      <dl className="mt-5 space-y-5 font-serif text-base sm:text-lg leading-relaxed">
        {SAMPLE.notes.terms.map((t) => (
          <div key={t.term}>
            <dt className="font-semibold">{t.term}</dt>
            <dd>
              {t.text}
              <button
                type="button"
                className={cn("citation-chip", page === t.page && "ring-[1.5px] ring-foreground")}
                aria-pressed={page === t.page}
                aria-label={`Show page ${t.page} of the source`}
                onClick={() => onPage(t.page)}
              >
                p. {t.page}
              </button>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-muted-foreground">Select a yellow reference to see its page.</p>
    </>
  );
}

function Flashcards({ onPage }: { onPage: (page: PageNumber) => void }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const card = SAMPLE.cards[index];
  const next = () => {
    const i = (index + 1) % SAMPLE.cards.length;
    setIndex(i);
    setShown(false);
    onPage(SAMPLE.cards[i].page);
  };
  return (
    <div className="flex h-full flex-col">
      <p className="text-sm text-muted-foreground">
        Card {index + 1} of {SAMPLE.cards.length}
      </p>
      <div aria-live="polite" className="my-4 flex min-h-52 flex-1 flex-col justify-center rounded-lg border border-border bg-background p-6 text-center">
        <p className="font-display text-2xl font-semibold text-balance">{card.front}</p>
        {shown && <p className="mt-4 animate-fade-in text-lg text-muted-foreground text-balance">{card.back}</p>}
      </div>
      <div className="flex justify-center gap-2">
        <Button size="xl" hierarchy={shown ? "secondary" : "primary"} onClick={() => setShown((v) => !v)}>
          {shown ? "Hide answer" : "Show answer"}
        </Button>
        <Button size="xl" hierarchy={shown ? "primary" : "secondary"} onClick={next}>
          Next card
        </Button>
      </div>
    </div>
  );
}

function Quiz() {
  const [picked, setPicked] = useState<number | null>(null);
  const { question, choices, correct, why } = SAMPLE.quiz;
  return (
    <div>
      <p className="font-display text-xl sm:text-2xl font-semibold text-balance">{question}</p>
      <ul className="mt-5 space-y-2.5">
        {choices.map((c, i) => {
          const right = picked !== null && i === correct;
          const wrong = picked === i && i !== correct;
          return (
            <li key={c}>
              <button
                type="button"
                aria-pressed={picked === i}
                onClick={() => setPicked(i)}
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left transition-colors",
                  right ? "border-success bg-success/5" : wrong ? "border-destructive bg-destructive/5" : "border-border hover:border-border-strong",
                )}
              >
                {c}
                {right && <Check className="size-5 animate-pop text-success" aria-label="Correct answer" />}
                {wrong && <X className="size-5 animate-pop text-destructive" aria-label="Not correct" />}
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="mt-4 min-h-12 text-muted-foreground">
        {picked === null ? "Pick an answer." : why}
      </p>
    </div>
  );
}

function Podcast() {
  return (
    <div>
      <p className="font-display text-xl sm:text-2xl font-semibold">Two hosts talk it through</p>
      <ol className="mt-5 space-y-5">
        {SAMPLE.podcast.map((l, i) => (
          <li key={i}>
            <p className={cn("text-sm font-semibold", l.host === 1 ? "text-primary" : "text-host-2")}>Host {l.host}</p>
            <p className="mt-0.5 text-base sm:text-lg leading-relaxed">{l.text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-muted-foreground">From the script. In the app you can also create the audio.</p>
    </div>
  );
}

/** The workspace with a real sample in it: every tab works, and references open the page beside them. */
export function WorkspacePreview() {
  const [tab, setTab] = useState<TabId>("notes");
  const [page, setPage] = useState<PageNumber>(22);
  const excerpt = SAMPLE.pages[page];

  const panels: Record<TabId, ReactNode> = {
    notes: <Notes page={page} onPage={setPage} />,
    flashcards: <Flashcards onPage={setPage} />,
    quiz: <Quiz />,
    podcast: <Podcast />,
  };

  return (
    <Tabs
      value={tab}
      onValueChange={(v) => {
        setTab(v as TabId);
        setPage(22);
      }}
      className="overflow-hidden rounded-2xl border border-border bg-card text-left shadow-float"
    >
      <div className="flex flex-col gap-3 border-b border-border p-3 sm:px-5 md:flex-row md:items-center md:justify-between">
        <p className="truncate px-1 text-sm font-medium">{SAMPLE.title}</p>
        <TabsList aria-label="Study tools" className="grid h-auto grid-cols-4 rounded-full sm:inline-flex">
          {TABS.map(({ id, label, Icon }) => (
            <TabsTrigger
              key={id}
              value={id}
              className="gap-2 rounded-full px-2 py-2 text-[13px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:px-4 sm:text-sm"
            >
              <Icon className="hidden size-4 sm:block" aria-hidden="true" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <Link
          href="/demo/quantum"
          className="hidden items-center gap-1.5 px-1 text-sm text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
        >
          Open full sample <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid lg:grid-cols-[1.45fr_1fr]">
        <div className="lg:min-h-[29rem]">
          {TABS.map(({ id }) => (
            <TabsContent key={id} value={id} className="mt-0 h-full p-5 sm:p-8 lg:p-10">
              {panels[id]}
            </TabsContent>
          ))}
        </div>
        <div
          className={cn(
            "flex-col justify-center border-t border-border bg-background p-5 sm:p-8 lg:flex lg:border-l lg:border-t-0",
            tab === "notes" ? "flex" : "hidden",
          )}
        >
          <p className="mb-3 text-sm font-medium">Your source</p>
          <SourcePage file={SAMPLE.file} page={page} className="shadow-soft">
            <p aria-live="polite" className="text-base leading-relaxed text-muted-foreground">
              {excerpt.before}{" "}
              <span key={page} className="mark mark-draw">
                {excerpt.passage}
              </span>{" "}
              {excerpt.after}
            </p>
          </SourcePage>
        </div>
      </div>
    </Tabs>
  );
}
