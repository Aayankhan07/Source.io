import type { UserRole } from "@/types/customization";

/** Samples shown on the landing page. Taken from the public demo documents, so visitors can check them. */

export type PageNumber = 14 | 18 | 22;

interface SourceExcerpt {
  before: string;
  passage: string;
  after: string;
}

export const SAMPLE = {
  title: "Introduction to Quantum Computing",
  file: "quantum_intro.pdf",
  /** The sample's own pages (raw_text in mockDocuments.ts). */
  pages: {
    14: {
      before: "A classical bit is always 0 or 1.",
      passage: "Superposition lets a quantum system hold multiple values simultaneously until it is measured.",
      after: "We write a qubit state as a weighted sum of two basis states.",
    },
    18: {
      before: "Two qubits can share a single state.",
      passage:
        "Entanglement is a correlation between qubits that holds instantly across any distance: measure one and you know the other.",
      after: "The Bell states are the simplest examples.",
    },
    22: {
      before: "Keeping that state intact is the hard part.",
      passage: "Decoherence is the loss of a qubit's quantum state through interaction with its environment.",
      after: "Most superconducting designs operate near absolute zero (about 15 millikelvin) to limit thermal noise.",
    },
  } satisfies Record<PageNumber, SourceExcerpt>,
  /** Shortened from the sample's own notes (/demo/quantum). */
  notes: {
    heading: "Fundamental quantum mechanics",
    terms: [
      { term: "Superposition", text: "A quantum system holds multiple values at once, until it is measured.", page: 14 },
      { term: "Entanglement", text: "Two qubits share a single state. Measure one and you know the other.", page: 18 },
      {
        term: "Decoherence",
        text: "Noise from the environment makes a qubit lose its quantum state. It is the biggest engineering hurdle today.",
        page: 22,
      },
    ] satisfies { term: string; text: string; page: PageNumber }[],
  },
  cards: [
    {
      front: "What causes quantum decoherence?",
      back: "Unwanted interaction with heat, vibration or electromagnetic radiation.",
      page: 22,
    },
    {
      front: "What is quantum superposition?",
      back: "A qubit exists as a combination of 0 and 1 until it is measured.",
      page: 14,
    },
    {
      front: "What is quantum entanglement?",
      back: "A link between qubits: measuring one tells you the state of the other.",
      page: 18,
    },
  ] satisfies { front: string; back: string; page: PageNumber }[],
  quiz: {
    question: "What describes a qubit losing its quantum state to thermal noise?",
    choices: ["Entanglement", "Environmental decoherence", "Phase inversion"],
    correct: 1,
    why: "Decoherence comes from unwanted interaction with the outside environment.",
  },
  podcast: [
    { host: 1, text: "Classical computers use bits: 0 or 1. A qubit can be in a superposition of both until it's measured." },
    { host: 2, text: "And that exponential space is where the real computational power comes from." },
    { host: 1, text: "Precisely. But keeping those qubits stable, avoiding decoherence, takes temperatures colder than deep space." },
  ],
  /** Second document, for the trace section (/demo/networking). */
  trace: {
    file: "access_protocols.pdf",
    question: "What does CSMA do differently from ALOHA?",
    answer: "It listens before it talks. Each station checks that the line is quiet before it",
    /** Kept on one line with its reference. */
    answerEnd: "sends",
    before: "In pure ALOHA, a station sends whenever it has data. When two send at once, both messages are lost.",
    passage: "CSMA requires that each station first sense the medium before attempting transmission.",
    after: "This lowers the chance of a collision, but a signal still takes time to reach the other stations.",
  },
} as const;

/**
 * The same page of the quantum sample, written the way each role's defaults ask for it.
 * Illustrations written by hand: labelled as examples on the page.
 */
export const ROLE_EXAMPLES: Record<UserRole, { add: string; get: string; notes: { label: string; text: string; ref?: string }[] }> = {
  undergrad: {
    add: "A lecture recording or its slides",
    get: "Notes with the formulas worked through, and a quiz before the exam",
    notes: [
      { label: "Definition", text: "Decoherence is the loss of a qubit's quantum state through interaction with its environment.", ref: "p. 22, ¶1" },
      { label: "In practice", text: "Most superconducting designs run near absolute zero, about 15 millikelvin, to limit thermal noise.", ref: "p. 22, ¶1" },
      { label: "Common mistake", text: "Decoherence is not measurement. The surroundings are enough to disturb the state." },
    ],
  },
  high_school: {
    add: "A chapter for next week's test",
    get: "Cornell-style notes, worked examples and flashcards to review each day",
    notes: [
      { label: "Question", text: "What is decoherence?" },
      { label: "Notes", text: "A qubit loses its quantum state when its surroundings disturb it. Heat is one cause, so the machines are kept very cold.", ref: "p. 22, ¶1" },
      { label: "Summary", text: "Less noise around a qubit means it keeps its state for longer." },
    ],
  },
  school_student: {
    add: "A page from a science book",
    get: "Short notes in simple words, with comparisons to everyday things",
    notes: [
      { label: "In simple words", text: "Picture a spinning coin. If someone bumps the table, it falls over. A qubit is like the coin, and decoherence is the bump." },
      { label: "Remember", text: "Quantum computers are kept very cold so that fewer things bump the qubits.", ref: "Page 22" },
    ],
  },
  scholar: {
    add: "A dense clinical, legal or technical text",
    get: "Deeper notes, comparison tables and case-style questions",
    notes: [
      { label: "Distinguish", text: "Measurement ends a superposition on purpose. Decoherence ends it through uncontrolled contact with the environment.", ref: "p. 22, ¶1" },
      { label: "Case", text: "A superconducting device warms well above 15 millikelvin. What happens to its qubits, and why?" },
    ],
  },
  researcher: {
    add: "A paper you need to assess",
    get: "A critique of its methods and claims, with APA references",
    notes: [
      { label: "Claim", text: "Keeping a qubit's state intact is the hard part of building a quantum computer.", ref: "Introduction to Quantum Computing, n.d., p. 22" },
      { label: "Evidence", text: "One operating temperature is given, about 15 millikelvin. No coherence times are reported." },
      { label: "Gap", text: "Without measured times, the claim can't be compared across designs." },
    ],
  },
  teacher: {
    add: "The reading for Monday's class",
    get: "A lesson plan, discussion questions and a printable quiz",
    notes: [
      { label: "Goal", text: "Students can explain why a qubit loses its state and how engineers slow that down." },
      { label: "Discuss", text: "Why might heat matter more to a qubit than to an ordinary bit?" },
      { label: "Before they leave", text: "Name one thing engineers do to limit thermal noise." },
    ],
  },
  custom: {
    add: "A talk you want to remember",
    get: "Balanced notes you can adjust, and a podcast for the walk home",
    notes: [
      { label: "Main point", text: "Qubits are fragile. Contact with the environment makes them lose their quantum state.", ref: "p. 22, ¶1" },
      { label: "Key term", text: "Decoherence: the name for that loss." },
      { label: "Compare", text: "An ordinary bit stays 0 or 1. A qubit has to be protected from its surroundings." },
    ],
  },
};
