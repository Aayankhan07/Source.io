"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsSection } from "./SettingsSection";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/features/auth/context/AuthContext";
import { createSupabaseExportSource, exportLibrary } from "@/lib/export/exportLibrary";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function DataStorageSettings() {
  const { resetSettings } = useSettings();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isGuest = !user;

  const handleExportLibrary = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const result = await exportLibrary(createSupabaseExportSource(supabase));
      const n = result.counts.documents;
      toast({
        title: "Library exported",
        description: `${n} document${n === 1 ? "" : "s"} with notes, cards, quizzes, podcasts, and chat history downloaded.`,
      });
    } catch (err) {
      toast({
        title: "Export failed",
        description: err instanceof Error ? err.message : "Could not export your library.",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const { error } = await supabase.functions.invoke("delete_account");
      if (error) throw error;
      toast({ title: "Account deleted", description: "Your account and all study data have been removed." });
      try {
        await signOut();
      } catch {
        // the session is already invalid once the account is gone
      }
      router.push("/");
    } catch (err) {
      toast({
        title: "Could not delete account",
        description: err instanceof Error ? err.message : "Please try again or contact support.",
        variant: "destructive",
      });
      setDeleting(false);
    }
  };

  const handleClearCache = () => {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith("source_draft_") || k.startsWith("katex_cache_"))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));

      toast({
        title: "Cache Cleared",
        description: "Temporary draft buffers and formula render caches removed.",
      });
    } catch {
      toast({
        title: "Couldn't clear",
        description: "Could not access browser storage.",
        variant: "destructive",
      });
    }
  };

  const handleResetSettings = () => {
    resetSettings();
    toast({
      title: "Preferences reset",
      description: "Everything is back to its default.",
    });
  };

  return (
    <div className="space-y-5">
      <SettingsSection
        title="Export your library"
        description="One JSON file with your sources and their text, notes, flashcards, quizzes, podcast scripts, audio links and chats."
      >
        <Button onClick={handleExportLibrary} disabled={isGuest} isLoading={exporting}>
          {!exporting && <Download aria-hidden="true" />}
          {exporting ? "Preparing…" : "Download export"}
        </Button>
        {isGuest && <p className="text-sm text-muted-foreground mt-2">Sign in to export your library.</p>}
      </SettingsSection>

      <SettingsSection title="This browser" description="Neither of these touches your documents.">
        <div className="divide-y divide-border border-y border-border">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <div>
              <p className="text-sm font-medium">Clear temporary data</p>
              <p className="text-sm text-muted-foreground">Removes cached drafts and formulas.</p>
            </div>
            <Button onClick={handleClearCache}>Clear</Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <div>
              <p className="text-sm font-medium">Reset preferences</p>
              <p className="text-sm text-muted-foreground">Puts theme, voices, reading and model choices back to defaults.</p>
            </div>
            <Button onClick={handleResetSettings}>Reset</Button>
          </div>
        </div>
      </SettingsSection>

      {!isGuest && (
        <SettingsSection
          title="Delete account"
          description="Permanently removes your account and everything in it: documents, notes, flashcards, quizzes, podcasts and chats. Export first if you want a copy."
        >
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button hierarchy="secondary" destructive isLoading={deleting}>
                {deleting ? "Deleting…" : "Delete account"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your account?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes your account and every document, note, flashcard, quiz, podcast, and chat
                message in it. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete permanently
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
          </AlertDialog>
        </SettingsSection>
      )}
    </div>
  );
}
