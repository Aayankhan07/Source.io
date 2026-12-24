"use client";
import React, { ReactNode, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { matchCitation, splitSourcePages, stripCiteTags, type SourceMatch, type SourcePages } from "@/lib/citations";
import { cn } from "@/lib/utils";
import { useSettings } from "@/features/settings/context/SettingsContext";

// Page and section references: [p. 14, §1.2], [p. 14, ¶3], [Page 4], [§3.4], [1, p. 7], (Smith, 2020, p. 31)
const TEXT_REF = String.raw`\[(?:pp?\.|pages?|passage|§|¶|\d{1,3},\s*pp?\.)\s*[^\[\]\n]{0,40}\]|\([^()\n]{1,60},\s*pp?\.\s*\d[\d–-]*\)`;
// Numbered passage references emitted by chat: [1], [2], [12]
const NUMBERED_REF = String.raw`\[\d{1,2}\]`;
const IS_TEXT_REF = new RegExp(`^(?:${TEXT_REF})$`, "i");
// Split patterns must be global + capturing. They are only used with String.split,
// which ignores lastIndex, so the /g flag cannot leak state between calls.
const SPLIT_TEXT = new RegExp(`(${TEXT_REF})`, "gi");
const SPLIT_ALL = new RegExp(`(${TEXT_REF}|${NUMBERED_REF})`, "gi");

type CitationClick = (n: number) => void;

interface CitationContext {
  pages: SourcePages;
  onCitationClick?: CitationClick;
  /** Text since the last reference: what the next one is supposed to support. */
  claim: string;
  lastClaim: string;
}

/**
 * A page reference. Highlighted and openable only when the source backs it up; otherwise plain
 * text, because yellow means "you can open this". Takes no children, so nested blocks never
 * process the same reference twice.
 */
function PageReference({ label, match }: { label: string; match: SourceMatch | null }) {
  if (!match) return <span className="citation-plain">{label}</span>;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="citation-chip align-baseline" aria-label={`${label} Show page ${match.page} of the source`}>
          {label.replace(/^\[|\]$/g, "")}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={16}
        aria-label={`Page ${match.page} of your source`}
        className="w-[min(26rem,calc(100vw-2rem))] max-h-[min(22rem,var(--radix-popover-content-available-height))] overflow-y-auto rounded-lg p-4 font-sans"
      >
        <p className="text-xs text-muted-foreground mb-2">From your source, page {match.page}</p>
        <blockquote className="font-serif text-[15px] leading-relaxed text-muted-foreground break-words">
          {match.before} <span className="mark mark-draw">{match.passage}</span> {match.after}
        </blockquote>
      </PopoverContent>
    </Popover>
  );
}

function renderWithCitations(node: ReactNode, ctx: CitationContext): ReactNode {
  if (typeof node === "string") {
    const parts = node.split(ctx.onCitationClick ? SPLIT_ALL : SPLIT_TEXT);
    if (parts.length === 1) {
      ctx.claim += node;
      return node;
    }
    return parts.map((part, i) => {
      const numbered = ctx.onCitationClick ? /^\[(\d{1,2})\]$/.exec(part) : null;
      if (numbered) {
        const n = Number(numbered[1]);
        return (
          <button
            key={i}
            type="button"
            className="citation-chip cursor-pointer align-baseline"
            onClick={() => ctx.onCitationClick?.(n)}
            aria-label={`Show source passage ${n}`}
          >
            {n}
          </button>
        );
      }
      if (IS_TEXT_REF.test(part)) {
        // Back-to-back references support the same claim.
        const claim = /[\p{L}\p{N}]/u.test(ctx.claim) ? ctx.claim : ctx.lastClaim;
        ctx.lastClaim = claim;
        ctx.claim = "";
        return <PageReference key={i} label={part} match={matchCitation(ctx.pages, part, claim)} />;
      }
      ctx.claim += part;
      return part;
    });
  }

  if (Array.isArray(node)) {
    return node.map((child, i) => (
      <React.Fragment key={i}>{renderWithCitations(child, ctx)}</React.Fragment>
    ));
  }

  if (React.isValidElement(node)) {
    const element = node as React.ReactElement<{ children?: ReactNode; className?: string }>;
    // Rendered formulas are markup, not prose.
    if (typeof element.props?.className === "string" && element.props.className.includes("katex")) return node;
    if (element.props && element.props.children) {
      return React.cloneElement(element, {
        children: renderWithCitations(element.props.children, ctx),
      });
    }
  }

  return node;
}

