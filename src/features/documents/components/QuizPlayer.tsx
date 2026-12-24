"use client";

import { useState, useEffect, useMemo } from "react";
import {
  ListChecks,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Award,
  BookOpen,
  ChevronRight,
  Check,
  X,
  BarChart3,
  PenTool,
  Send,
  Printer,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import MarkdownView from "@/components/common/MarkdownView";
import type { QuizRow, QuizQuestionRow } from "@/features/documents/types";
import { useSettings } from "@/features/settings/context/SettingsContext";
import { useToast } from "@/hooks/use-toast";
import { useQuizAttempts, type QuizBest } from "@/features/learning/useQuizAttempts";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface QuizPlayerProps {
  documentId: string;
  quiz: QuizRow | null;
  onRegenerate: () => void;
  loading?: boolean;
}

export function checkQuizAnswerMatch(
  userAns: string | undefined,
  correct: string,
  choices?: string[] | null,
  isShort?: boolean,
): boolean {
  if (!userAns || userAns === "[Skipped]") return false;
  const cleanUser = userAns.trim().toLowerCase();
  const cleanCorrect = correct.trim().toLowerCase();
  if (cleanUser === cleanCorrect) return true;

  if (isShort) {
    // 1. Alphanumeric canonical comparison (e.g. CVE-2017-0144 vs cve 2017 0144)
    const normUser = cleanUser.replace(/[^a-z0-9]/g, "");
    const normCorrect = cleanCorrect.replace(/[^a-z0-9]/g, "");
    if (normUser && normCorrect && normUser === normCorrect) return true;

    // 2. Remove leading articles ("the", "a", "an")
    const stripLeading = (s: string) => s.replace(/^(the|a|an)\s+/i, "").trim();
    if (stripLeading(cleanUser) === stripLeading(cleanCorrect)) return true;

    // 3. Check choices array if used for alternative acceptable synonyms
    if (Array.isArray(choices)) {
      for (const alt of choices) {
        if (typeof alt === "string") {
          const cleanAlt = alt.trim().toLowerCase();
          if (cleanUser === cleanAlt) return true;
          const normAlt = cleanAlt.replace(/[^a-z0-9]/g, "");
          if (normUser && normAlt && normUser === normAlt) return true;
          if (stripLeading(cleanUser) === stripLeading(cleanAlt)) return true;
        }
      }
    }
  }

  return false;
}

/** On small screens the explanation opens below the fold, so bring it into view. */
function showFeedback(el: HTMLElement | null) {
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el?.scrollIntoView?.({ block: "nearest", behavior: still ? "auto" : "smooth" });
}

export function QuizPlayer({
  documentId: _documentId,
  quiz,
  onRegenerate,
  loading = false,
}: QuizPlayerProps) {
  const { userRole } = useSettings();
  const { toast } = useToast();
  const [questions, setQuestions] = useState<QuizQuestionRow[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [activeReviewId, setActiveReviewId] = useState<string | null>(null);
  const [shortAnswerInput, setShortAnswerInput] = useState("");
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportMode, setExportMode] = useState<"exam" | "rubric">("exam");
  const { best, recordAttempt } = useQuizAttempts(quiz?.id);
  /** Best score as it was before the attempt just finished (shown on the summary). */
  const [previousBest, setPreviousBest] = useState<QuizBest | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyExamMarkdown = () => {
    let md = `# ${quiz?.title || "Quiz"}\n\n`;
    md += `**Name:** _______________________   **Date:** ____________   **Score:** _____ / ${questions.length}\n\n---\n\n`;

    if (exportMode === "exam") {
      questions.forEach((q, idx) => {
        md += `### ${idx + 1}. ${q.question}\n\n`;
        if (q.type === "mcq" && q.choices) {
          q.choices.forEach((c, cIdx) => {
            const letter = String.fromCharCode(65 + cIdx);
            md += `- [ ] (${letter}) ${c}\n`;
          });
          md += `\n`;
        } else {
          md += `_Answer: _____________________________________________________________________\n\n`;
        }
      });
    } else {
      md += `## Answer key\n\n`;
      questions.forEach((q, idx) => {
        md += `### Question ${idx + 1}: ${q.question}\n`;
        md += `**Correct Answer:** ${q.correct}\n\n`;
        if (q.explanation) {
          md += `**Why:**\n${q.explanation}\n\n`;
        }
        md += `---\n\n`;
      });
    }

    navigator.clipboard.writeText(md);
    toast({
      title: exportMode === "exam" ? "Test copied" : "Answer key copied",
      description: "Paste it into Google Classroom, Canvas or a document.",
    });
  };

  const renderExportDialog = () => (
    <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-0 rounded-2xl border border-border bg-card">
        <DialogHeader className="p-5 pb-3 border-b border-border bg-muted/20">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-base font-semibold font-display text-foreground flex items-center gap-2">
                <Printer className="size-4 text-primary" />
                <span>Print or copy this quiz</span>
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground mt-0.5">
                Make a test sheet for students, or an answer key for yourself.
              </DialogDescription>
            </div>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-muted/60 border border-border text-sm font-semibold mt-3 w-fit">
            <button
              type="button"
              onClick={() => setExportMode("exam")}
              className={cn(
                "px-3 py-1 rounded-lg transition-all cursor-pointer",
                exportMode === "exam" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Test sheet
            </button>
            <button
              type="button"
              onClick={() => setExportMode("rubric")}
              className={cn(
                "px-3 py-1 rounded-lg transition-all cursor-pointer",
                exportMode === "rubric" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Answer key
            </button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm bg-background font-sans print:p-0">
          <div className="border border-border rounded-2xl p-5 bg-card shadow-soft space-y-4">
            <div className="border-b border-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-base text-foreground font-display">
                  {quiz?.title || "Quiz"}
                </h3>
              </div>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <div>Name: ______________________</div>
                <div>Date: ______________________</div>
              </div>
            </div>

            {exportMode === "exam" ? (
              <div className="space-y-5 pt-2">
                {questions.map((q, idx) => (
                  <div key={q.id || idx} className="space-y-2 text-sm">
                    <p className="font-semibold text-foreground">
                      {idx + 1}. {q.question}
                    </p>
                    {q.type === "mcq" && q.choices ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-3">
                        {q.choices.map((c, cIdx) => (
                          <div key={cIdx} className="flex items-center gap-2 text-muted-foreground">
                            <span className="size-4 rounded-full border border-border inline-flex items-center justify-center text-xs">
                              {String.fromCharCode(65 + cIdx)}
                            </span>
                            <span>{c}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="pt-2 pl-3">
                        <div className="h-8 border-b border-dashed border-border" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-5 pt-2">
                {questions.map((q, idx) => (
                  <div key={q.id || idx} className="p-3 rounded-lg bg-muted/20 border border-border space-y-1.5 text-sm">
                    <div className="flex items-center justify-between font-semibold text-foreground">
                      <span>Question {idx + 1}</span>
                      <span className="text-success font-semibold">
                        {q.correct}
                      </span>
                    </div>
                    <p className="text-muted-foreground">{q.question}</p>
                    {q.explanation && (
                      <div className="pt-1 text-xs text-muted-foreground bg-muted/40 p-2 rounded-lg">
                        <strong>Why:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-border bg-muted/20 flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyExamMarkdown}
            className="h-8 px-3"
          >
            <Copy className="size-3.5" />
            <span>Copy as text</span>
          </Button>
          <Button hierarchy="primary"
            size="sm"
            onClick={handlePrint}
            className="h-8 px-4"
          >
            <Printer className="size-3.5" />
            <span>Print {exportMode === "exam" ? "test sheet" : "answer key"}</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  // Sync state whenever quiz changes
  useEffect(() => {
    if (quiz && quiz.questions && quiz.questions.length > 0) {
      setQuestions(quiz.questions);
      setCurrentIndex(0);
      setSelectedAnswers({});
      setIsCompleted(false);
      setActiveReviewId(null);
      setShortAnswerInput("");
    } else {
      setQuestions([]);
    }
  }, [quiz]);

  const currentQ = questions[currentIndex];
  const totalQuestions = questions.length;
  const currentAnswer = currentQ ? selectedAnswers[currentQ.id] : undefined;
  const isCurrentAnswered = currentAnswer !== undefined;

  // Compute normalized choices for any question type
  const activeChoices = useMemo(() => {
    if (!currentQ) return [];
    if (currentQ.type === "short_answer") return [];
    if (currentQ.choices && currentQ.choices.length > 0) {
      return currentQ.choices;
    }
    if (currentQ.type === "true_false") {
      return ["True", "False"];
    }
    return [];
  }, [currentQ]);

  // Robust determination: explicit short_answer OR fallback if question has no selectable options
  const isShortAnswer = Boolean(
    currentQ && (currentQ.type === "short_answer" || (currentQ.type !== "true_false" && activeChoices.length === 0))
  );

  // Sync text input with current question / previous answers
  useEffect(() => {
    if (currentAnswer !== undefined) {
      setShortAnswerInput(currentAnswer === "[Skipped]" ? "" : currentAnswer);
    } else {
      setShortAnswerInput("");
    }
  }, [currentIndex, currentAnswer]);

  // Overall score calculations
  const { score, correctCount, wrongCount } = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    questions.forEach((q) => {
      const ans = selectedAnswers[q.id];
      if (ans !== undefined) {
        const isShort = q.type === "short_answer" || (!q.choices?.length && q.type !== "true_false");
        if (checkQuizAnswerMatch(ans, q.correct, q.choices, isShort)) {
          correct++;
        } else {
          wrong++;
        }
      }
    });
    const percentage = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;
    return { score: percentage, correctCount: correct, wrongCount: wrong };
  }, [questions, selectedAnswers, totalQuestions]);

  const handleSelectChoice = (choice: string) => {
    if (!currentQ || isCurrentAnswered) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: choice,
    }));
  };

  const finishQuiz = () => {
    setPreviousBest(best);
    recordAttempt({
      score: correctCount,
      total: totalQuestions,
      answers: questions.map((q) => {
        const answer = selectedAnswers[q.id] ?? "";
        const isShort = q.type === "short_answer" || (!q.choices?.length && q.type !== "true_false");
        return {
          question_id: q.id,
          answer,
          correct: checkQuizAnswerMatch(answer, q.correct, q.choices, isShort),
        };
      }),
    });
    setIsCompleted(true);
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      finishQuiz();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setIsCompleted(false);
    setActiveReviewId(null);
  };

  // Empty state when no quiz exists
  if (!quiz || questions.length === 0) {
    return (
      <div className="bg-card shadow-soft p-10 rounded-2xl border border-border text-center space-y-5 max-w-xl mx-auto my-6">
        <div className="size-16 rounded-2xl bg-muted/60 border border-border flex items-center justify-center text-foreground mx-auto">
          <ListChecks className="size-8 text-foreground" />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-semibold text-foreground font-display text-lg tracking-tight">
            No quiz yet
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            Test yourself with questions from this source. Every answer is explained.
          </p>
        </div>
        <Button hierarchy="primary"
          onClick={onRegenerate}
          disabled={loading}
          className="h-9 px-6"
        >
          {loading ? (
            <RotateCcw className="size-3.5 mr-2 animate-spin" />
          ) : (
            <Sparkles className="size-3.5 mr-2" />
          )}
          <span>{loading ? "Writing questions…" : "Generate quiz"}</span>
        </Button>
      </div>
    );
  }

  // Final Summary & Score Celebration Screen
  if (isCompleted) {
    const isPassing = score >= 70;

    return (
      <>
        <div className="max-w-2xl mx-auto my-4 space-y-6">
        {/* Score Hero Card */}
        <div className="bg-card shadow-soft rounded-2xl border border-border p-8 text-center space-y-5 relative overflow-hidden">

          <div
            className={cn(
              "size-20 rounded-full mx-auto flex items-center justify-center border",
              isPassing
                ? "bg-success/10 text-success border-success/30"
                : "bg-warning/10 text-warning border-warning/30",
            )}
          >
            {isPassing ? (
              <Award className="size-10" />
            ) : (
              <BarChart3 className="size-10" />
            )}
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-muted border border-border text-muted-foreground">
              Quiz finished
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold font-display text-foreground tracking-tight">
              {isPassing ? "Well done" : "Worth another go"}
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              You scored <span className="font-semibold text-foreground">{score}%</span> on{" "}
              <span className="italic font-medium">{quiz.title}</span>. See what you missed below.
            </p>
            {previousBest && (
              <p className="text-xs text-muted-foreground">
                {score > previousBest.percent
                  ? `New best. Previous best: ${previousBest.percent}%`
                  : `Previous best: ${previousBest.percent}% (${previousBest.score}/${previousBest.total})`}
              </p>
            )}
          </div>

          {/* Metric Stats Pills */}
          <div className="grid grid-cols-3 gap-3 pt-2 max-w-md mx-auto">
            <div className="bg-muted/40 rounded-2xl p-3 border border-border text-center">
              <span className="text-xs text-muted-foreground block mb-0.5">
                Score
              </span>
              <span className="text-xl font-semibold text-foreground">{score}%</span>
            </div>
            <div className="bg-success/10 rounded-2xl p-3 border border-success/30 text-center">
              <span className="text-xs text-success block mb-0.5">
                Correct
              </span>
              <span className="text-xl font-semibold text-success">
                {correctCount}
              </span>
            </div>
            <div className="bg-destructive/10 rounded-2xl p-3 border border-destructive/30 text-center">
              <span className="text-xs text-destructive block mb-0.5">
                Incorrect
              </span>
              <span className="text-xl font-semibold text-destructive">
                {wrongCount}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <Button hierarchy="primary"
              onClick={handleRestart}
              className="h-9 px-5"
            >
              <RotateCcw className="size-3.5 mr-2" />
              <span>Retake quiz</span>
            </Button>
            <Button
              onClick={onRegenerate}
              disabled={loading}
              variant="outline"
              className="h-9 px-5"
            >
              <Sparkles className="size-3.5 mr-2 text-muted-foreground" />
              <span>New questions</span>
            </Button>
            {userRole === "teacher" && (
              <Button
                onClick={() => setIsExportOpen(true)}
                variant="outline"
                className="h-9 px-5"
              >
                <Printer className="size-3.5 mr-2 text-primary" />
                <span>Print or copy</span>
              </Button>
            )}
          </div>
        </div>

        {/* Detailed Question Review List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-semibold text-muted-foreground">
              All questions
            </h3>
            <span className="text-xs text-muted-foreground">
              {correctCount} / {totalQuestions} answered correctly
            </span>
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => {
              const userAns = selectedAnswers[q.id];
              const isShort = q.type === "short_answer" || (!q.choices?.length && q.type !== "true_false");
              const isCorrect = checkQuizAnswerMatch(userAns, q.correct, q.choices, isShort);
              const isExpanded = activeReviewId === q.id;

              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-2xl border transition-all bg-card shadow-soft overflow-hidden",
                    isCorrect
                      ? "border-success/30 hover:border-success/30"
                      : "border-destructive/30 hover:border-destructive/30",
                  )}
                >
                  <button
                    onClick={() => setActiveReviewId(isExpanded ? null : q.id)}
                    aria-expanded={isExpanded}
                    className="w-full text-left p-4 flex items-start justify-between gap-3 cursor-pointer select-none"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={cn(
                          "size-6 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold mt-0.5",
                          isCorrect
                            ? "bg-success/10 text-success"
                            : "bg-destructive/10 text-destructive",
                        )}
                      >
                        {isCorrect ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground font-semibold">
                            Q{idx + 1}
                          </span>
                          <span
                            className={cn(
                              "text-xs px-2 py-0.5 rounded-full font-semibold",
                              isCorrect
                                ? "bg-success/10 text-success"
                                : "bg-destructive/10 text-destructive",
                            )}
                          >
                            {isCorrect ? "Correct" : "Incorrect"}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-foreground line-clamp-2 leading-relaxed">
                          {q.question}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      className={cn(
                        "size-4 text-muted-foreground shrink-0 transition-transform duration-200 mt-1",
                        isExpanded && "rotate-90",
                      )}
                    />
                  </button>

                  {/* Expanded Explanation Drawer */}
                  {isExpanded && (
                    <div className="p-4 pt-1 border-t border-border bg-muted/20 space-y-3 text-sm">
                      <div className="grid gap-2 sm:grid-cols-2 pt-2">
                        <div className="p-2.5 rounded-lg bg-card border border-border">
                          <span className="text-xs text-muted-foreground block mb-1">
                            Your answer
                          </span>
                          <span
                            className={cn(
                              "font-semibold",
                              isCorrect ? "text-success" : "text-destructive",
                            )}
                          >
                            {userAns === "[Skipped]" ? (
                              <span className="italic text-muted-foreground">Skipped</span>
                            ) : (
                              userAns || "No answer recorded"
                            )}
                          </span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-card border border-border">
                          <span className="text-xs text-muted-foreground block mb-1">
                            Correct answer
                          </span>
                          <span className="font-semibold text-success">
                            {q.correct}
                          </span>
                        </div>
                      </div>

                      {q.explanation && (
                        <div className="p-3 rounded-lg bg-muted border border-border text-foreground">
                          <span className="font-semibold block mb-1 text-sm text-foreground flex items-center gap-1.5">
                            <BookOpen className="size-3.5" />
                            Why
                          </span>
                          <MarkdownView fontSize="compact" fontFamily="sans">
                            {q.explanation}
                          </MarkdownView>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {renderExportDialog()}
    </>
  );
  }

  // Active Stepped Question Runner
  const isCorrect =
    isCurrentAnswered &&
    checkQuizAnswerMatch(currentAnswer, currentQ.correct, currentQ.choices, isShortAnswer);

  return (
    <>
      <div className="max-w-2xl mx-auto my-4 space-y-5">
        {/* Top Header: Progress & Question Count */}
        <div className="bg-card rounded-2xl border border-border p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-muted text-foreground border border-border">
                Question {currentIndex + 1} of {totalQuestions}
              </span>
              <span className="text-muted-foreground hidden sm:inline text-sm font-medium">
                {quiz.title}
              </span>
              {best && (
                <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-md bg-muted/60 border border-border">
                  Best: {best.percent}%
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {userRole === "teacher" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsExportOpen(true)}
                  className="h-7 px-2.5"
                >
                  <Printer className="size-3 text-primary" />
                  <span>Print</span>
                </Button>
              )}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-foreground font-semibold flex items-center gap-1">
                  <CheckCircle2 className="size-3" />
                  {correctCount}
                </span>
                <span className="text-muted-foreground/40">/</span>
                <span className="text-muted-foreground font-semibold flex items-center gap-1">
                  <XCircle className="size-3" />
                  {wrongCount}
                </span>
              </div>
            </div>
          </div>

        {/* Stepped Progress Bar */}
        <div className="w-full bg-accent h-1.5 rounded-full overflow-hidden flex">
          {questions.map((q, idx) => {
            const ans = selectedAnswers[q.id];
            const answered = ans !== undefined;
            const isShort = q.type === "short_answer" || (!q.choices?.length && q.type !== "true_false");
            const correct = answered && checkQuizAnswerMatch(ans, q.correct, q.choices, isShort);
            const isCurrent = idx === currentIndex;

            return (
              <div
                key={q.id}
                className={cn(
                  "h-full flex-1 border-r border-background/40 transition-all duration-300",
                  !answered && isCurrent && "bg-primary",
                  !answered && !isCurrent && "bg-transparent",
                  answered && correct && "bg-success",
                  answered && !correct && "bg-destructive",
                )}
              />
            );
          })}
        </div>
      </div>

      {/* Main Question Card */}
      <div className="bg-card shadow-soft rounded-2xl border border-border p-6 sm:p-8 space-y-6">
        {/* Question Text */}
        <div className="space-y-3">
          <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
            {currentQ.type === "true_false" ? (
              <>
                <HelpCircle className="size-3.5 text-foreground" />
                True or false
              </>
            ) : isShortAnswer ? (
              <>
                <PenTool className="size-3.5 text-foreground" />
                Short answer
              </>
            ) : (
              <>
                <HelpCircle className="size-3.5 text-foreground" />
                Multiple choice
              </>
            )}
          </span>
          <div className="text-xl sm:text-2xl font-semibold font-display text-foreground leading-snug">
            <MarkdownView fontSize="inherit">{currentQ.question}</MarkdownView>
          </div>
        </div>

        {/* Short Answer Input or Choice Buttons List */}
        {isShortAnswer ? (
          <div className="space-y-3 pt-2">
            {!isCurrentAnswered ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (shortAnswerInput.trim()) {
                    handleSelectChoice(shortAnswerInput.trim());
                  }
                }}
                className="space-y-3"
              >
                <div className="relative">
                  <input
                    type="text"
                    value={shortAnswerInput}
                    onChange={(e) => setShortAnswerInput(e.target.value)}
                    placeholder="Type your answer"
                    aria-label="Your answer"
                    autoFocus
                    className="w-full px-4 py-3.5 pr-28 rounded-2xl border border-border bg-background text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring  transition-all"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                    <Button hierarchy="primary"
                      type="submit"
                      disabled={!shortAnswerInput.trim()}
                      size="sm"
                      className="h-8 px-3.5 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>Submit</span>
                      <Send className="size-3 ml-1.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-muted-foreground px-1">
                  <span className="text-xs hidden sm:inline">Press Enter to submit</span>
                  <button
                    type="button"
                    onClick={() => handleSelectChoice("[Skipped]")}
                    className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 cursor-pointer transition-colors"
                  >
                    Show me the answer
                  </button>
                </div>
              </form>
            ) : (
              <div
                className={cn(
                  "p-4 rounded-2xl border transition-all space-y-1.5",
                  isCorrect
                    ? "border-success/30 bg-success/10 text-success"
                    : "border-destructive/30 bg-destructive/10 text-destructive",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold opacity-70">
                    Your answer
                  </span>
                  <span className="flex items-center gap-1 text-xs font-semibold">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="size-3.5 text-success" />
                        Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="size-3.5 text-destructive" />
                        Incorrect
                      </>
                    )}
                  </span>
                </div>
                <div className="text-sm font-semibold">
                  {currentAnswer === "[Skipped]" ? (
                    <span className="italic text-muted-foreground">Question skipped</span>
                  ) : (
                    currentAnswer
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5 pt-2">
            {activeChoices.map((choice, idx) => {
              const choiceLabel = String.fromCharCode(65 + idx); // 'A', 'B', 'C', 'D'
              const isSelected = currentAnswer === choice;
              const isThisCorrect = choice.trim().toLowerCase() === currentQ.correct.trim().toLowerCase();

              // Status styles once answered
              let stateStyles = "hover:bg-muted/70 hover:border-border border-border bg-card";
              let badgeStyles = "bg-muted text-muted-foreground border-border";

              if (isCurrentAnswered) {
                if (isThisCorrect) {
                  // Correct answer
                  stateStyles =
                    "border-success ring-1 ring-success bg-success/10 text-foreground";
                  badgeStyles = "bg-success text-card font-semibold border-transparent";
                } else if (isSelected && !isThisCorrect) {
                  // The wrong answer they picked
                  stateStyles =
                    "border-destructive bg-destructive/10 text-foreground";
                  badgeStyles = "bg-destructive text-destructive-foreground border-transparent";
                } else {
                  // The rest step back
                  stateStyles = "border-border bg-transparent text-muted-foreground";
                  badgeStyles = "bg-transparent text-muted-foreground border-border";
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectChoice(choice)}
                  disabled={isCurrentAnswered}
                  className={cn(
                    "w-full text-left p-3.5 sm:p-4 rounded-2xl border text-sm font-medium transition-all duration-150 flex items-center justify-between gap-3 group cursor-pointer",
                    stateStyles,
                    isCurrentAnswered && "cursor-default",
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        "size-7 rounded-lg flex items-center justify-center text-xs border shrink-0 transition-colors",
                        badgeStyles,
                      )}
                    >
                      {choiceLabel}
                    </span>
                    <span className="leading-relaxed min-w-0 font-sans">{choice}</span>
                  </div>

                  {isCurrentAnswered && isThisCorrect && (
                    <CheckCircle2 className="size-5 text-success shrink-0 animate-pop" />
                  )}
                  {isCurrentAnswered && isSelected && !isThisCorrect && (
                    <XCircle className="size-5 text-destructive shrink-0 animate-pop" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Immediate Diagnostic Explanation (Revealed once answered) */}
        {isCurrentAnswered && (
          <div
            ref={showFeedback}
            className="scroll-mb-6 rounded-2xl p-4 sm:p-5 border border-border-strong bg-muted/50 text-foreground transition-all animate-fade-in space-y-2.5"
          >
            <div className="flex items-center gap-2">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="size-4 text-success" />
                  <span className="font-semibold text-sm text-foreground">
                    Correct
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="size-4 text-destructive" />
                  <span className="font-semibold text-sm text-foreground">
                    {isShortAnswer
                      ? `Not quite. Expected: ${currentQ.correct}`
                      : `Not quite. The answer is: ${currentQ.correct}`}
                  </span>
                </>
              )}
            </div>

            {currentQ.explanation ? (
              <div className="text-sm leading-relaxed opacity-90 font-sans pt-1">
                <MarkdownView fontSize="inherit">{currentQ.explanation}</MarkdownView>
              </div>
            ) : (
              <p className="text-sm opacity-80 italic">
                No explanation was written for this question. Check your notes.
              </p>
            )}

          </div>
        )}

        {/* Bottom Actions Bar */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-border">
          <Button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            variant="ghost"
            size="sm"
            className="rounded-full text-sm h-8 px-3 cursor-pointer"
          >
            <ArrowLeft className="size-3.5 mr-1" />
            <span>Previous</span>
          </Button>

          {isCurrentAnswered ? (
            <Button hierarchy="primary"
              onClick={handleNext}
              className="h-9 px-5 animate-fade-in"
            >
              <span>{currentIndex === totalQuestions - 1 ? "Finish" : "Next question"}</span>
              <ArrowRight className="size-3.5 ml-1.5" />
            </Button>
          ) : (
            <div className="text-sm text-muted-foreground">
              <span>
                {isShortAnswer
                  ? "Type your answer to continue"
                  : "Choose an answer to continue"}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
    {renderExportDialog()}
  </>
);
}
