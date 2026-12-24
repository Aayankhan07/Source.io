# Source.io design system: annotated paper

Study material looks like a good book. The interface is warm paper, ink and thin rules, and one highlighter marks where things came from.

Tokens live in `app/globals.css` (values) and `tailwind.config.ts` (names). Use the names below. Never write a hex value or a Tailwind palette class such as `slate-500` in a component.

## The highlighter rule

The highlighter (`bg-highlight`, `.mark`, `.citation-chip`) has three jobs:

1. Citations.
2. Source passages.
3. The current reading position.

It is never a button, a badge, a chart colour or decoration. The landing and sign-in headlines use it once each, on the words about sources.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | `#F7F3EA` | `#17140F` | The page |
| `card` | `#FFFDF8` | `#201C16` | Sheets that hold content |
| `muted` | `#EFE9DC` | `#2B261E` | Insets, hover |
| `accent` | `#E6DECE` | | Pressed, tracks |
| `foreground` | `#1F1B16` | `#F1EADD` | Text |
| `muted-foreground` | `#5F574C` | `#B3A998` | Secondary text |
| `border` | `#E2DACB` | `#383127` | Rules between things |
| `border-strong` | | | Edges of fields, switches and choices; at 60% on buttons |
| `primary` | Ink | Light ink | The main action |
| `highlight` | `#FFE066` | `#E8C547` | See the rule above |
| `success`, `warning`, `destructive` | | | Status only, always with an icon or words |

- Text must reach 4.5:1 contrast (3:1 at 24px and above). Do not fade text with opacity; use `muted-foreground`.
- `.dark` is set on `<html>` before first paint. The landing, pricing and sign-in pages sit in a `.light` container, so they stay light without changing the saved theme.

## Type

| Family | Class | Use |
|---|---|---|
| Literata | `font-display`, `font-serif` | Headings, notes, quoted sources, questions |
| Geist | `font-sans` | Interface |
| Geist Mono | `font-mono` | Citations, timestamps, keys |

- Reading text: 16px or larger. Interface text: 14px. Metadata: 12px, and nothing smaller.
- `h1` and `h2` are Literata by default.
- Sentence case everywhere. No all-caps labels.

## Shape and depth

- Corners: 6px for controls (`rounded-md`), 10px for small cards (`rounded-lg`), 16px for sheets (`rounded-2xl`), full for tabs and pills.
- Separate things with space first, then a rule. Avoid cards inside cards.
- One shadow, `shadow-float`, for things that float: menus, dialogs, and the lifted paper on the landing page.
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

**On the landing page**, scrolling drives the story. Scenes live in `src/components/landing/scenes/`.

- Animate only `transform`, `opacity` and SVG path length.
- Use native scrolling with `position: sticky`. Never take over the scroll.
- Put `data-m` on every animated part. With reduced motion, no JavaScript or a very small screen, `globals.css` turns each scene into an ordinary section showing its final state.
- The headline and main action are never delayed.

## Words

- Say what a thing does: "Quiz", "Print or copy this quiz", "Your library is full".
- Errors say what happened and what to do next.
- Chat answers list the passages they used, so that can be claimed. References inside notes are written by the AI, so never call them exact or verified. `src/lib/citations.ts` compares each one with the cited page: a match becomes a yellow chip that opens the passage, and anything else is plain muted text (`.citation-plain`). Yellow always means "you can open this".
- Plan limits come from `src/lib/plans.ts`. No invented numbers, customers or quotes.
- Samples are labelled as samples.
