"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/features/auth/context/AuthContext";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const MIN_LENGTH = 6;

/** Reached from the emailed link: /auth/callback has already turned it into a session. */
export default function ResetPassword() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { error: failure } = await supabase.auth.updateUser({ password });
      if (failure) throw failure;
      toast({ title: "Password changed", description: "You're signed in." });
      router.replace("/app");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AuthShell>
        <p role="status" className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Checking your link…
        </p>
      </AuthShell>
    );
  }

  if (!user) {
    return (
      <AuthShell>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground font-display">This link has expired</h2>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Reset links work once, for a short time, in the browser that asked for them.
        </p>
        <Button asChild className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-full transition-colors text-xs shadow-sm mt-6">
          <Link href="/auth?mode=forgot">Get a new link</Link>
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground font-display">Set a new password</h2>
        <p className="text-xs text-muted-foreground mt-1 break-words">For {user.email}</p>
      </div>
      <form onSubmit={submit} className="space-y-3.5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="new-password" className="text-xs text-foreground font-medium">New password</Label>
            <button
              type="button"
              aria-pressed={visible}
              onClick={() => setVisible((v) => !v)}
              className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground rounded focus-ring"
            >
              {visible ? "Hide" : "Show"}<span className="sr-only"> password</span>
            </button>
          </div>
          <Input
            id="new-password"
            type={visible ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={MIN_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby="new-password-hint"
            aria-invalid={error ? true : undefined}
            className="bg-muted/40 border-border focus:border-foreground text-foreground placeholder:text-muted-foreground rounded-xl text-xs"
          />
          <p id="new-password-hint" className="text-xs text-muted-foreground">At least {MIN_LENGTH} characters.</p>
        </div>
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-full transition-colors text-xs shadow-sm" disabled={saving}>
          {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
          {saving ? "Saving…" : "Save password"}
        </Button>
      </form>
    </AuthShell>
  );
}
