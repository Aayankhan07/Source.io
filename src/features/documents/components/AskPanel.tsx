"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { ArrowUp, Loader2, Copy, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { streamChat, type Citation } from "@/lib/services/pipeline";
import { track } from "@/lib/analytics/track";
import { useToast } from "@/hooks/use-toast";
import MarkdownView from "@/components/common/MarkdownView";
import { AiFeedbackButtons } from "@/components/common/AiFeedbackButtons";
import { useChatHistory } from "@/features/learning/useChatHistory";

interface AskPanelProps {
  documentId: string;
  noteMarkdown?: string | null;
  headings?: { id: string; text: string; level: number }[];
  onScrollToHeading?: (id: string) => void;
  onClose?: () => void;
  className?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  pending?: boolean;
}

const SUGGESTED_QUESTIONS = [
  "Explain this simply",
  "Why does this matter?",
  "Quiz me on this",
  "Key formulas",
  "Real-world example",
];

export function AskPanel({ documentId, onClose, className }: AskPanelProps) {
  const { toast } = useToast();
  /** Turns sent during this visit; earlier turns come from the persisted history below. */
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const {
    enabled: historyEnabled,
    messages: history,
    isLoading: historyLoading,
    clearChat,
    clearing,
    markStale,
  } = useChatHistory(documentId);
  const allMessages = useMemo<ChatMessage[]>(
    () => [
      ...(history ?? []).map((m) => ({ id: m.id, role: m.role, content: m.content, citations: m.citations })),
      ...messages,
    ],
    [history, messages],
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  /** Which source passage is expanded, per assistant message id. */
  const [openPassage, setOpenPassage] = useState<{ messageId: string; n: number } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pendingDeltaRef = useRef("");
  const flushHandleRef = useRef<number | null>(null);

  // Follow the conversation by scrolling the message list only. scrollIntoView would also
  // scroll every ancestor, dragging the notes page down to the chat.
  useEffect(() => {
    if (allMessages.length === 0) return;
    const viewport = messagesEndRef.current?.closest<HTMLElement>("[data-radix-scroll-area-viewport]");
    viewport?.scrollTo?.({ top: viewport.scrollHeight, behavior: "smooth" });
  }, [allMessages]);

  // A new document starts a new thread.
  useEffect(() => {
    setMessages([]);
    setOpenPassage(null);
  }, [documentId]);

  const handleClearChat = async () => {
    if (sending || clearing) return;
    if (typeof window !== "undefined" && !window.confirm("Clear this chat history? This cannot be undone.")) return;
    try {
      if (historyEnabled) await clearChat();
      setMessages([]);
      setOpenPassage(null);
    } catch (e: unknown) {
      toast({
        title: "Couldn't clear chat",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    }
  };

  const send = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || sending) return;
    setInput("");
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: text };
    const assistantId = crypto.randomUUID();
    const assistantMsg: ChatMessage = { id: assistantId, role: "assistant", content: "", pending: true };
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setSending(true);
    track("chat_question_asked");

    try {
      await streamChat({
        documentId,
        message: text,
        onCitations: (cites) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, citations: cites } : m)),
          );
        },
        onDelta: (chunk) => {
          pendingDeltaRef.current += chunk;
          if (flushHandleRef.current !== null) return;
          flushHandleRef.current = requestAnimationFrame(() => {
            flushHandleRef.current = null;
            const buffered = pendingDeltaRef.current;
            if (!buffered) return;
            pendingDeltaRef.current = "";
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: m.content + buffered, pending: false } : m,
              ),
            );
          });
        },
      });

      if (flushHandleRef.current !== null) {
        cancelAnimationFrame(flushHandleRef.current);
        flushHandleRef.current = null;
      }
      if (pendingDeltaRef.current) {
        const tail = pendingDeltaRef.current;
        pendingDeltaRef.current = "";
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + tail, pending: false } : m)),
        );
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: `_Error: ${msg}_`, pending: false } : m,
        ),
      );
      toast({ title: "Ask failed", description: msg, variant: "destructive" });
    } finally {
      setSending(false);
      // The server persisted this turn; refetch history on the next visit only
      // (refetching now would duplicate the turns held in local state).
      markStale();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "Message copied to clipboard" });
  };

  return (
    <div className={cn("flex flex-col h-full w-full rounded-2xl bg-card shadow-soft border border-border overflow-hidden", className)}>
      {/* Header */}
      <div className="flex items-center justify-between pl-4 pr-2 h-12 border-b border-border shrink-0">
        <h2 className="font-sans text-sm font-semibold tracking-normal">Ask this document</h2>
        <div className="flex items-center gap-1">
          {allMessages.length > 0 && (
            <button
              type="button"
              className="size-9 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
              onClick={() => void handleClearChat()}
              disabled={sending || clearing}
              title="Clear chat"
              aria-label="Clear chat"
            >
              {clearing ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
            </button>
          )}
          {onClose && (
            <button
              className="size-9 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex items-center justify-center transition-colors cursor-pointer"
              onClick={onClose}
              title="Close chat"
              aria-label="Close chat"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Chat History */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-3 space-y-4" style={{ minHeight: "100%" }}>
          {historyLoading && allMessages.length === 0 && (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground" role="status">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              <span>Loading previous messages…</span>
            </div>
          )}
          {!historyLoading && allMessages.length === 0 && (
            <div className="space-y-4 py-4 px-1">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Ask anything about this source. Tap a <span className="mark">highlighted number</span> in an answer to read the passage behind it.
              </p>
              <ul className="flex flex-wrap gap-2" aria-label="Suggested questions">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      onClick={() => void send(q)}
                      className="h-9 px-3 text-sm rounded-md border border-border hover:bg-muted transition-colors"
                    >
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {allMessages.map((msg) => (
            <div
              key={msg.id}
              className={cn("group flex gap-2.5 max-w-full", msg.role === "user" && "flex-row-reverse")}
            >
              <div
                className={cn(
                  "flex-1 min-w-0 space-y-1.5",
                  msg.role === "user" ? "text-right" : "text-left"
                )}
              >
                <div
                  className={cn(
                    "inline-block max-w-full px-3 py-2 rounded-lg text-sm leading-relaxed break-words",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground px-0"
                  )}
                >
                  <MarkdownView
                    fontSize="compact"
                    fontFamily="sans"
                    className="text-inherit [&>:first-child]:mt-0 [&>:last-child]:mb-0"
                    onCitationClick={
                      msg.role === "assistant" && msg.citations?.length
                        ? (n) => setOpenPassage((cur) => (cur?.messageId === msg.id && cur.n === n ? null : { messageId: msg.id, n }))
                        : undefined
                    }
                  >
                    {msg.content}
                  </MarkdownView>
                  {msg.pending && <Loader2 className="inline h-3 w-3 animate-spin text-muted-foreground ml-1" />}
                </div>

                {msg.citations && msg.citations.length > 0 && (
                  <div className="space-y-1.5 mt-1.5">
                    <ul className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground" aria-label="Source passages">
                      <li aria-hidden="true">Sources</li>
                      {msg.citations.map((c) => {
                        const isOpen = openPassage?.messageId === msg.id && openPassage.n === c.n;
                        return (
                          <li key={c.n}>
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-label={`Source passage ${c.n}`}
                              onClick={() => setOpenPassage(isOpen ? null : { messageId: msg.id, n: c.n })}
                              className={cn("citation-chip min-h-6 min-w-6", isOpen && "ring-1 ring-foreground")}
                            >
                              {c.n}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    {(() => {
                      if (openPassage?.messageId !== msg.id) return null;
                      const passage = msg.citations.find((c) => c.n === openPassage.n);
                      if (!passage) return null;
                      return (
                        <blockquote className="text-left text-sm leading-relaxed rounded-lg border border-border bg-card p-3 whitespace-pre-wrap break-words">
                          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                            <span>From your source, passage {passage.n}</span>
                            <button
                              type="button"
                              className="size-8 -my-1.5 -mr-1.5 inline-flex items-center justify-center rounded-md hover:bg-muted hover:text-foreground"
                              onClick={() => setOpenPassage(null)}
                              aria-label="Close source passage"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span key={passage.n} className="mark mark-draw text-[15px]">{passage.text}</span>
                        </blockquote>
                      );
                    })()}
                  </div>
                )}

                <div className="flex items-center justify-between gap-1.5 text-sm text-muted-foreground pt-1">
                  <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 p-0"
                      onClick={() => copyToClipboard(msg.content)}
                      aria-label="Copy message"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  {msg.role === "assistant" && !msg.pending && (
                    <AiFeedbackButtons
                      documentId={documentId}
                      feature="chat"
                      className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity"
                    />
                  )}
                </div>
              </div>

            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-3.5 border-t border-border shrink-0 space-y-2">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question…"
            aria-label="Ask a question about this document"
            className="flex-1 min-h-[44px] max-h-32 resize-none text-sm rounded-lg bg-muted/40 border-border text-foreground placeholder:text-muted-foreground pr-2 py-2.5 focus-visible:ring-1 focus-visible:ring-ring"
            rows={1}
            disabled={sending}
          />
          <button
            onClick={() => void send()}
            disabled={!input.trim() || sending}
            className="size-11 rounded-md bg-primary text-primary-foreground flex items-center justify-center shrink-0 disabled:opacity-40"
            aria-label="Send"
          >
            {sending ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
