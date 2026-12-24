"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ROLE_METADATA, type CitationStyle, type NoteSectionToggles, type UserRole } from "@/types/customization";
import { useSettings } from "../context/SettingsContext";
import { ROLE_ICONS, ROLE_ORDER, STUDY_TOOLS, toggleTool } from "../studyTools";
import { ChoiceGroup, SettingsRow, SettingsRows, SettingsSection } from "./SettingsSection";

const NOTE_SECTIONS: { key: keyof NoteSectionToggles; label: string; desc: string }[] = [
  { key: "executiveOverview", label: "Summary", desc: "The main argument in a few lines" },
  { key: "mathProofs", label: "Formulas and proofs", desc: "Worked through step by step" },
  { key: "contrastTables", label: "Comparison tables", desc: "Similar ideas side by side" },
  { key: "misconceptions", label: "Common mistakes", desc: "What people usually get wrong" },
  { key: "analogies", label: "Everyday analogies", desc: "Hard ideas in familiar terms" },
  { key: "discussionPrompts", label: "Discussion questions", desc: "For seminars and study groups" },
  { key: "actionItems", label: "Takeaways", desc: "A checklist to finish on" },
];

const DEPTH: Record<number, string> = {
  1: "Simple, everyday language",
  2: "Clear definitions for school exams",
  3: "Standard university depth",
  4: "Advanced, for postgraduates",
  5: "Research level, with critique of methods",
};

const CITATIONS: { id: CitationStyle; label: string; hint: string }[] = [
  { id: "coordinate_pills", label: "Page and paragraph", hint: "[p. 14, ¶3]" },
  { id: "simple_page", label: "Page only", hint: "[Page 14]" },
  { id: "apa_7", label: "APA", hint: "(Author, 2024)" },
];

export default function CustomizationSettings() {
  const { userRole, preferences, setUserRole, updatePreferences, resetToRolePreset } = useSettings();
  const { toast } = useToast();
  const [directive, setDirective] = useState(preferences.customSystemInstruction ?? "");

  useEffect(() => setDirective(preferences.customSystemInstruction ?? ""), [preferences.customSystemInstruction]);

  const chooseRole = async (role: UserRole) => {
    await setUserRole(role);
    toast({ title: `Set to ${ROLE_METADATA[role].label}`, description: "The options below now match this role." });
  };

  return (
    <div className="space-y-5">
      <SettingsSection
        title="Your role"
        description="Sets sensible defaults for your notes and tools. Changing it replaces the options below."
        action={
          <Button
            onClick={async () => {
              await resetToRolePreset(userRole);
              toast({ title: "Back to defaults" });
            }}
          >
            <RotateCcw aria-hidden="true" />
            Reset
          </Button>
        }
      >
        <div role="radiogroup" aria-label="Your role" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ROLE_ORDER.map((role) => {
            const Icon = ROLE_ICONS[role];
            const selected = userRole === role;
            return (
              <button
                key={role}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => void chooseRole(role)}
                className={cn(
                  "p-4 rounded-lg border text-left flex items-start gap-3 transition-colors",
                  selected ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-border-strong",
                )}
              >
                <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-medium">{ROLE_METADATA[role].label}</span>
                  <span className="block text-sm text-muted-foreground mt-0.5">{ROLE_METADATA[role].desc}</span>
                </span>
              </button>
            );
          })}
        </div>
      </SettingsSection>

      <SettingsSection title="Study tools" description="Choose what appears when you open a document.">
        <SettingsRows>
          {STUDY_TOOLS.map((tool) => (
            <SettingsRow
              key={tool.id}
              label={tool.label}
              description={tool.desc}
              icon={<tool.icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />}
            >
              <Switch
                checked={preferences.enabledModes.includes(tool.id)}
                onCheckedChange={() => {
                  const next = toggleTool(preferences.enabledModes, tool.id);
                  if (next) void updatePreferences({ enabledModes: next });
                  else toast({ title: "Keep at least one tool on" });
                }}
              />
            </SettingsRow>
          ))}
        </SettingsRows>
      </SettingsSection>

      <SettingsSection title="What your notes include" description="Applies the next time you generate notes.">
        <SettingsRows>
          {NOTE_SECTIONS.map((s) => (
            <SettingsRow key={s.key} label={s.label} description={s.desc}>
              <Switch
                checked={preferences.noteSections[s.key]}
                onCheckedChange={(checked) =>
                  void updatePreferences({ noteSections: { ...preferences.noteSections, [s.key]: checked } })
                }
              />
            </SettingsRow>
          ))}
        </SettingsRows>
      </SettingsSection>

      <SettingsSection title="Depth and references">
        <div className="space-y-8">
          <div className="max-w-xl">
            <p className="text-sm font-medium">How deep should explanations go?</p>
            <p className="text-sm text-muted-foreground mb-4">{DEPTH[preferences.rigorLevel]}</p>
            <Slider
              aria-label="Explanation depth"
              value={[preferences.rigorLevel]}
              min={1}
              max={5}
              step={1}
              onValueChange={([v]) => void updatePreferences({ rigorLevel: (v || 3) as 1 | 2 | 3 | 4 | 5 })}
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-2">
              <span>Simple</span>
              <span>Research level</span>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium">How should notes refer to your source?</p>
            <p className="text-sm text-muted-foreground mb-3 max-w-prose">
              The AI writes these references, so check important ones. Chat answers link to the passage itself.
            </p>
            <ChoiceGroup
              label="Reference style"
              value={preferences.citationStyle === "exact_coordinate" ? "coordinate_pills" : preferences.citationStyle}
              options={CITATIONS}
              onChange={(id) => void updatePreferences({ citationStyle: id })}
            />
          </div>

          <div className="max-w-xl">
            <label htmlFor="custom-ai-directive" className="text-sm font-medium">Extra instruction (optional)</label>
            <p className="text-sm text-muted-foreground mb-2">Followed every time something is generated.</p>
            <Input
              id="custom-ai-directive"
              value={directive}
              onChange={(e) => setDirective(e.target.value)}
              onBlur={() => {
                if (directive !== (preferences.customSystemInstruction ?? ""))
                  void updatePreferences({ customSystemInstruction: directive });
              }}
              placeholder="For example: add a mnemonic for each key term"
            />
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}
