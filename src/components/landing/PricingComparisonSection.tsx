import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLANS, type PlanLimits } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { Reveal } from "./scenes/primitives";

function facts(plan: PlanLimits) {
  return [
    `${plan.dailyActions} AI actions a day`,
    `${plan.documents} documents, up to ${plan.pagesPerDocument} pages each`,
    `${plan.dailyAudioRenders} podcast episodes a day`,
    `Files up to ${plan.uploadMb} MB`,
    "Notes, flashcards, quiz, podcast and chat",
  ];
}

function Plan({ plan, price, note, cta, primary }: { plan: PlanLimits; price: string; note: string; cta: string; primary?: boolean }) {
  return (
    <div className={cn("h-full rounded-2xl border bg-card p-6 sm:p-9 flex flex-col", primary ? "border-foreground" : "border-border")}>
      <h3 className="font-display text-2xl">{plan.id === "free" ? "Free Forever" : plan.name}</h3>
      <p className="mt-4">
        <span className="font-display text-5xl font-semibold">{price}</span>
        {plan.priceMonthlyUsd > 0 && <span className="text-muted-foreground"> a month</span>}
      </p>
      <p className="mt-3 text-muted-foreground">{note}</p>
      <ul className="mt-7 mb-9 space-y-3">
        {facts(plan).map((f) => (
          <li key={f} className="flex gap-3">
            <Check className="size-5 mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            {f}
          </li>
        ))}
      </ul>
      <Button asChild hierarchy={primary ? "primary" : "secondary"} className="mt-auto h-12 text-base">
        <Link href="/auth?mode=signup">{cta}</Link>
      </Button>
    </div>
  );
}

export function PricingComparisonSection({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {
  return (
    <section id="pricing" className="py-20 sm:py-28 scroll-mt-20 max-w-5xl mx-auto">
      <Reveal>
        <Heading className="font-display text-3xl sm:text-5xl font-semibold tracking-tight">Free to use. $9 if you need more.</Heading>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
          One AI action makes one set of notes, one card and quiz set, one podcast script or one chat answer. Your allowance
          resets every day at 00:00 UTC.
        </p>
      </Reveal>
      <div className="mt-10 grid md:grid-cols-2 gap-5">
        <Reveal>
          <Plan plan={PLANS.free} price="$0" note="For regular coursework. No card needed." cta="Start free" />
        </Reveal>
        <Reveal delay={0.08}>
          <Plan plan={PLANS.scholar} price={`$${PLANS.scholar.priceMonthlyUsd}`} note="For heavy semesters and exam season. Cancel any time." cta="Get Scholar Pass" primary />
        </Reveal>
      </div>
      <Reveal className="mt-6 text-muted-foreground max-w-3xl">
        <p>
          Have a Groq, Gemini or OpenAI key? Add it in{" "}
          <Link href="/auth?redirect=/app/settings" className="underline underline-offset-4 hover:text-foreground">Settings</Link>.
          Anything made with your key has no daily limit, and documents can be up to {PLANS.byok.pagesPerDocument} pages.
        </p>
      </Reveal>
    </section>
  );
}
