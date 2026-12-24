# Source.io design system: blue pen

Study material that looks like a clean, well-kept notebook. White sheets sit on a pale blue-grey page, text is navy, one blue marks what you can do, and one yellow highlighter marks where things came from.

Tokens live in `app/globals.css` (values) and `tailwind.config.ts` (names). Use the names below. Never write a hex value or a Tailwind palette class such as `slate-500` in a component.

## The highlighter rule

The highlighter (`bg-highlight`, `.mark`, `.citation-chip`) has two jobs:

1. Citations.
2. Source passages.

It is never a button, a badge, a chart colour or decoration. The landing and sign-in headlines use it once each, on the words about sources.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | `#F5F7FC` | `#10141C` | The page |
| `card` | `#FFFFFF` | `#181E29` | Sheets that hold content |
| `muted` | `#EBEFF8` | `#222A38` | Insets, hover |
| `accent` | `#DCE3F2` | `#2D3748` | Pressed, tracks |
| `foreground` | `#141B2E` | `#E9EDF5` | Text |
| `muted-foreground` | `#535D75` | `#A0AABD` | Secondary text |
| `border` | `#D9DFEC` | `#2B3444` | Rules between things |
| `border-strong` | `#7D88A3` | `#6B7791` | Edges of fields, switches and choices; at 60% on buttons |
| `primary` | `#2546C9` | `#9DBBFF` | Main action, selected tab, chart bars, podcast host 1 |
| `highlight` | `#FFE066` | `#F2CF5B` | See the rule above |
| `host-2` | `#0B6E75` | `#7FD3D8` | The second podcast host only |
| `streak` | `#C2500A` | `#FFA45C` | The study streak only |
| `success`, `warning`, `destructive` | | | Status only, always with an icon or words |

- Text must reach 4.5:1 contrast (3:1 at 24px and above). Do not fade text with opacity; use `muted-foreground`.
- `.dark` is set on `<html>` before first paint. The landing, pricing and sign-in pages sit in a `.light` container, so they stay light without changing the saved theme.

## Type

| Family | Class | Use |
|---|---|---|
| Outfit | `font-display` | Headings, questions, prices and other large text |
| Literata | `font-serif` | Notes, and the source pages they quote. Nowhere else |
| Geist | `font-sans` | Interface |
| Geist Mono | `font-mono` | Citations, timestamps, keys |

- Reading text: 16px or larger. Interface text: 14px. Metadata: 12px, and nothing smaller.
- `h1` and `h2` are Outfit bold by default. Headings inside notes follow the typeface chosen for the notes.
- Sentence case everywhere. No all-caps labels.

## Shape and depth

- Corners: 6px for controls (`rounded-md`), 10px for small cards (`rounded-lg`), 16px for sheets (`rounded-2xl`), full for tabs and pills.
- Separate things with space first, then a rule. Avoid cards inside cards.
- Two shadows. `shadow-soft` is for resting cards on the page. `shadow-float` is for things that float: menus, dialogs and the sample workspace on the landing page.
- No gradients, glows, blur or glass.

## Buttons

Use `Button` from `src/components/ui/button.tsx` with `hierarchy`:

| Hierarchy | Use |
|---|---|
| `primary` | The one main action in a view |
| `secondary` (default) | Other actions |
| `tertiary`, `tertiary-gray` | Quiet and icon actions |
| `link-gray` | Inline actions |

Icon-only buttons need an `aria-label`. Do not restyle a button with `className` beyond its size and layout.

## Motion

**In the app**, motion confirms what just happened. It takes 120 to 300ms and uses `cubic-bezier(0.16, 1, 0.3, 1)`: the tab indicator slides, a card flips, a quiz mark pops in, notes settle as they stream, and the highlighter sweeps an opened passage. There are no scroll effects.

**On the landing page**, content fades up once as it enters, and one section follows the scroll: a line draws from a chat answer to the passage it used. Sections live in `src/components/landing/scenes/`.

- Animate only `transform`, `opacity` and SVG path length.
- Use native scrolling. Never take over the scroll, pin a section or tilt things in 3D.
- Put `data-m` on every animated part. With reduced motion or no JavaScript, `globals.css` shows its final state.
- The headline and main action are never delayed.
- Every section uses the column, spacing and heading size in `src/components/landing/layout.ts`.
- The sample workspace and role picker must stay true to the app: real sample text, and role settings read from `ROLE_PRESETS`.

## Words

- Say what a thing does: "Quiz", "Print or copy this quiz", "Your library is full".
- Errors say what happened and what to do next.
- Chat answers list the passages they used, so that can be claimed. References inside notes are written by the AI, so never call them exact or verified. `src/lib/citations.ts` compares each one with the cited page: a match becomes a yellow chip that opens the passage, and anything else is plain muted text (`.citation-plain`). Yellow always means "you can open this".
- Plan limits come from `src/lib/plans.ts`. No invented numbers, customers or quotes.
- Samples are labelled as samples.
