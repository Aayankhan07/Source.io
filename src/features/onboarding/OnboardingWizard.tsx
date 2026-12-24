"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "@/features/settings/context/SettingsContext";
import { ROLE_ICONS, ROLE_ORDER, STUDY_TOOLS, toggleTool } from "@/features/settings/studyTools";
import { useToast } from "@/hooks/use-toast";
import { track } from "@/lib/analytics/track";
import { cn } from "@/lib/utils";
import { ROLE_METADATA, ROLE_PRESETS, type UserRole, type WorkspacePreferences } from "@/types/customization";

/** Onboarding ends at the first upload: /app opens the upload dialog (drop a PDF or paste text). */
const FIRST_UPLOAD_ROUTE = "/app?upload=1";

/**
 * Two questions: who you are and which tools you want. Note sections, depth and
 * citation style come from the role preset and can be changed in Settings.
 */
export default function OnboardingWizard() {
  const router = useRouter();
  const { toast } = useToast();
  const { completeOnboarding, userRole, preferences } = useSettings();

  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<UserRole>(userRole || "undergrad");
  const [prefs, setPrefs] = useState<WorkspacePreferences>(preferences || ROLE_PRESETS[userRole || "undergrad"]);
  const [submitting, setSubmitting] = useState(false);

  const finish = useCallback(
    async (finalRole: UserRole, finalPrefs: WorkspacePreferences, completed: boolean) => {
      setSubmitting(true);
      try {
        await completeOnboarding(finalRole, finalPrefs);
        if (completed) track("onboarding_completed");
      } catch {
        toast({
          title: "Couldn't save your choices",
          description: "You can set them again in Settings.",
          variant: "destructive",
        });
      } finally {
        router.replace(FIRST_UPLOAD_ROUTE);
        setSubmitting(false);
      }
    },
    [completeOnboarding, router, toast],
  );

  return (
    <div className="min-h-screen flex flex-col px-4 sm:px-8">
      <header className="max-w-3xl w-full mx-auto flex items-center justify-between py-5">
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <span className="font-display font-semibold text-lg">Source.io</span>
        </div>
        <Button
          hierarchy="tertiary-gray"
          onClick={() => void finish("undergrad", ROLE_PRESETS.undergrad, false)}
          disabled={submitting}
        >
          Skip
        </Button>
      </header>

      <main className="max-w-3xl w-full mx-auto flex-1 py-8 sm:py-14">
        <div key={step} className="animate-fade-in">
          <p className="text-sm text-muted-foreground mb-2">Step {step} of 2</p>
          {step === 1 ? (
            <>
              <h1 className="text-3xl sm:text-4xl">Who are you studying as?</h1>
              <p className="mt-3 text-base text-muted-foreground max-w-xl">
                This sets how deep your notes go and which sections they include. You can change it any time.
              </p>
              <div role="radiogroup" aria-label="Your role" className="mt-8 grid sm:grid-cols-2 gap-2.5">
                {ROLE_ORDER.map((id) => {
                  const Icon = ROLE_ICONS[id];
                  const selected = role === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setRole(id);
                        setPrefs(ROLE_PRESETS[id]);
                      }}
                      className={cn(
                        "p-4 rounded-lg border bg-card text-left flex items-start gap-3 transition-colors",
                        selected ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-border-strong",
                      )}
                    >
                      <Icon className="size-5 mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span className="flex-1 min-w-0">
                        <span className="block text-base font-medium">{ROLE_METADATA[id].label}</span>
                        <span className="block text-sm text-muted-foreground mt-0.5">{ROLE_METADATA[id].desc}</span>
                      </span>
                      <Check className={cn("size-4 mt-1 shrink-0", !selected && "invisible")} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <h1 className="text-3xl sm:text-4xl">Which tools do you want?</h1>
              <p className="mt-3 text-base text-muted-foreground max-w-xl">
                These appear when you open a document. Turn off anything you won&apos;t use.
              </p>
              <ul className="mt-8 rounded-lg border border-border bg-card divide-y divide-border">
                {STUDY_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <li key={tool.id}>
                      <label className="p-4 flex items-center gap-4 cursor-pointer">
                        <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span className="flex-1 min-w-0">
                          <span className="block text-base font-medium">{tool.label}</span>
                          <span className="block text-sm text-muted-foreground">{tool.desc}</span>
                        </span>
                        <Switch
                          checked={prefs.enabledModes.includes(tool.id)}
                          onCheckedChange={() => {
                            const next = toggleTool(prefs.enabledModes, tool.id);
                            if (next) setPrefs((p) => ({ ...p, enabledModes: next }));
                            else toast({ title: "Keep at least one tool on" });
                          }}
                        />
                      </label>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </main>

      <footer className="sticky bottom-0 bg-background border-t border-border -mx-4 sm:-mx-8 px-4 sm:px-8">
        <div className="max-w-3xl mx-auto flex items-center justify-between py-4">
          {step === 2 ? (
            <Button size="xl" onClick={() => setStep(1)} disabled={submitting}>
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>
          ) : (
            <span />
          )}
          {step === 1 ? (
            <Button hierarchy="primary" size="xl" onClick={() => setStep(2)}>
              Continue
              <ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <Button hierarchy="primary" size="xl" isLoading={submitting} onClick={() => void finish(role, prefs, true)}>
              Add your first document
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
