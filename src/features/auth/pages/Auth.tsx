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
import { Loader2, Mail, ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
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
  // OAuth and email-confirmation links land on the PKCE callback, which sets the session cookie.
  const callbackUrl = () =>
    `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTarget)}`;

  const { toast } = useToast();
  const [mode, setMode] = useState<"signin" | "signup">(queryMode === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);

  useEffect(() => {
    if (queryMode === "signup" || queryMode === "signin") {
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
    <main data-theme="light" className="light min-h-screen flex bg-background text-foreground relative font-sans antialiased">
      <aside className="hidden lg:flex lg:w-1/2 bg-background border-r border-border p-12 flex-col justify-between">
        <Link href="/" className="flex items-center gap-2.5 self-start">
          <BrandMark />
          <span className="font-semibold text-lg font-display">Source.io</span>
        </Link>
        <div className="max-w-lg my-auto">
          <p className="font-display text-4xl xl:text-5xl font-semibold !leading-[1.22] tracking-tight">
            Study from your own material, and <span className="mark">see where it came from</span>.
          </p>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-md">
            Add a PDF, recording or YouTube link. Get notes, flashcards, a quiz and a podcast. Ask questions and open the
            passage behind each answer.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">Free to start. No card needed.</p>
      </aside>

      {/* Right split pane: Login / SignUp Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-4 sm:px-12 py-16">
        {/* Brand header for mobile */}
        <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
          <BrandMark />
          <span className="text-lg font-semibold font-display">Source.io</span>
        </div>

        <div className="w-full max-w-sm">
          {/* Card Form */}
          <div className="bg-card border border-border p-7 sm:p-8 rounded-2xl">
            {signupSuccess ? (
              <div className="text-center py-4 space-y-6 animate-in fade-in zoom-in duration-300">
                <div className="h-16 w-16 mx-auto rounded-full bg-muted border border-border flex items-center justify-center text-foreground">
                  <Mail className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl">Check your inbox</h1>
                  <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
                    We have sent a verification link to <span className="font-semibold text-foreground">{email}</span>. 
                    Please click the link to activate your account.
                  </p>
                </div>
                <Button hierarchy="primary" 
                  onClick={() => {
                    setSignupSuccess(false);
                    setMode("signin");
                  }} 
                  className="w-full mt-4"
                >
                  Back to Sign In
                </Button>
              </div>
            ) : (
              <>
                {(legacySessionExpired || callbackFailed) && (
                  <p role="status" className="mb-4 rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground leading-relaxed">
                    {callbackFailed
                      ? "That sign-in link is invalid or has expired. Please sign in again."
                      : "We updated how sign-in works. Please sign in once more to continue."}
                  </p>
                )}
                <div className="mb-6">
                  <h1 className="text-2xl">
                    {mode === "signin" ? "Welcome back" : "Create your account"}
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    {mode === "signin" ? "Sign in to your library." : "Free to start. No card needed."}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {mode === "signup" && (
                    <div className="space-y-1.5">
                      <Label htmlFor="name" className="text-sm text-foreground font-medium">Display name</Label>
                      <Input 
                        id="name" 
                        value={displayName} 
                        onChange={(e) => setDisplayName(e.target.value)} 
                        placeholder="Your name" 
                       
                      />
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-sm text-foreground font-medium">Email address</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      autoComplete="email"
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      required 
                      placeholder="name@university.edu" 
                     
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-sm text-foreground font-medium">Password</Label>
                    <Input 
                      id="password" 
                      type="password" 
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      value={password} 
                      onChange={(e) => setPassword(e.target.value)} 
                      required 
                      minLength={6} 
                      placeholder="••••••••" 
                     
                    />
                  </div>

                  <Button hierarchy="primary" 
                    type="submit" 
                    size="xl" className="w-full" 
                    disabled={submitting}
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary-foreground" /> Connecting…
                      </span>
                    ) : (
                      <span>{mode === "signin" ? "Sign in" : "Create account"}</span>
                    )}
                  </Button>
                  {mode === "signup" && (
                    <p className="text-sm text-muted-foreground text-center leading-relaxed">
                      By creating an account you agree to the{" "}
                      <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">Terms</Link> and{" "}
                      <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">Privacy Policy</Link>.
                    </p>
                  )}
                </form>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-card px-2.5 text-xs text-muted-foreground">or continue with</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full py-2"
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
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
                  </svg>
                  Google
                </Button>

                <div className="mt-5 text-center text-sm text-muted-foreground">
                  {mode === "signin" ? (
                    <>
                      Don't have an account?{" "}
                      <button className="text-foreground font-semibold hover:underline transition-all rounded focus-ring ml-1" onClick={() => setMode("signup")}>Sign up free</button>
                    </>
                  ) : (
                    <>
                      Already have an account?{" "}
                      <button className="text-foreground font-semibold hover:underline transition-all rounded focus-ring ml-1" onClick={() => setMode("signin")}>Sign in</button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            <Link href="/demo" className="underline underline-offset-4 hover:text-foreground">Try a sample document first</Link>
          </p>
          <p className="text-center text-sm text-muted-foreground mt-3">
            <Link href="/" className="hover:text-foreground transition-colors inline-flex items-center gap-1.5 font-medium">
              <ArrowLeft className="h-3 w-3" /> Back to home
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
