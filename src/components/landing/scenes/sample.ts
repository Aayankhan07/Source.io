/** Sample shown on the landing page. Taken from the public demo document (/demo/quantum), so visitors can check it. */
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
  chat: {
    question: "Why do qubits lose their quantum state?",
    answer: "Through decoherence. Contact with the surrounding environment breaks the state down",
  },
} as const;
