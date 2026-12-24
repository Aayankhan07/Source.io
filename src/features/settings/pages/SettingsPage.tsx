"use client";

import { Suspense, useCallback, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AIModelSettings from "../components/AIModelSettings";
import AudioSettings from "../components/AudioSettings";
import AppearanceSettings from "../components/AppearanceSettings";
import DataStorageSettings from "../components/DataStorageSettings";
import CustomizationSettings from "../components/CustomizationSettings";
import PlanBillingSettings from "../components/PlanBillingSettings";

type SettingsTab = "customization" | "billing" | "models" | "audio" | "appearance" | "data";

const SETTINGS_TABS: readonly SettingsTab[] = ["customization", "billing", "models", "audio", "appearance", "data"];

function isSettingsTab(value: string | null | undefined): value is SettingsTab {
  return !!value && (SETTINGS_TABS as readonly string[]).includes(value);
}

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "customization", label: "Study" },
  { id: "models", label: "AI" },
  { id: "audio", label: "Audio" },
  { id: "appearance", label: "Appearance" },
  { id: "billing", label: "Plan" },
  { id: "data", label: "Data" },
];

const PANEL_CLASS = "mt-0 focus-visible:ring-offset-4";

/** Settings, one tab per area. The active tab is in the URL (?tab=billing) so it can be deep-linked. */
export default function SettingsPage() {
  // useSearchParams needs a Suspense boundary for the route to prerender.
  return (
    <Suspense fallback={null}>
      <SettingsPageContent />
    </Suspense>
  );
}

function SettingsPageContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams?.get("tab");
  const activeTab: SettingsTab = isSettingsTab(requested) ? requested : "customization";

  const setActiveTab = useCallback(
    (value: string) => {
      if (!isSettingsTab(value)) return;
      const next = new URLSearchParams(searchParams?.toString());
      next.set("tab", value);
      window.history.replaceState(null, "", `${pathname}?${next.toString()}`);
    },
    [pathname, searchParams],
  );

  // On phones the tab row scrolls sideways: bring the selected tab into view.
  useEffect(() => {
    document.querySelector('[aria-label="Settings sections"] [data-state="active"]')?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [activeTab]);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <h1 className="text-3xl sm:text-4xl mb-6">Settings</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList
          aria-label="Settings sections"
          className="h-auto w-full justify-start rounded-none bg-transparent p-0 mb-6 gap-0 sm:gap-1 border-b border-border overflow-x-auto scrollbar-none"
        >
          {TABS.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="h-11 px-2.5 sm:px-3.5 rounded-none border-b-2 border-transparent -mb-px text-sm text-muted-foreground data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:border-foreground"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="w-full pb-16">
          <TabsContent value="customization" className={PANEL_CLASS}><CustomizationSettings /></TabsContent>
          <TabsContent value="billing" className={PANEL_CLASS}>
            <PlanBillingSettings onSwitchToModelsTab={() => setActiveTab("models")} />
          </TabsContent>
          <TabsContent value="models" className={PANEL_CLASS}><AIModelSettings /></TabsContent>
          <TabsContent value="audio" className={PANEL_CLASS}><AudioSettings /></TabsContent>
          <TabsContent value="appearance" className={PANEL_CLASS}><AppearanceSettings /></TabsContent>
          <TabsContent value="data" className={PANEL_CLASS}><DataStorageSettings /></TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
