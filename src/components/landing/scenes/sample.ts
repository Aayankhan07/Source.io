/** Samples shown on the landing page. Taken from the public demo documents, so visitors can check them. */
export const SAMPLE = {
  title: "Introduction to Quantum Computing",
  passage: "Decoherence is the loss of a qubit's quantum state through interaction with its environment.",
  before:
    "A qubit can hold a combination of 0 and 1 until it is measured. Keeping that state intact is the hard part.",
  after:
    "Most superconducting designs operate near absolute zero (about 15 millikelvin) to limit thermal noise.",
  card: {
    front: "What causes quantum decoherence?",
    back: "Unwanted interaction with heat, vibration or electromagnetic radiation.",
  },
  quiz: {
    question: "What describes a qubit losing its quantum state to thermal noise?",
    choices: ["Entanglement", "Environmental decoherence", "Phase inversion"],
    correct: 1,
    why: "Decoherence comes from unwanted interaction with the outside environment.",
  },
  podcast: [
    { host: "Sarah", text: "A qubit can be in a superposition of both until it's measured." },
    { host: "Marcus", text: "And the trouble is keeping it that way." },
  ],
  /** Second document, for the trace scene (/demo/networking). */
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
  chat: {
    question: "Why do qubits lose their quantum state?",
    answer: "Through decoherence. Contact with the surrounding environment breaks the state down",
  },
} as const;
