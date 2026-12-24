"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/features/auth/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Loader2, Mail, ArrowRight } from "lucide-react";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { ForgotPassword } from "@/features/auth/components/ForgotPassword";
import { track } from "@/lib/analytics/track";
import { safeNextPath } from "@/features/auth/lib/safeNextPath";

export default function Auth() {
  const { user, loading, legacySessionExpired } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryMode = searchParams.get("mode");
  // proxy.ts sends signed-out visitors here with ?next=<path>; ?redirect= is the legacy name.
  const redirectTarget = safeNextPath(searchParams.get("next") ?? searchParams.get("redirect"));
  const callbackFailed = searchParams.get("error") === "callback";
  const resetFailed = searchParams.get("error") === "reset";
  // OAuth and email-confirmation links land on the PKCE callback, which sets the session cookie.
  const callbackUrl = () =>
    `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTarget)}`;

  const { toast } = useToast();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">(
    queryMode === "signup" || queryMode === "forgot" ? queryMode : "signin",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);

  useEffect(() => {
    if (queryMode === "signup" || queryMode === "signin" || queryMode === "forgot") {
      setMode(queryMode);
    }
  }, [queryMode]);

  useEffect(() => {
    if (!loading && user) router.replace(redirectTarget);
  }, [user, loading, router, redirectTarget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: callbackUrl(),
            data: { display_name: displayName || email.split("@")[0] },
          },
        });
        if (error) throw error;
        // An empty identities array means the email is already registered (Supabase obfuscates it).
        if (data?.user && (data.user.identities?.length ?? 1) > 0) track("signup_completed", { method: "email" });

        if (data?.session) {
          toast({ title: "Account created", description: "You're signed in." });
        } else {
          setSignupSuccess(true);
          toast({ 
            title: "Verification email sent", 
            description: "Please check your inbox to confirm your account.",
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: unknown) {
      toast({
        title: "Authentication failed",
        description: err instanceof Error ? err.message : "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <AuthShell>
      {mode === "forgot" ? (
        <ForgotPassword initialEmail={email} linkFailed={resetFailed} onBack={() => setMode("signin")} />
      ) : signupSuccess ? (
        <div className="text-center py-4 space-y-6 animate-in fade-in zoom-in duration-300">
          <div className="h-16 w-16 mx-auto rounded-full bg-sky-50 dark:bg-zinc-800 border border-sky-200 dark:border-zinc-700 flex items-center justify-center text-sky-600 dark:text-zinc-200 shadow-sm">
            <Mail className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground font-display">Check your inbox</h2>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
              We have sent a verification link to <span className="font-semibold text-foreground">{email}</span>. 
              Please click the link to activate your account.
            </p>
          </div>
          <Button 
            onClick={() => {
              setSignupSuccess(false);
              setMode("signin");
            }} 
            className="w-full mt-4 font-semibold rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-white"
          >
            Back to Sign In
          </Button>
        </div>
      ) : (
        <>
          {(legacySessionExpired || callbackFailed) && (
            <p role="status" className="mb-4 rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground leading-relaxed">
              {callbackFailed
                ? "That sign-in link is invalid or has expired. Please sign in again."
                : "We updated how sign-in works. Please sign in once more to continue."}
            </p>
          )}
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground font-display">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {mode === "signin" ? "Log in to access your study library." : "Start building your intelligent workspace."}
            </p>
          </div>

          {/* Instant Demo Launcher Pill */}
          <div className="mb-5">
            <Button
              asChild
              className="w-full bg-muted/60 hover:bg-muted dark:bg-zinc-800/80 dark:hover:bg-zinc-800 text-foreground border border-border/80 font-semibold py-2.5 rounded-full flex items-center justify-center gap-2 text-xs shadow-2xs transition-all"
            >
              <Link href="/demo">
                <Sparkles className="h-3.5 w-3.5 text-foreground shrink-0" />
                <span>See a sample document (no sign-up needed)</span>
                <ArrowRight className="h-3.5 w-3.5 ml-auto text-muted-foreground" />
              </Link>
            </Button>
          </div>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2.5 text-xs text-muted-foreground font-mono">or email account</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs text-foreground font-medium">Display name</Label>
                <Input 
                  id="name" 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)} 
                  placeholder="Your name" 
                  className="bg-muted/40 border-border focus:border-foreground text-foreground placeholder:text-muted-foreground rounded-xl text-xs"
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs text-foreground font-medium">Email address</Label>
              <Input 
                id="email" 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                placeholder="name@university.edu" 
                className="bg-muted/40 border-border focus:border-foreground text-foreground placeholder:text-muted-foreground rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs text-foreground font-medium">Password</Label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground rounded focus-ring"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <Input 
                id="password" 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                minLength={6} 
                placeholder="••••••••" 
                className="bg-muted/40 border-border focus:border-foreground text-foreground placeholder:text-muted-foreground rounded-xl text-xs"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-white font-semibold py-2.5 rounded-full transition-colors text-xs shadow-sm mt-1" 
              disabled={submitting}
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-white dark:text-zinc-950" /> Connecting…
                </span>
              ) : (
                <span>{mode === "signin" ? "Sign in to Workspace" : "Create Account"}</span>
              )}
            </Button>
            {mode === "signup" && (
              <p className="text-xs text-muted-foreground text-center leading-relaxed">
                By creating an account you agree to the{" "}
                <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">Terms</Link> and{" "}
                <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">Privacy Policy</Link>.
              </p>
            )}
          </form>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2.5 text-xs text-muted-foreground font-mono">or continue with</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full bg-card border-border hover:bg-accent text-foreground font-medium py-2 rounded-full flex items-center justify-center gap-2 text-xs shadow-2xs"
            disabled={submitting}
            onClick={async () => {
              setSubmitting(true);
              try {
                const { error } = await supabase.auth.signInWithOAuth({
                  provider: "google",
                  options: {
                    redirectTo: callbackUrl(),
                  },
                });
                if (error) throw error;
              } catch (err: unknown) {
                toast({
                  title: "Google sign-in failed",
                  description: err instanceof Error ? err.message : "Something went wrong.",
                  variant: "destructive",
                });
                setSubmitting(false);
              }
            }}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 12s4.3 9.7 9.6 9.7c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"/>
            </svg>
            Google Workspace
          </Button>

          <div className="mt-5 text-center text-xs text-muted-foreground">
            {mode === "signin" ? (
              <>
                Don't have an account?{" "}
                <button className="text-sky-700 dark:text-sky-400 font-semibold hover:underline transition-all rounded focus-ring ml-1" onClick={() => setMode("signup")}>Sign up free</button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button className="text-sky-700 dark:text-sky-400 font-semibold hover:underline transition-all rounded focus-ring ml-1" onClick={() => setMode("signin")}>Sign in here</button>
              </>
            )}
          </div>
        </>
      )}
    </AuthShell>
  );
}
