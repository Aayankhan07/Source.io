"use client";

import { useState } from "react";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Asks for a reset link. The confirmation is the same whether or not the address has an account,
 * and rate-limit errors are not shown, because either would reveal who is registered.
 */
export function ForgotPassword({ initialEmail, linkFailed, onBack }: { initialEmail: string; linkFailed: boolean; onBack: () => void }) {
  const [email, setEmail] = useState(initialEmail);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "offline">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/auth/reset")}`,
      });
      setState(error && isAuthRetryableFetchError(error) ? "offline" : "sent");
    } catch {
      setState("offline");
    }
  };

  if (state === "sent") {
    return (
      <div className="space-y-5" role="status">
        <div>
          <h1 className="text-2xl">Check your inbox</h1>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            If <span className="font-medium text-foreground break-words">{email.trim()}</span> has an account, a link to set a new
            password is on its way. Open it in this browser. It can take a few minutes, so check your spam folder too.
          </p>
        </div>
        <Button hierarchy="primary" size="xl" className="w-full" onClick={onBack}>Back to sign in</Button>
        <Button hierarchy="tertiary-gray" className="w-full" onClick={() => setState("idle")}>Use a different email</Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl">Reset your password</h1>
        <p className="text-sm text-muted-foreground mt-1">We&apos;ll email you a link to set a new one.</p>
      </div>
      {linkFailed && (
        <p role="status" className="mb-4 rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground leading-relaxed">
          That reset link has expired, was already used, or was opened in a different browser. Request a new one here.
        </p>
      )}
      <form onSubmit={submit} className="space-y-3.5">
        <div className="space-y-1.5">
          <Label htmlFor="reset-email" className="text-sm text-foreground font-medium">Email address</Label>
          <Input
            id="reset-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@university.edu"
          />
        </div>
        {state === "offline" && (
          <p role="alert" className="text-sm text-destructive">We couldn&apos;t send that. Check your connection and try again.</p>
        )}
        <Button hierarchy="primary" type="submit" size="xl" className="w-full" disabled={state === "sending"}>
          {state === "sending" && <Loader2 className="animate-spin" aria-hidden="true" />}
          {state === "sending" ? "Sending…" : "Email me a link"}
        </Button>
      </form>
      <Button hierarchy="tertiary-gray" className="w-full mt-3" onClick={onBack}>Back to sign in</Button>
    </>
  );
}
