import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Headphones, ListChecks, Sparkles, Upload } from "lucide-react";

/** Two-pane frame for the signed-out account pages. Always light. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main data-theme="light" className="light luminous-app min-h-screen flex bg-white text-slate-900 relative font-sans antialiased">
      {/* Left split pane: Branding / Features (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-muted/40 border-r border-border p-12 flex-col justify-between relative z-10">
        {/* Top brand header */}
        <Link href="/" className="flex items-center gap-2.5 group self-start">
          <div className="h-8 w-8 rounded-full flex items-center justify-center overflow-hidden border border-border bg-card shadow-2xs">
            <img src="/favicon.png" className="h-full w-full object-contain" alt="Logo" />
          </div>
          <span className="font-semibold tracking-tight text-base font-display text-foreground">Source.io</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-card border border-border text-muted-foreground">
            STUDIO
          </span>
        </Link>

        {/* Content Showcase */}
        <div className="space-y-8 max-w-md my-auto">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-border text-foreground text-xs font-mono">
              <Sparkles className="h-3 w-3 text-sky-500" />
              <span>Grounded Learning Architecture</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight font-display text-foreground leading-tight">
              One central canvas for all your sources.
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
              Consolidate PDFs, YouTube clips, audio notes, and papers. Get structured study sets, spaced flashcards, and a conversational audio recap immediately.
            </p>
          </div>

          {/* Stepper demonstration */}
          <div className="space-y-3.5">
            <div className="flex gap-3.5 items-start p-3.5 rounded-2xl bg-card border border-border/80 shadow-2xs">
              <div className="h-8 w-8 rounded-xl bg-sky-50 dark:bg-zinc-800 border border-sky-200 dark:border-zinc-700 flex items-center justify-center text-sky-700 dark:text-zinc-200 shrink-0">
                <Upload className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground mb-0.5">Ingest Any Source</h4>
                <p className="text-xs text-muted-foreground">Drop PDFs, lecture audios, or YouTube links. Synthesized in seconds.</p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start p-3.5 rounded-2xl bg-card border border-border/80 shadow-2xs">
              <div className="h-8 w-8 rounded-xl bg-sky-50 dark:bg-zinc-800 border border-sky-200 dark:border-zinc-700 flex items-center justify-center text-sky-700 dark:text-zinc-200 shrink-0">
                <Headphones className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground mb-0.5">Conversational Audio Recap</h4>
                <p className="text-xs text-muted-foreground">Listen to a 2-host podcast walkthrough with interactive transcripts.</p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start p-3.5 rounded-2xl bg-card border border-border/80 shadow-2xs">
              <div className="h-8 w-8 rounded-xl bg-sky-50 dark:bg-zinc-800 border border-sky-200 dark:border-zinc-700 flex items-center justify-center text-sky-700 dark:text-zinc-200 shrink-0">
                <ListChecks className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground mb-0.5">Grounded Inquiry & Quizzes</h4>
                <p className="text-xs text-muted-foreground">Answers cite precise source passages with similarity confidence scores.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-muted-foreground flex justify-between items-center">
          <span>© Source.io AI Study Companion</span>
          <Link href="/" className="hover:text-foreground transition-colors flex items-center gap-1 font-medium">
            Explore features <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Right split pane: Login / SignUp Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-6 sm:px-12 py-16 relative z-10">
        {/* Brand header for mobile */}
        <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
          <div className="h-8 w-8 rounded-full flex items-center justify-center overflow-hidden border border-border bg-card shadow-2xs">
            <img src="/favicon.png" className="h-full w-full object-contain" alt="Logo" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground font-display">Source.io</h1>
        </div>

        <div className="w-full max-w-sm">
          {/* Card Form */}
          <div className="bg-card border border-border p-7 sm:p-8 rounded-3xl shadow-xl relative">
            {children}
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            <Link href="/" className="hover:text-foreground transition-colors inline-flex items-center gap-1.5 font-medium">
              <ArrowLeft className="h-3 w-3" /> Back to home
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
