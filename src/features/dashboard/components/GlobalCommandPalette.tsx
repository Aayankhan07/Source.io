"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Dialog, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { useDocumentsList } from "../hooks/useDocumentsList";
import { useAppShell } from "@/features/documents/context/AppShellContext";
import { Search, X, FileText, BookOpen, Plus, LayoutDashboard, Settings, CornerDownLeft, Sliders, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/features/settings/context/SettingsContext";
import { useToast } from "@/hooks/use-toast";
import { ROLE_METADATA, UserRole } from "@/types/customization";

export function GlobalCommandPalette() {
  const router = useRouter();
  const { searchOpen, setSearchOpen, openUpload, setActiveView } = useAppShell();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcut listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen, setSearchOpen]);

  // Reset the search whenever the palette opens (focus is moved by the dialog's onOpenAutoFocus).
  useEffect(() => {
    if (searchOpen) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [searchOpen]);

  // Shared documents query (same key + select as the dashboard)
  const { data: documents = [] } = useDocumentsList();

  const { userRole, setUserRole } = useSettings();
  const { toast } = useToast();

  const roleActions = useMemo(() => {
    return (Object.keys(ROLE_METADATA) as UserRole[]).map((r) => {
      const meta = ROLE_METADATA[r];
      const isCurrent = userRole === r;
      return {
        id: `role-${r}`,
        title: `Study as: ${meta.label}`,
        subtitle: isCurrent ? "Current role" : meta.desc,
        icon: GraduationCap,
        run: () => {
          setSearchOpen(false);
          setUserRole(r);
          toast({
            title: `Now set up for: ${meta.label}`,
            description: meta.desc,
          });
        },
      };
    });
  }, [userRole, setUserRole, toast, setSearchOpen]);

  // Built-in workspace navigation actions
  const defaultActions = useMemo(() => [
    {
      id: "action-upload",
      title: "Add a source",
      subtitle: "PDF, Word, recording, YouTube or text",
      icon: Plus,
      run: () => {
        setSearchOpen(false);
        openUpload();
      },
    },
    {
      id: "action-dashboard",
      title: "Home",
      subtitle: "Recent sources and cards to review",
      icon: LayoutDashboard,
      run: () => {
        setSearchOpen(false);
        setActiveView("dashboard");
        router.push("/app");
      },
    },
    {
      id: "action-library",
      title: "All sources",
      subtitle: "Everything in your library",
      icon: BookOpen,
      run: () => {
        setSearchOpen(false);
        setActiveView("library");
        router.push("/app");
      },
    },
    {
      id: "action-customization",
      title: "Study settings",
      subtitle: "Your role, tools and note format",
      icon: Sliders,
      run: () => {
        setSearchOpen(false);
        router.push("/app/settings?tab=customization");
      },
    },
    {
      id: "action-settings",
      title: "AI settings",
      subtitle: "Models and your own API keys",
      icon: Settings,
      run: () => {
        setSearchOpen(false);
        router.push("/app/settings?tab=models");
      },
    },
  ], [openUpload, router, setActiveView, setSearchOpen]);

  // Filtered documents
  const filteredDocs = useMemo(() => {
    if (!query.trim()) return documents.slice(0, 8);
    const q = query.toLowerCase();
    return documents.filter((doc) =>
      (doc.title || "Untitled Document").toLowerCase().includes(q) ||
      (doc.source_type || "").toLowerCase().includes(q)
    );
  }, [documents, query]);

  // Combined selectable items
  const combinedItems = useMemo(() => {
    const docItems = filteredDocs.map((doc) => ({
      id: `doc-${doc.id}`,
      title: doc.title || "Untitled Document",
      badge: doc.source_type,
      icon: FileText,
      run: () => {
        setSearchOpen(false);
        router.push(`/app/doc/${doc.id}`);
      },
    }));

    if (!query.trim()) {
      return [...defaultActions, ...roleActions.slice(0, 3), ...docItems];
    }

    const q = query.toLowerCase();
    const matchingRoles = roleActions.filter(
      (a) => a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q)
    );
    const matchingActions = defaultActions.filter(
      (a) => a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q)
    );

    return [...matchingActions, ...matchingRoles, ...docItems];
  }, [defaultActions, roleActions, filteredDocs, query, router, setSearchOpen]);

  // Reset selected index when items change
  useEffect(() => {
    setSelectedIndex(0);
  }, [combinedItems.length]);

  // Handle keyboard navigation inside the list
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, combinedItems.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + combinedItems.length) % Math.max(1, combinedItems.length));
    } else if (e.key === "Enter" && combinedItems[selectedIndex]) {
      e.preventDefault();
      combinedItems[selectedIndex].run();
    }
  };

  const listId = "command-palette-results";
  const optionId = (idx: number) => `command-palette-option-${idx}`;

  // Keep the highlighted option visible while arrowing through a long list.
  useEffect(() => {
    if (!searchOpen) return;
    document.getElementById(`command-palette-option-${selectedIndex}`)?.scrollIntoView?.({ block: "nearest" });
  }, [selectedIndex, searchOpen]);

  return (
    <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="fixed left-1/2 top-16 sm:top-24 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-float select-none overflow-hidden duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 focus:outline-none"
        >
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">
            Search your study sources or jump to an action. Use the up and down arrow keys to move and Enter to open.
          </DialogDescription>

          {/* Search Input Bar */}
          <div className="flex items-center gap-3 border-b border-border pb-3 mb-3">
            <Search className="size-4.5 text-muted-foreground shrink-0" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-label="Search sources and actions"
              aria-expanded={combinedItems.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={combinedItems[selectedIndex] ? optionId(selectedIndex) : undefined}
              placeholder="Search your sources, or go to…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              className="w-full bg-transparent text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="size-7 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground cursor-pointer"
                aria-label="Clear search"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
            <DialogPrimitive.Close
              className="hidden sm:inline-flex items-center gap-0.5 rounded bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground border border-border cursor-pointer"
              aria-label="Close search"
            >
              ESC
            </DialogPrimitive.Close>
          </div>

          {/* Item List */}
          <div id={listId} role="listbox" aria-label="Results" className="flex flex-col gap-1 max-h-[340px] overflow-y-auto pr-1">
            {combinedItems.length === 0 ? (
              <div role="status" className="py-10 text-center text-sm text-muted-foreground flex flex-col items-center">
                <BookOpen className="size-6 text-muted-foreground mb-2" aria-hidden="true" />
                <span>Nothing matches &quot;{query}&quot;</span>
              </div>
            ) : (
              combinedItems.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const Icon = item.icon;

                return (
                  <div
                    key={item.id}
                    id={optionId(idx)}
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={-1}
                    onClick={() => item.run()}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={cn(
                      "p-2.5 sm:p-3 rounded-lg text-left flex items-center justify-between text-sm font-semibold cursor-pointer transition-colors",
                      isSelected
                        ? "bg-muted text-foreground"
                        : "text-foreground hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-center gap-3 truncate pr-2">
                      <div className={cn(
                        "size-8 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}>
                        <Icon className="size-4" aria-hidden="true" />
                      </div>
                      <div className="truncate">
                        <span className="block truncate text-sm font-semibold">
                          {item.title}
                        </span>
                        {"subtitle" in item && item.subtitle && (
                          <span className="block truncate text-sm font-normal text-muted-foreground font-sans mt-0.5">
                            {item.subtitle}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {"badge" in item && item.badge && (
                        <span className="text-xs px-2 py-0.5 rounded-md bg-accent text-muted-foreground">
                          {item.badge}
                        </span>
                      )}
                      {isSelected && (
                        <CornerDownLeft className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Keyboard Hint Bar */}
          <div aria-hidden="true" className="mt-3 pt-2.5 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-muted px-1 py-0.5 border border-border text-xs">↑</kbd>
                <kbd className="rounded bg-muted px-1 py-0.5 border border-border text-xs">↓</kbd>
                Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-muted px-1 py-0.5 border border-border text-xs">↵</kbd>
                Open
              </span>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
