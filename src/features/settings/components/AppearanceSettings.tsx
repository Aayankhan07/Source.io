"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/hooks/use-theme";
import { useSettings } from "../context/SettingsContext";
import type { AppTheme } from "../types";
import { ChoiceGroup, SettingsSection } from "./SettingsSection";

const THEMES: { id: AppTheme; label: string; hint: string }[] = [
  { id: "light", label: "Light", hint: "Ink on warm paper" },
  { id: "dark", label: "Dark", hint: "Easier at night" },
  { id: "system", label: "Match my device", hint: "Uses your device setting now" },
];

const SPEEDS = [
  { id: "180", label: "Careful", hint: "180 words a minute" },
  { id: "200", label: "Average", hint: "200 words a minute" },
  { id: "250", label: "Fast", hint: "250 words a minute" },
];

const deviceTheme = () =>
  window.matchMedia?.("(prefers-color-scheme: dark)").matches ? ("dark" as const) : ("light" as const);

export default function AppearanceSettings() {
  const { settings, updateSettings } = useSettings();
  const { theme, setTheme } = useTheme();
  const [device, setDevice] = useState<"light" | "dark" | null>(null);
  useEffect(() => setDevice(deviceTheme()), []);

  // The dock can switch theme too, so "match my device" only counts while the two agree.
  const selected: AppTheme = settings.theme === "system" && theme === device ? "system" : theme;

  return (
    <div className="space-y-5">
      <SettingsSection title="Theme">
        <ChoiceGroup
          label="Theme"
          value={selected}
          options={THEMES}
          onChange={(id) => {
            setTheme(id === "system" ? deviceTheme() : id);
            updateSettings({ theme: id });
          }}
        />
      </SettingsSection>
      <SettingsSection title="Reading speed" description="Used to estimate how long each set of notes takes to read.">
        <ChoiceGroup
          label="Reading speed"
          value={String(settings.readingTargetWpm)}
          options={SPEEDS}
          onChange={(id) => updateSettings({ readingTargetWpm: Number(id) })}
        />
      </SettingsSection>
    </div>
  );
}
