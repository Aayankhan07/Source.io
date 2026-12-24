import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/common/BrandMark";

/** Two-pane frame for signed-out account pages. Always light. */
export function AuthShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <main data-theme="light" className="light min-h-screen flex bg-background text-foreground relative font-sans antialiased">
      <aside className="hidden lg:flex lg:w-1/2 bg-background border-r border-border p-12 flex-col justify-between">
        <Link href="/" className="flex items-center gap-2.5 self-start">
          <BrandMark />
          <span className="font-semibold text-lg font-display">Source.io</span>
        </Link>
        <div className="max-w-lg my-auto">
          <p className="font-display text-4xl xl:text-5xl font-semibold !leading-[1.22] tracking-tight">
            Study from your own material, and <span className="mark">see where it came from</span>.
          </p>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-md">
            Add a PDF, recording or YouTube link. Get notes, flashcards, a quiz and a podcast. Ask questions and open the
            passage behind each answer.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">Free to start. No card needed.</p>
      </aside>

      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-4 sm:px-12 py-16">
        <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
          <BrandMark />
          <span className="text-lg font-semibold font-display">Source.io</span>
        </div>
        <div className="w-full max-w-sm">
          <div className="bg-card shadow-soft border border-border p-7 sm:p-8 rounded-2xl">{children}</div>
          {footer}
        </div>
      </div>
    </main>
  );
}
