# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Anyone with a document they need to actually absorb. The product is deliberately
general-purpose and does not privilege one scene: a student working through
lecture PDFs, a professional studying for a certification, and a researcher
metabolizing papers are all first-class. Confirmed by the user: "built for
anyone with a document."

The common situation, not the common demographic, is the design target: a person
sitting with source material that is longer than the time they have, who needs it
turned into something they can work with.

## Product Purpose

Source.io converts arbitrary source material into a set of study assets a person
can actually use. Input: PDF, DOCX, audio, video, YouTube link, or pasted text.
Output, all derived from that one source:

- streamed markdown study notes covering the whole document, written section by
  section for long sources
- spaced-repetition flashcards (Leitner 5-box, progress saved)
- a mixed-type quiz with explanations
- a two-host conversational audio "podcast recap"
- a chat that answers from the document and cites the passages it used

Success is a user who understands their material faster than they would have by
reading it directly.

## Positioning

The mechanism a neighboring product could not truthfully copy: **one source
becomes five different modes of engagement with the same content, and every
chat answer lists the passages it came from.** The five
outputs are not five features bolted together — they are five renderings of a
single ingested document, which is why the workspace is organized per-document
rather than per-tool.

Grounding is the trust claim: chat answers carry citations into `document_chunks`,
not free-floating model output. Page and paragraph references inside generated notes
are written by the model and are not verified, so never describe them as exact.

## Operating Context

- One document at a time. The library is a sidebar; the workspace is one source
  with four tabs (Notes, Flashcards, Quiz, Podcast) and a chat side panel beside the notes. This is the product's spine (see `docs/architecture.md`).
- Generation is asynchronous and visible: ingest → notes (SSE streamed) →
  derivatives / podcast / embeddings. Users watch work happen; waiting states are
  a real and frequent part of the experience, not an edge case.
- Sources arrive in wildly different shapes — a 3-page handout and a 90-minute
  lecture recording enter the same pipeline.

## Capabilities and Constraints

- **Stack:** Next.js 16 (App Router) + React 18 + TypeScript + Tailwind +
  shadcn/ui (Radix), Supabase (Postgres + pgvector, Auth, Storage, Deno edge
  functions), Groq (chat, podcast scripts, short-document notes, Whisper
  transcription), Gemini Flash-Lite for long documents, Supabase `gte-small`
  embeddings. Podcast audio is generated **in the user's browser** (Kokoro-82M),
  with device voices as a fallback.
- Routes: public `/`, `/pricing`, `/demo` (static sample workspaces), use-case,
  alternatives and comparison pages, `/changelog`, legal pages (`/privacy`,
  `/terms`, `/refunds`), `/auth`; signed-in `/app`, `/app/onboarding`,
  `/app/settings`, `/app/doc/[docId]`. See `docs/architecture.md`.
- Plan limits come from `src/lib/plans.ts`: Free 25 AI actions/day, 3 documents,
  25 pages per document, 50 MB uploads; Scholar Pass ($9/mo) 200 actions/day,
  100 documents, 50 pages, 100 MB; a user's own API key allows 300 pages.
  Never advertise a limit that differs from that file.
- Long documents are read in full, section by section (about 5 pages each), not
  truncated. PDF/DOCX text is extracted in the browser; audio/video is
  transcribed server-side.
- Realtime subscriptions drive document status and podcast progress.
- Authorization is Postgres RLS plus server-owned columns, with `proxy.ts`
  gating the signed-in routes.

## Brand Commitments

Confirmed binding by the user:

- The name **Source.io** and the existing favicon asset (`public/favicon.png`).
- **Five modes per document** as the organizing model: Notes, Flashcards, Quiz and
  Podcast as tabs, with Chat as a side panel next to the notes (a bottom sheet on phones).

The visual system ("annotated paper") is described in `DESIGN.md`.

## Evidence on Hand

- Real, working product with all five generation paths implemented.
- `docs/` contains the technical documents (architecture, data model, edge
  functions, development, deployment, runbook, troubleshooting).
- The public `/demo` pages show **sample** workspaces built from static data.
  They are illustrative, not real user documents, and are labelled as samples.
- Pricing exists (Free and Scholar Pass, defined in `src/lib/plans.ts`). **No
  real customers, testimonials, benchmarks, or usage numbers exist.** Future
  work must not fabricate them.

## Product Principles

1. **One source, five renderings.** The document is the unit; the five outputs are
   views of it. Design must not present them as five separate tools.
2. **Show the work.** Ingestion, streaming, and generation are visible processes.
   Waiting is part of the product and deserves designed states, not spinners.
3. **Grounded, not asserted.** Citations back to source passages are the trust
   mechanism and should be legible, not buried.
4. **Reading is the job.** Whatever else the interface does, generated material
   has to be genuinely pleasant to read at length.
5. **Any document, any length.** The interface cannot assume a tidy input.

## Accessibility & Inclusion

No product-specific standard was established by the user. A prior remediation
pass in this repository fixed keyboard access, focus visibility, accessible names,
and a 12px minimum type floor; the redesign must not regress these.
