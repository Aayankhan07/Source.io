/**
 * Page references in generated notes are written by the AI, so they are treated as claims to check:
 * a reference only becomes openable when that page of the source contains text about the same thing.
 */

const PAGE_MARKER = /^--- (?:Slide \/ )?Page (\d+) ---$/gm;

/** Upper bound on how much of the page is shown either side of the matched text. */
const CONTEXT_CHARS = 280;
const MIN_SHARED_WORDS = 2;
const MIN_SCORE = 0.25;

export interface SourceMatch {
  page: number;
  before: string;
  passage: string;
  after: string;
}

interface PageText {
  text: string;
  sentences: { start: number; end: number; words: Set<string> }[];
}

export type SourcePages = Map<number, string>;

/** Splits extracted PDF text on its page markers. Sources without pages give an empty map. */
export function splitSourcePages(raw: string | null | undefined): SourcePages {
  const pages: SourcePages = new Map();
  if (!raw) return pages;
  const marks = [...raw.matchAll(PAGE_MARKER)];
  marks.forEach((m, i) => {
    const text = raw
      .slice(m.index + m[0].length, marks[i + 1]?.index ?? raw.length)
      .replace(/\s+/g, " ")
      .trim();
    if (text) pages.set(Number(m[1]), text);
  });
  return pages;
}

/** The page a reference such as "[p. 14, ¶3]", "[Page 4]" or "[1, p. 7]" points at. */
export function citedPage(reference: string): number | null {
  const m = /(?:\bpp?\.|\bpages?)\s*(\d{1,4})/i.exec(reference);
  return m ? Number(m[1]) : null;
}

/** Removes the <cite> wrapper the notes prompt asks for, including one still being streamed. */
export function stripCiteTags(markdown: string): string {
  return markdown.replace(/<\/?cite\b[^>]*>/gi, "").replace(/<\/?c(?:i(?:t(?:e(?:\s[^>]*)?)?)?)?$/i, "");
}

const STOP_WORDS = new Set(
  "about above after again also among another because been before being below between both cannot could does doing down during each either else every from further have having here into itself just like made make many more most much must need only other over same shall should some such than that their them then there these they this those through under until upon used uses using very were what when where which while will with within without would your".split(" "),
);

/** Words that carry meaning, lightly stemmed so "qubits" matches "qubit". */
function contentWords(text: string): Set<string> {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const out = new Set<string>();
  for (const w of words) {
    if (/^\d+$/.test(w) ? w.length < 2 : w.length < 4 || STOP_WORDS.has(w)) continue;
    out.add(w.length > 4 ? w.replace(/(?:ies|es|s)$/, "") : w);
  }
  return out;
}

const analysed = new WeakMap<SourcePages, Map<number, PageText>>();

function analysePage(pages: SourcePages, page: number): PageText | null {
  const text = pages.get(page);
  if (!text) return null;
  let cache = analysed.get(pages);
  if (!cache) analysed.set(pages, (cache = new Map()));
  let entry = cache.get(page);
  if (!entry) {
    const sentences = [...text.matchAll(/[^.!?]+(?:[.!?]+(?!\s|$)[^.!?]*)*[.!?]*\s*/g)].map((m) => ({
      start: m.index,
      end: m.index + m[0].trimEnd().length,
      words: contentWords(m[0]),
    }));
    cache.set(page, (entry = { text, sentences }));
  }
  return entry;
}

function clipStart(text: string): string {
  if (text.length <= CONTEXT_CHARS) return text;
  const cut = text.slice(-CONTEXT_CHARS);
  return `…${cut.slice(cut.indexOf(" ") + 1)}`;
}

function clipEnd(text: string): string {
  if (text.length <= CONTEXT_CHARS) return text;
  const cut = text.slice(0, CONTEXT_CHARS);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** Finds the sentence or two on the cited page that support `claim`, or null when nothing there does. */
export function matchCitation(pages: SourcePages, reference: string, claim: string): SourceMatch | null {
  const page = citedPage(reference);
  if (page === null) return null;
  const source = analysePage(pages, page);
  const wanted = contentWords(claim);
  if (!source || wanted.size === 0) return null;

  let best: { start: number; end: number; score: number } | null = null;
  for (let i = 0; i < source.sentences.length; i++) {
    for (const span of [1, 2]) {
      const last = source.sentences[i + span - 1];
      if (!last) continue;
      let shared = 0;
      for (const w of wanted) if (source.sentences[i].words.has(w) || last.words.has(w)) shared++;
      if (shared < MIN_SHARED_WORDS) continue;
      // The second sentence has to earn its place.
      const score = shared / wanted.size - (span - 1) * 0.1;
      if (score >= MIN_SCORE && (!best || score > best.score)) {
        best = { start: source.sentences[i].start, end: last.end, score };
      }
    }
  }
  if (!best) return null;
  return {
    page,
    before: clipStart(source.text.slice(0, best.start)),
    passage: source.text.slice(best.start, best.end),
    after: clipEnd(source.text.slice(best.end)),
  };
}
