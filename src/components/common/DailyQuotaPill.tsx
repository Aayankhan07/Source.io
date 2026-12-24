"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Key, 
  Zap, 
  AlertTriangle, 
  ShieldCheck, 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDailyQuotaMetrics } from "@/features/settings/hooks/useDailyQuotaMetrics";

interface DailyQuotaPillProps {
  /** @deprecated The pill is always rendered inline now; kept so existing callers compile. */
  inline?: boolean;
}

export function DailyQuotaPill(_props: DailyQuotaPillProps = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const [popoverOpen, setPopoverOpen] = useState(false);

  const {
    usageStats,
    remaining,
    displayPercentage,
    pillText,
    glowClasses,
    hasByok,
    activeByokProvider,
    byokLast4,
    timeUntilReset,
    dailyLimit,
  } = useDailyQuotaMetrics();

  // Strictly guard: Only render inside the authenticated workspace (/app), never on the landing page
  const isAppRoute = pathname?.startsWith("/app");

  if (!isAppRoute) {
    return null;
  }

  const pillContent = (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`AI usage: ${pillText}. Show details`}
          className={cn(
            "group size-10 sm:h-8 sm:w-auto sm:px-3 justify-center rounded-full flex items-center gap-1.5 cursor-pointer",
            "transition-all text-sm font-semibold",
            glowClasses
          )}
        >
          {hasByok ? (
            <ShieldCheck className="size-3.5 text-foreground" />
          ) : remaining === 0 ? (
            <AlertTriangle className="size-3.5 text-foreground" />
          ) : (
            <Zap className="size-3.5 text-foreground" />
          )}
          <span className="hidden sm:inline tabular-nums font-medium">
            {pillText}
          </span>
          {/* Live Progress Bar */}
          <div className="hidden sm:block w-9 h-1.5 rounded-full bg-accent overflow-hidden ml-0.5 border border-border-strong">
            <div
              className="h-full rounded-full transition-all duration-300 bg-primary"
              style={{ width: `${Math.max(6, displayPercentage)}%` }}
            />
          </div>
        </button>
      </PopoverTrigger>

      <PopoverContent side="bottom" align="end" sideOffset={8} collisionPadding={12} className="w-80 p-5 rounded-lg">
        <h2 className="text-lg">{hasByok ? `Your ${activeByokProvider} key` : `${remaining} of ${dailyLimit} actions left`}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {hasByok
            ? `${byokLast4 ? `Key ending ${byokLast4}. ` : ""}Your provider's own limits apply.`
            : remaining === 0
              ? "You\u2019ve used today\u2019s allowance. It resets at 00:00 UTC, or you can add your own API key."
              : `Resets in ${timeUntilReset || "a few hours"}, at 00:00 UTC.`}
        </p>
        <dl className="mt-4 divide-y divide-border border-y border-border text-sm">
          {[
            ["Chat answers", usageStats.chat],
            ["Notes", usageStats.notes],
            ["Card and quiz sets", usageStats.derivatives],
          ].map(([label, n]) => (
            <div key={label} className="flex justify-between py-2">
              <dt className="text-muted-foreground">{label} today</dt>
              <dd className="font-medium">{n}</dd>
            </div>
          ))}
        </dl>
        <Button
          className="w-full mt-4"
          onClick={() => {
            setPopoverOpen(false);
            router.push("/app/settings?tab=models");
          }}
        >
          <Key aria-hidden="true" />
          {hasByok ? "Manage your key" : "Use your own API key"}
        </Button>
      </PopoverContent>
    </Popover>
  );

  return pillContent;
}
