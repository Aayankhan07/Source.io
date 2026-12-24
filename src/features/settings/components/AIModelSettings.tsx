"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ExternalLink, HelpCircle, Loader2, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "../context/SettingsContext";
import { NotesDepth, PreferredModel, QuizDifficulty } from "../types";
import { useToast } from "@/hooks/use-toast";
import {
  deleteApiKey,
  saveApiKey,
  testApiKey,
  type ApiKeyProvider,
} from "@/lib/services/apiKeys";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { accountKeys } from "@/lib/queryKeys";
import { useStoredApiKeys } from "../hooks/useStoredApiKeys";
import { ChoiceGroup, SettingsSection } from "./SettingsSection";

const DEPTHS: { id: NotesDepth; label: string; hint: string }[] = [
  { id: "comprehensive", label: "Full", hint: "Complete theory and formulas" },
  { id: "concise", label: "Short", hint: "Key points for quick review" },
  { id: "feynman", label: "Plain language", hint: "Analogies and simple words" },
];

const MODELS: { id: PreferredModel; label: string; hint: string }[] = [
  { id: "llama-3.3-70b", label: "Llama 3.3 70B", hint: "Groq, the default" },
  { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash", hint: "Google" },
  { id: "gpt-4o-mini", label: "GPT-4o mini", hint: "OpenAI" },
  { id: "llama-3.1-8b", label: "Llama 3.1 8B", hint: "Groq, smaller" },
];

const DIFFICULTIES: { id: QuizDifficulty; label: string }[] = [
  { id: "easy", label: "Easy" },
  { id: "moderate", label: "Medium" },
  { id: "challenging", label: "Hard" },
];

const PROVIDER_LABELS: Record<ApiKeyProvider, string> = { groq: "Groq", gemini: "Gemini", openai: "OpenAI" };

const BYOK_PROVIDERS: {
  id: ApiKeyProvider;
  label: string;
  badge: string;
  placeholder: string;
  consoleUrl: string;
}[] = [
  { id: "gemini", label: "Google Gemini API key", badge: "Free tier", placeholder: "AIza...", consoleUrl: "https://aistudio.google.com/apikey" },
  { id: "groq", label: "Groq API key", badge: "Free tier", placeholder: "gsk_...", consoleUrl: "https://console.groq.com/keys" },
  { id: "openai", label: "OpenAI API key", badge: "Paid credit", placeholder: "sk-...", consoleUrl: "https://platform.openai.com/api-keys" },
];

export default function AIModelSettings() {
  const { user } = useAuth();
  const { settings, updateSettings } = useSettings();
  const { toast } = useToast();

  // Saved keys: provider + last 4 characters only (the server never returns a key).
  const queryClient = useQueryClient();
  const savedKeysQuery = useStoredApiKeys();
  const savedFor = savedKeysQuery.keyFor;

  const [busy, setBusy] = useState<{ provider: ApiKeyProvider; action: "save" | "test" | "delete" } | null>(null);
  const [testResults, setTestResults] = useState<Partial<Record<ApiKeyProvider, { ok: boolean; message: string }>>>({});
  const [showGuide, setShowGuide] = useState(false);

  const refreshSavedKeys = () => queryClient.invalidateQueries({ queryKey: accountKeys.apiKeys(user?.id) });

  /** Reads the key straight from the submitted form, so it never lives in component state. */
  const handleSaveKey = async (provider: ApiKeyProvider, form: HTMLFormElement) => {
    const input = form.elements.namedItem("apiKey") as HTMLInputElement | null;
    const key = input?.value.trim() ?? "";
    if (!key) {
      toast({ title: "Key missing", description: "Paste an API key first.", variant: "destructive" });
      return;
    }
    setBusy({ provider, action: "save" });
    try {
      const saved = await saveApiKey(provider, key);
      if (input) input.value = "";
      setTestResults((prev) => ({ ...prev, [provider]: { ok: true, message: `Key ending in ${saved.last4} works and is saved.` } }));
      toast({ title: "Key saved", description: `Your ${PROVIDER_LABELS[provider]} key was checked and stored encrypted.` });
      await refreshSavedKeys();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Could not save the key.";
      setTestResults((prev) => ({ ...prev, [provider]: { ok: false, message } }));
      toast({ title: "Key not saved", description: message, variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const handleTestKey = async (provider: ApiKeyProvider) => {
    setBusy({ provider, action: "test" });
    try {
      const res = await testApiKey(provider);
      setTestResults((prev) => ({ ...prev, [provider]: { ok: true, message: `Key ending in ${res.last4} works.` } }));
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "The key test failed.";
      setTestResults((prev) => ({ ...prev, [provider]: { ok: false, message } }));
    } finally {
      setBusy(null);
    }
  };

  const handleDeleteKey = async (provider: ApiKeyProvider) => {
    setBusy({ provider, action: "delete" });
    try {
      await deleteApiKey(provider);
      setTestResults((prev) => ({ ...prev, [provider]: undefined }));
      toast({ title: "Key deleted", description: `Your ${PROVIDER_LABELS[provider]} key was removed from Source.io.` });
      await refreshSavedKeys();
    } catch (e: unknown) {
      toast({
        title: "Could not delete key",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-5">
      <SettingsSection title="Notes style" description="How long and detailed new notes are.">
        <ChoiceGroup
          label="Notes style"
          value={settings.notesDepth}
          options={DEPTHS}
          onChange={(notesDepth) => updateSettings({ notesDepth })}
        />
      </SettingsSection>

      <SettingsSection title="AI model" description="Used for notes, quizzes, flashcards and chat.">
        <ChoiceGroup
          label="AI model"
          value={settings.preferredModel}
          options={MODELS}
          onChange={(preferredModel) => updateSettings({ preferredModel })}
        />
      </SettingsSection>

      <SettingsSection title="Flashcards and quizzes">
        <div className="space-y-6">
          <div>
            <p className="text-sm font-medium mb-3">Cards per set</p>
            <ChoiceGroup
              label="Cards per set"
              value={String(settings.flashcardBatchSize)}
              options={[10, 15, 20, 30].map((n) => ({ id: String(n), label: String(n) }))}
              onChange={(n) => updateSettings({ flashcardBatchSize: Number(n) })}
            />
          </div>
          <div>
            <p className="text-sm font-medium mb-3">Quiz difficulty</p>
            <ChoiceGroup
              label="Quiz difficulty"
              value={settings.quizDifficulty}
              options={DIFFICULTIES}
              onChange={(quizDifficulty) => updateSettings({ quizDifficulty })}
            />
          </div>
        </div>
      </SettingsSection>

      {/* 4. Your own API keys: stored encrypted on the server; only the last 4 characters are shown */}
      <div className="rounded-2xl bg-card shadow-soft border border-border p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl mb-1">Use your own AI key (optional)</h2>
            <p className="text-sm text-muted-foreground">
              With your own key there is no daily action cap and documents can be up to 300 pages. Source.io works fully without one.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide(!showGuide)}
            className="text-sm font-semibold text-foreground hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <HelpCircle className="size-3.5" />
            <span>{showGuide ? "Hide details" : "How keys are stored"}</span>
          </button>
        </div>

        {/* Short guide: free Gemini key */}
        <div className="p-4 rounded-2xl bg-muted/40 border border-border text-sm text-foreground space-y-2 leading-relaxed">
          <div className="flex items-center gap-2 font-semibold">
            <Sparkles className="size-4 shrink-0" />
            <span>Get a free Gemini key in Google AI Studio (about 2 minutes)</span>
          </div>
          <ol className="list-decimal pl-5 space-y-0.5 text-sm text-muted-foreground">
            <li>
              Open{" "}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-foreground font-semibold underline inline-flex items-center gap-0.5"
              >
                aistudio.google.com/apikey
                <ExternalLink className="size-3" />
              </a>{" "}
              and sign in with your Google account.
            </li>
            <li>Click <strong>Create API key</strong> and copy it (it starts with &quot;AIza&quot;).</li>
            <li>Paste it into the Gemini box below and press <strong>Save</strong>. We check it before saving.</li>
          </ol>
          <p className="text-sm text-muted-foreground">
            Google&apos;s free-tier terms apply to your own account, and Google may use free-tier data to improve its products.
          </p>
        </div>

        {showGuide && (
          <div className="p-4 rounded-2xl bg-muted/50 border border-border space-y-2 text-sm text-foreground leading-relaxed">
            <p>
              An <strong>API key</strong> is an access pass for an AI company. When you save one, Source.io sends your requests to that company with your key instead of using Source.io&apos;s shared daily allowance.
            </p>
            <p>
              • <strong>How it&apos;s stored:</strong> we check the key with the provider, then encrypt it on our server. It is never kept in your browser, and we only ever show its last 4 characters.
            </p>
            <p>
              • <strong>Billing:</strong> the provider&apos;s own limits and prices apply. Groq and Gemini offer free, rate-limited access; OpenAI needs paid credit.
            </p>
            <p>
              • <strong>Leaked key?</strong> Delete it here and revoke it in the provider&apos;s dashboard.
            </p>
          </div>
        )}

        <div className="space-y-4 pt-1">
          {BYOK_PROVIDERS.map((p) => {
            const saved = savedFor(p.id);
            const result = testResults[p.id];
            const isBusy = busy?.provider === p.id;
            return (
              <div
                key={p.id}
                className="space-y-1.5 p-3.5 rounded-2xl bg-muted/50 border border-border"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <Label htmlFor={`byok-${p.id}`} className="text-sm font-semibold text-foreground flex items-center gap-1.5 whitespace-nowrap">
                    <span>{p.label}</span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-muted text-foreground font-semibold">
                      {p.badge}
                    </span>
                  </Label>
                  <a
                    href={p.consoleUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-muted-foreground hover:underline flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Create key</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>

                {saved ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="h-10 px-3.5 flex-1 min-w-[10rem] rounded-lg bg-card border border-border text-xs flex items-center">
                      Saved key ending in •••• {saved.last4}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTestKey(p.id)}
                      disabled={isBusy}
                      className="h-10 px-3.5 rounded-lg text-sm font-semibold bg-muted hover:bg-accent text-foreground flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isBusy && busy?.action === "test" ? <Loader2 className="size-3.5 animate-spin" /> : <ShieldCheck className="size-3.5" />}
                      <span>Test</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteKey(p.id)}
                      disabled={isBusy}
                      className="h-10 px-3.5 rounded-lg text-sm font-semibold text-destructive hover:bg-destructive/10 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isBusy && busy?.action === "delete" ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                      <span>Delete</span>
                    </button>
                  </div>
                ) : (
                  <form
                    className="flex items-center gap-2"
                    autoComplete="off"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSaveKey(p.id, e.currentTarget);
                    }}
                  >
                    <Input
                      id={`byok-${p.id}`}
                      name="apiKey"
                      type="password"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder={p.placeholder}
                      disabled={isBusy}
                      className="flex-1 text-xs rounded-lg bg-card border-border h-10"
                    />
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="h-10 px-4 rounded-lg text-sm font-semibold bg-primary text-primary-foreground flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isBusy && busy?.action === "save" ? <Loader2 className="size-3.5 animate-spin" /> : <ShieldCheck className="size-3.5" />}
                      <span>Save</span>
                    </button>
                  </form>
                )}

                {result && (
                  <p
                    role="status"
                    className={cn(
                      "text-sm font-medium pt-1",
                      result.ok ? "text-success" : "text-destructive"
                    )}
                  >
                    {result.message}
                  </p>
                )}
              </div>
            );
          })}
          {savedKeysQuery.isError && (
            <p className="text-sm text-destructive">Could not load your saved keys. Refresh to try again.</p>
          )}
        </div>
      </div>
    </div>
  );
}