interface MarkdownViewProps {
  children: string;
  className?: string;
  /** "inherit" leaves size, typeface and line height to the surrounding element. */
  fontSize?: "compact" | "regular" | "large" | "inherit";
  fontFamily?: "sans" | "serif" | "mono";
  lineHeight?: "tight" | "normal" | "relaxed";
  renderKaTeX?: boolean;
  /** When set, numbered citations like [1] render as buttons that call this with the passage number. */
  onCitationClick?: CitationClick;
  /** Extracted source text. Page references it supports open the passage; the rest stay plain. */
  sourceText?: string | null;
}

function MarkdownView({
  children,
  className,
  fontSize: propFontSize,
  fontFamily: propFontFamily,
  lineHeight: propLineHeight,
  renderKaTeX: propRenderKaTeX,
  onCitationClick,
  sourceText,
}: MarkdownViewProps) {
  const { notesSettings } = useSettings();

  const fontSize = propFontSize ?? notesSettings.fontSize;
  const fontFamily = propFontFamily ?? notesSettings.fontFamily;
  const lineHeight = propLineHeight ?? notesSettings.lineHeight;
  const renderKaTeX = propRenderKaTeX ?? notesSettings.renderKaTeX;

  const pages = useMemo(() => splitSourcePages(sourceText), [sourceText]);
  const cited = (children: ReactNode) =>
    renderWithCitations(children, { pages, onCitationClick, claim: "", lastClaim: "" });

  const fontClasses = fontSize === "inherit" ? "text-inherit [&_p]:leading-[inherit] [&_p]:my-0" : cn(
    // Typeface
    fontFamily === "serif" && "font-serif [&_p]:font-serif [&_li]:font-serif [&_td]:font-serif",
    fontFamily === "mono" && "font-mono [&_p]:font-mono [&_li]:font-mono [&_td]:font-mono",
    fontFamily === "sans" && "font-sans [&_p]:font-sans [&_li]:font-sans [&_td]:font-sans",
    // Font Size
    fontSize === "compact" && "text-sm [&_p]:text-sm [&_li]:text-sm [&_td]:text-xs",
    fontSize === "regular" && "text-base [&_p]:text-base [&_li]:text-base [&_td]:text-sm",
    fontSize === "large" && "text-lg [&_p]:text-lg [&_li]:text-lg [&_td]:text-base",
    // Line Height
    lineHeight === "tight" && "leading-snug [&_p]:leading-snug [&_li]:leading-snug",
    lineHeight === "normal" && "leading-relaxed [&_p]:leading-relaxed [&_li]:leading-relaxed",
    lineHeight === "relaxed" && "leading-loose [&_p]:leading-loose [&_li]:leading-loose"
  );

  const remarkPlugins = renderKaTeX ? [remarkGfm, remarkMath] : [remarkGfm];
  const rehypePlugins = renderKaTeX ? [rehypeKatex] : [];

  return (
    <div className={cn("prose-notes max-w-none transition-all duration-200", fontClasses, className)}>
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={{
          // Generated study notes routinely contain wide comparison tables. Without
          // this wrapper they widen the whole page on narrow screens instead of
          // scrolling within their own container.
          table: ({ children, ...props }) => (
            <div role="region" aria-label="Table" tabIndex={0} className="w-full overflow-x-auto my-4 rounded-lg border border-border">
              <table className="w-full border-collapse" {...props}>{children}</table>
            </div>
          ),
          h1: ({ children, ...props }) => {
            const text = String(children ?? "");
            const id = text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
            return <h1 id={id} className="scroll-mt-24 group relative tracking-tight" {...props}>{children}</h1>;
          },
          h2: ({ children, ...props }) => {
            const text = String(children ?? "");
            const id = text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
            return <h2 id={id} className="scroll-mt-24 group relative tracking-tight" {...props}>{children}</h2>;
          },
          h3: ({ children, ...props }) => {
            const text = String(children ?? "");
            const id = text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
            return <h3 id={id} className="scroll-mt-24 group relative" {...props}>{children}</h3>;
          },
          p: ({ children, ...props }) => {
            return (
              <p {...props}>
                {cited(children)}
              </p>
            );
          },
          li: ({ children, ...props }) => {
            return (
              <li {...props}>
                {cited(children)}
              </li>
            );
          },
          td: ({ children, ...props }) => <td {...props}>{cited(children)}</td>,
          blockquote: ({ children, ...props }) => {
            return (
              <blockquote {...props}>
                {cited(children)}
              </blockquote>
            );
          },
        }}
      >
        {stripCiteTags(children)}
      </ReactMarkdown>
    </div>
  );
}

/** Memoised: parsing Markdown and formulas is too slow to repeat when only the page around it changes. */
export default React.memo(MarkdownView);
