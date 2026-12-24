"use client";

import { useRef } from "react";
import { Menu } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DailyQuotaPill } from "@/components/common/DailyQuotaPill";
import { cn } from "@/lib/utils";
import type { TabId } from "./types";
import { useReadingDown } from "./useReadingDown";

export interface WorkspaceTab {
  id: TabId;
  label: string;
  count?: number;
}

/**
 * Workspace tab bar. Must be rendered inside the shell's Radix <Tabs> root, which provides
 * role="tablist"/"tab", aria-selected, aria-controls and arrow-key navigation.
 * On small screens the title row folds away while reading down and returns on the way up.
 */
export function WorkspaceHeader({
  tabs,
  activeTab,
  documentTitle,
  onOpenMobileNav,
}: {
  tabs: WorkspaceTab[];
  activeTab: TabId;
  documentTitle: string;
  onOpenMobileNav?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [folded, setFolded] = useReadingDown(ref, activeTab);
  const titleRow = cn("transition-opacity duration-200", folded && "max-lg:opacity-0 max-lg:pointer-events-none");

  return (
    <div
      ref={ref}
      onFocus={() => setFolded(false)}
      className={cn(
        "px-4 sm:px-6 pt-2 sm:pt-3 pb-2 sm:pb-2.5 grid grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[2.5rem_auto] lg:grid-rows-none lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 sm:gap-y-2.5 shrink-0 z-10 no-print",
        "transition-[grid-template-rows,row-gap] duration-200 ease-out",
        folded && "max-lg:grid-rows-[0rem_auto] max-lg:gap-y-0",
      )}
    >
      <div className="contents lg:flex lg:min-w-0 lg:items-center">
      {onOpenMobileNav && (
        <button
          type="button"
          className={cn("md:hidden size-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground bg-card border border-border shrink-0 cursor-pointer", titleRow)}
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
        >
          <Menu className="size-4" aria-hidden="true" />
        </button>
      )}
        <h1 className={cn("col-start-2 min-w-0 truncate text-base font-semibold font-display text-foreground", titleRow)} title={documentTitle}>
          {documentTitle}
        </h1>
      </div>

      <MotionConfig reducedMotion="user">
      <TabsList
        aria-label={`Study modes for ${documentTitle}`}
        className="col-span-3 row-start-2 lg:col-span-1 lg:row-start-1 lg:col-start-2 justify-self-center h-auto justify-start gap-1 p-1 sm:p-1.5 rounded-full bg-card border border-border overflow-x-auto scrollbar-none max-w-full"
      >
        {tabs.map((t) => (
          <TabsTrigger
            key={t.id}
            value={t.id}
            className="h-9 px-3.5 sm:px-5 rounded-full text-sm font-semibold transition-colors duration-200 shrink-0 relative gap-2 cursor-pointer select-none text-muted-foreground hover:text-foreground hover:bg-muted data-[state=active]:bg-transparent data-[state=active]:text-primary-foreground group"
          >
            {t.id === activeTab && (
              <motion.span
                layoutId="workspace-tab"
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-primary"
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
            <span className="relative">{t.label}</span>
            {t.count !== undefined && t.count > 0 && (
              <span className="relative text-xs px-1.5 py-0.5 rounded-full font-semibold leading-none bg-muted text-muted-foreground group-data-[state=active]:bg-primary-foreground/20 group-data-[state=active]:text-primary-foreground">
                {t.count}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      </MotionConfig>

      <div className={cn("col-start-3 row-start-1 flex justify-end", titleRow)}>
        <DailyQuotaPill />
      </div>
    </div>
  );
}
