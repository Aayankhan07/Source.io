"use client";

import { BrandMark } from "@/components/common/BrandMark";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Home, 
  Folder, 
  Settings, 
  ChevronRight, 
  ChevronLeft,
  Sun,
  Moon,
} from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

interface TactileLeftDockProps {
  onNewSource?: () => void;
  activeTab?: string;
  onSelectTab?: (tab: string) => void;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  /** Leaves the whole phone screen to the document. Its header has a menu with the same links. */
  hideOnPhone?: boolean;
}

export function TactileLeftDock({ 
  onNewSource: _onNewSource,
  activeTab = "dashboard", 
  onSelectTab,
  isExpanded: controlledExpanded,
  onToggleExpand: controlledToggleExpand,
  hideOnPhone = false,
}: TactileLeftDockProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  // Internal state fallback if not controlled from parent
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;
  const toggleExpand = controlledToggleExpand || (() => setInternalExpanded((prev) => !prev));

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Home, href: "/app" },
    { id: "library", label: "Library", icon: Folder, href: "/app/library" },
    { id: "settings", label: "Settings", icon: Settings, href: "/app/settings" },
  ];

  const handleItemClick = (e: React.MouseEvent, item: typeof navItems[0]) => {
    if (onSelectTab) {
      e.preventDefault();
      onSelectTab(item.id);
      return;
    }
    router.push(item.href);
  };

  return (
    <>
      <div className="hidden md:flex fixed top-6 left-6 z-40 select-none">
        <Link href="/app" aria-label="Source.io home">
          <BrandMark className="size-12" />
        </Link>
      </div>

      <aside 
        className={cn(
          "hidden md:flex flex-col fixed left-6 top-1/2 -translate-y-1/2 z-40 select-none transition-all duration-300 ease-out",
          isExpanded ? "w-[230px]" : "w-[64px]"
        )}
      >
        <motion.div 
          animate={{ width: isExpanded ? 230 : 64 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="bg-card rounded-2xl border border-border p-2.5 flex flex-col items-center shadow-float overflow-hidden"
        >
          {/* Navigation Items Stack */}
          <div className="flex flex-col items-stretch gap-3 w-full">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => handleItemClick(e, item)}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "h-11 rounded-lg flex items-center transition-all duration-200 cursor-pointer relative group",
                    isExpanded ? "px-3.5 gap-3.5 w-full justify-start" : "w-11 justify-center mx-auto",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />

                  {/* Expanded Text Label */}
                  {isExpanded && (
                    <motion.span
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -6 }}
                      transition={{ duration: 0.15 }}
                      className={cn(
                        "text-sm font-semibold whitespace-nowrap overflow-hidden text-ellipsis",
                        isActive ? "text-primary-foreground" : "text-foreground"
                      )}
                    >
                      {item.label}
                    </motion.span>
                  )}

                  {/* Tooltip in collapsed mode */}
                  {!isExpanded && (
                    <span className="pointer-events-none absolute left-14 px-2.5 py-1 rounded-lg bg-popover text-popover-foreground border border-border text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Expand / Collapse Toggle + Theme */}
          <div className="flex flex-col items-center gap-1.5 w-full pt-2 mt-1 border-t border-border">
            {/* Quick theme toggle */}
            <button
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className={cn(
                "h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent flex items-center transition-all cursor-pointer",
                isExpanded ? "w-full px-3 gap-2.5 justify-start" : "w-8 justify-center mx-auto"
              )}
            >
              {theme === "dark" ? <Sun className="size-4 shrink-0" /> : <Moon className="size-4 shrink-0" />}
              {isExpanded && (
                <span className="text-sm font-medium text-foreground">
                  {theme === "dark" ? "Light mode" : "Dark mode"}
                </span>
              )}
            </button>

            {/* Expand / Collapse Button */}
            <button
              onClick={toggleExpand}
              aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
              title={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
              className={cn(
                "h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent flex items-center transition-all cursor-pointer",
                isExpanded ? "w-full px-3 gap-2.5 justify-start" : "w-8 justify-center mx-auto"
              )}
            >
              {isExpanded ? (
                <>
                  <ChevronLeft className="size-4 shrink-0" />
                  <span className="text-sm font-medium text-foreground">Collapse</span>
                </>
              ) : (
                <ChevronRight className="size-4 shrink-0" />
              )}
            </button>
          </div>
        </motion.div>
      </aside>

      {/* Mobile Floating Bottom Navigation Bar */}
      {!hideOnPhone && <nav aria-label="Main" className="md:hidden fixed bottom-4 left-4 right-4 z-50 bg-card rounded-2xl border border-border p-2 px-3 flex items-center justify-between shadow-float">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => handleItemClick(e, item)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex-1 min-h-12 px-2 rounded-lg transition-colors flex flex-col items-center justify-center gap-0.5 text-sm font-medium focus-ring",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground"
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>}
    </>
  );
}
