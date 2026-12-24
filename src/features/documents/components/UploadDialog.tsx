"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/features/auth/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { 
  Loader2, 
  Upload, 
  FileText, 
  Youtube, 
  FileType, 
  AlertTriangle, 
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import { triggerIngest, embedChunks } from "@/lib/services/pipeline";
import { extractFileText } from "@/lib/services/extract";
import { track } from "@/lib/analytics/track";
import { errorMessage } from "@/lib/utils";
import { accountKeys, queryKeys } from "@/lib/queryKeys";
import { CHARS_PER_PAGE, PLANS, maxCharsFor, planForTier } from "@/lib/plans";
import { useStoredApiKeys } from "@/features/settings/hooks/useStoredApiKeys";

export type UploadTab = "file" | "youtube" | "text";
const AUDIO_EXTS = ["mp3", "wav", "m4a", "ogg", "flac", "webm"];
const VIDEO_EXTS = ["mp4", "mov", "mkv"];

async function computeSha256(text: string): Promise<string> {
  // Intentional: strip NUL bytes left over from PDF/DOCX text extraction so the hash is stable.
  // eslint-disable-next-line no-control-regex
  const buf = new TextEncoder().encode(text.replace(/\u0000/g, "").trim());
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Returns an error message when the extracted text is longer than the plan allows, otherwise null. */
function pageLimitError(text: string, maxChars: number): string | null {
  if (text.length <= maxChars) return null;
  const pages = Math.ceil(text.length / CHARS_PER_PAGE);
  const allowed = Math.floor(maxChars / CHARS_PER_PAGE);
  return `This document is about ${pages} pages; your plan allows up to ${allowed} pages per document.`;
}

export default function UploadDialog({
  open,
  onOpenChange,
  initialTab = "file",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** Tab shown when the dialog opens (onboarding opens it on the drop/paste step). */
  initialTab?: UploadTab;
}) {
  const { user } = useAuth();
  const storedKeys = useStoredApiKeys();
  const { toast } = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState<UploadTab>(initialTab);
  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  // Plan comes from profiles.tier (same cache key as the dashboard's useUserPlan).
  const { data: tier } = useQuery({
    queryKey: accountKeys.profileTier(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("tier")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data?.tier ?? null;
    },
    staleTime: 60_000,
  });
  const plan = planForTier(tier);
  const hasOwnGroqKey = storedKeys.hasKey("groq");
  // A user's own Groq key lifts the per-document page cap to the BYOK plan's (never lowers it).
  const maxChars = Math.max(maxCharsFor(plan.id), hasOwnGroqKey ? maxCharsFor(PLANS.byok.id) : 0);
  const maxFileBytes = plan.uploadMb * 1024 * 1024;
  const docLimit = plan.documents;

  // Every document the user owns counts toward the plan's document limit.
  const { data: activeDocCount = 0 } = useQuery({
    queryKey: accountKeys.documentCount(user?.id),
    enabled: !!user?.id && open,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("documents")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user!.id);
      if (error) return 0;
      return count ?? 0;
    },
  });

  const isSlotLimitReached = activeDocCount >= docLimit;
  const slotLimitMessage = `You have reached your plan's limit of ${docLimit} documents. Delete a document to add another one.`;

  // Text mode
  const [textTitle, setTextTitle] = useState("");
  const [textContent, setTextContent] = useState("");
  // YouTube mode
  const [ytUrl, setYtUrl] = useState("");
  // File mode
  const [file, setFile] = useState<File | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    disabled: isSlotLimitReached,
    onDrop: (files) => setFile(files[0] ?? null),
  });

  const reset = () => {
    setTextTitle(""); setTextContent(""); setYtUrl(""); setFile(null);
  };

  const handleDocumentCreated = (docId: string, sourceType: string, toastTitle: string, toastDescription: string) => {
    track("document_uploaded", { source_type: sourceType });
    toast({ title: toastTitle, description: toastDescription });
    queryClient.invalidateQueries({ queryKey: queryKeys.documents });
    if (user?.id) {
      queryClient.invalidateQueries({ queryKey: accountKeys.documentCount(user.id) });
    }
    reset();
    onOpenChange(false);
    router.push(`/app/doc/${docId}`);
  };

  const leaveTo = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  const createTextDoc = async () => {
    if (!user || !textContent.trim()) return;
    const tooLong = pageLimitError(textContent, maxChars);
    if (tooLong) {
      toast({ title: "Document too long", description: tooLong, variant: "destructive" });
      return;
    }
    if (isSlotLimitReached) {
      toast({
        title: "Your library is full",
        description: slotLimitMessage,
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      // 1. Client-side duplicate hash check
      const hash = await computeSha256(textContent);
      const { data: existingDoc } = await supabase
        .from("documents")
        .select("id, title")
        .eq("user_id", user.id)
        .eq("content_hash", hash)
        .maybeSingle();

      if (existingDoc) {
        toast({
          title: "You already have this one",
          description: `Opening "${existingDoc.title}" from your library.`,
        });
        reset(); 
        onOpenChange(false);
        router.push(`/app/doc/${existingDoc.id}`);
        return;
      }

      const { data, error } = await supabase
        .from("documents")
        .insert({
          user_id: user.id,
          title: textTitle.trim() || "Untitled note",
          source_type: "text",
          raw_text: textContent,
          content_hash: hash,
          status: "ready",
        })
        .select("id")
        .single();
      if (error) throw error;
      handleDocumentCreated(data!.id, "text", "Added to your library", "Your notes are ready to generate.");
    } catch (e: unknown) {
      toast({ title: "Something went wrong", description: errorMessage(e), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const createYoutubeDoc = async () => {
    if (!user || !ytUrl.trim()) return;
    if (isSlotLimitReached) {
      toast({
        title: "Your library is full",
        description: slotLimitMessage,
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from("documents")
        .insert({
          user_id: user.id,
          title: ytUrl,
          source_type: "youtube",
          source_url: ytUrl,
          status: "pending",
        })
        .select("id")
        .single();
      if (error) throw error;
      handleDocumentCreated(data!.id, "youtube", "Video added", "Getting the transcript…");
      triggerIngest(data!.id).catch((e) =>
        toast({ title: "Couldn’t get the transcript", description: errorMessage(e), variant: "destructive" }),
      );
    } catch (e: unknown) {
      toast({ title: "Something went wrong", description: errorMessage(e), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const createFileDoc = async () => {
    if (!user || !file) return;
    if (isSlotLimitReached) {
      toast({
        title: "Your library is full",
        description: slotLimitMessage,
        variant: "destructive",
      });
      return;
    }

    if (file.size > maxFileBytes) {
      toast({
        title: "File too large",
        description: `This file is ${(file.size / 1024 / 1024).toFixed(1)} MB; your plan allows uploads up to ${plan.uploadMb} MB.`,
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      const isPdf = ext === "pdf";
      const isDocx = ext === "docx" || ext === "doc";
      const isAudio = AUDIO_EXTS.includes(ext);
      const isVideo = VIDEO_EXTS.includes(ext);

      // PDF/DOCX: extract text in the browser, so the file itself is not uploaded
      if (isPdf || isDocx) {
        toast({ title: "Reading your file…", description: "This happens in your browser." });
        const { text, sourceType } = await extractFileText(file);
        if (!text || text.trim().length < 20) {
          throw new Error("Could not extract readable text from this file.");
        }
        const tooLong = pageLimitError(text, maxChars);
        if (tooLong) {
          toast({ title: "Document too long", description: tooLong, variant: "destructive" });
          return;
        }

        // Client-side duplicate check
        const hash = await computeSha256(text);
        const { data: existingDoc } = await supabase
          .from("documents")
          .select("id, title")
          .eq("user_id", user.id)
          .eq("content_hash", hash)
          .maybeSingle();

        if (existingDoc) {
          toast({
            title: "You already have this one",
            description: `Opening "${existingDoc.title}" from your library.`,
          });
          reset(); 
          onOpenChange(false);
          router.push(`/app/doc/${existingDoc.id}`);
          return;
        }

        const { data, error } = await supabase
          .from("documents")
          .insert({
            user_id: user.id,
            title: file.name,
            source_type: sourceType,
            raw_text: text,
            content_hash: hash,
            status: "ready",
          })
          .select("id")
          .single();
        if (error) throw error;
        handleDocumentCreated(data!.id, sourceType, "Document added", "Generating study notes…");
        // Background embed chunks for RAG chat without blocking notes
        embedChunks(data!.id).catch((e) =>
          console.warn("Background embed sync:", errorMessage(e)),
        );
        return;
      }

      // Audio/Video: upload to storage; ingest function transcribes via Groq Whisper
      if (!isAudio && !isVideo) {
        throw new Error("Unsupported file type. Use PDF, DOCX, audio or video.");
      }
      const sourceType = isAudio ? "audio" : "video";
      const path = `${user.id}/${crypto.randomUUID()}-${file.name}`;
      const { error: upErr } = await supabase.storage.from("uploads").upload(path, file);
      if (upErr) throw upErr;

      const { data, error } = await supabase
        .from("documents")
        .insert({
          user_id: user.id,
          title: file.name,
          source_type: sourceType,
          source_url: path,
          status: "pending",
        })
        .select("id")
        .single();
      if (error) throw error;
      handleDocumentCreated(data!.id, sourceType, "File uploaded", "Transcribing…");
      triggerIngest(data!.id).catch((e) =>
        toast({ title: "Couldn’t read that file", description: errorMessage(e), variant: "destructive" }),
      );
    } catch (e: unknown) {
      toast({ title: "Something went wrong", description: errorMessage(e), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset(); }}>
      <DialogContent className="sm:max-w-lg bg-card border-border text-foreground rounded-2xl p-6 sm:p-7 shadow-float">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-lg font-semibold font-display text-foreground">
            Add a source
          </DialogTitle>
        </DialogHeader>

        {isSlotLimitReached ? (
          <div className="space-y-5">
            <p className="text-base leading-relaxed">
              Your library is full: {activeDocCount} of {docLimit} documents.{" "}
              {plan.id === "free"
                ? `Delete one to make room, or upgrade to keep up to ${PLANS.scholar.documents}.`
                : "Delete one to make room for another."}
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              {plan.id === "free" && (
                <Button hierarchy="primary" size="xl" onClick={() => leaveTo("/app/settings?tab=billing")}>See Scholar Pass</Button>
              )}
              <Button size="xl" onClick={() => leaveTo("/app")}>Manage sources</Button>
            </div>
          </div>
        ) : (
        <>
        <p className="text-sm text-muted-foreground">{activeDocCount} of {docLimit} documents used</p>
        <Tabs value={tab} onValueChange={(v) => setTab(v as UploadTab)} className="w-full">
          <TabsList className="grid grid-cols-3 w-full bg-muted p-1 rounded-full border border-border">
            <TabsTrigger value="file" className="rounded-full text-sm font-semibold data-[state=active]:bg-card data-[state=active]:text-foreground text-muted-foreground hover:text-foreground">
              <Upload className="h-3.5 w-3.5 mr-1.5 shrink-0 text-foreground" /> <span>File</span>
            </TabsTrigger>
            <TabsTrigger value="youtube" className="rounded-full text-sm font-semibold data-[state=active]:bg-card data-[state=active]:text-foreground text-muted-foreground hover:text-foreground">
              <Youtube className="h-3.5 w-3.5 mr-1.5 shrink-0 text-destructive" /> <span>YouTube<span className="hidden sm:inline font-normal"> (beta)</span></span>
            </TabsTrigger>
            <TabsTrigger value="text" className="rounded-full text-sm font-semibold data-[state=active]:bg-card data-[state=active]:text-foreground text-muted-foreground hover:text-foreground">
              <FileText className="h-3.5 w-3.5 mr-1.5 shrink-0 text-muted-foreground" /> <span>Text</span>
            </TabsTrigger>
          </TabsList>

          {/* File Upload Content */}
          <TabsContent value="file" className="space-y-4 pt-4 focus-visible:outline-none">
            <div
              {...getRootProps()}
              className={`border border-dashed rounded-2xl p-7 text-center transition-colors relative overflow-hidden focus-ring ${
                isDragActive
                  ? "border-foreground bg-muted cursor-pointer"
                  : "border-border-strong hover:border-foreground bg-muted/30 cursor-pointer"
              }`}
            >
              <input {...getInputProps()} aria-label="Choose a file to upload" />
              
              {file ? (
                <div className="space-y-2 py-3">
                  <div className="h-10 w-10 rounded-lg bg-muted border border-border flex items-center justify-center text-foreground mx-auto mb-2">
                    <FileType className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold text-foreground truncate max-w-xs mx-auto">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB · Click to replace</p>
                </div>
              ) : (
                <div className="space-y-2 py-3">
                  <div className="size-12 rounded-2xl bg-muted/80 border border-border flex items-center justify-center text-foreground mx-auto mb-2">
                    <Upload className="size-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-foreground font-semibold">
                    {isDragActive
                      ? "Drop the file here"
                      : "Choose a file, or drop it here"}
                  </p>
                  <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                    PDF, Word, audio or video, up to {plan.uploadMb} MB, {Math.floor(maxChars / CHARS_PER_PAGE)} pages
                  </p>
                </div>
              )}
            </div>
            
            <Button hierarchy="primary" 
              onClick={createFileDoc} 
              disabled={!file || submitting} 
              className="w-full py-2.5 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary-foreground" /> Adding…
                </span>
              ) : (
                <span>Add file</span>
              )}
            </Button>
          </TabsContent>

          {/* YouTube Content */}
          <TabsContent value="youtube" className="space-y-4 pt-4 focus-visible:outline-none">
            <div className="space-y-2">
              <Label htmlFor="yt" className="text-sm text-foreground">YouTube link</Label>
              <Input 
                id="yt" 
                value={ytUrl} 
                onChange={(e) => setYtUrl(e.target.value)} 
                placeholder="https://youtube.com/watch?v=..." 
                
              />
              <p className="text-sm text-muted-foreground leading-normal">
                Works when the video has captions we can read.
              </p>
            </div>
            <Button hierarchy="primary" 
              onClick={createYoutubeDoc} 
              disabled={!ytUrl.trim() || submitting} 
              className="w-full py-2.5 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary-foreground" /> Adding…
                </span>
              ) : (
                <span>Add video</span>
              )}
            </Button>
          </TabsContent>

          {/* Pasted Text Content */}
          <TabsContent value="text" className="space-y-4 pt-4 focus-visible:outline-none">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="title" className="text-sm text-foreground">Title</Label>
                <Input 
                  id="title" 
                  value={textTitle} 
                  onChange={(e) => setTextTitle(e.target.value)} 
                  placeholder="History lecture 5" 
                  
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="content" className="text-sm text-foreground">Text</Label>
                <Textarea 
                  id="content" 
                  value={textContent} 
                  onChange={(e) => setTextContent(e.target.value)} 
                  rows={6} 
                  placeholder="Paste a reading, article or transcript" 
                  className="resize-none"
                />
              </div>
            </div>
            <Button hierarchy="primary" 
              onClick={createTextDoc} 
              disabled={!textContent.trim() || submitting} 
              className="w-full py-2.5 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary-foreground" /> Adding…
                </span>
              ) : (
                <span>Add text</span>
              )}
            </Button>
          </TabsContent>
        </Tabs>
        </>
        )}
      </DialogContent>
    </Dialog>
  );
}
