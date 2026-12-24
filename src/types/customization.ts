// src/types/customization.ts
// Source.io Role-Adaptive & Customization Contracts

export type UserRole =
  | "school_student"
  | "high_school"
  | "undergrad"
  | "scholar"
  | "researcher"
  | "teacher"
  | "custom";

export type StudyModeId = "notes" | "flashcards" | "cards" | "quiz" | "podcast" | "ask";

export type NoteFormatStyle =
  | "simplified_eli12"     // School Student
  | "cornell_exam"         // High School
  | "executive_proofs"     // Undergrad / Scholar
  | "literature_critique"  // Researcher
  | "lesson_plan"          // Teacher
  | "custom_modular";      // Custom

export type CitationStyle =
  | "simple_page"          // [Page 14]
  | "coordinate_pills"     // [p. 14, ¶3]
  | "apa_7"                // (Author et al., 2024, p. 14)
  | "ieee"                 // [1, p. 14]
  | "exact_coordinate"     // Withdrawn; read as coordinate_pills
  | "apa"
  | "mla"
  | "chicago"
  | "bibtex"
  | "harvard";

export type QuizStyle =
  | "simple_check"
  | "diagnostic_mcq"
  | "case_vignettes"
  | "exam_rubric_builder";

export type FlashcardAlgorithm = "simple_flip" | "leitner_5_box";

export type PodcastStyle =
  | "storyteller_explainer"
  | "socratic_debate"
  | "methodology_review"
  | "lecture_monologue";

export interface NoteSectionToggles {
  executiveOverview: boolean;
  mathProofs: boolean;
  contrastTables: boolean;
  misconceptions: boolean;
  analogies: boolean;
  discussionPrompts: boolean;
  actionItems: boolean;
}

export interface WorkspacePreferences {
  enabledModes: StudyModeId[];
  defaultMode: StudyModeId;
  noteFormat: NoteFormatStyle;
  noteSections: NoteSectionToggles;
  rigorLevel: 1 | 2 | 3 | 4 | 5;
  citationStyle: CitationStyle;
  quizStyle: QuizStyle;
  flashcardAlgorithm: FlashcardAlgorithm;
  podcastStyle: PodcastStyle;
  customSystemInstruction?: string;
}

export interface UserProfileCustomization {
  user_role: UserRole;
  onboarding_completed: boolean;
  workspace_preferences: WorkspacePreferences;
}

/** Pre-configured role defaults applied during onboarding or preset resets */
export const ROLE_PRESETS: Record<UserRole, WorkspacePreferences> = {
  school_student: {
    enabledModes: ["notes", "flashcards", "quiz", "ask"],
    defaultMode: "notes",
    noteFormat: "simplified_eli12",
    noteSections: {
      executiveOverview: true,
      mathProofs: false,
      contrastTables: true,
      misconceptions: true,
      analogies: true,
      discussionPrompts: false,
      actionItems: true,
    },
    rigorLevel: 1,
    citationStyle: "simple_page",
    quizStyle: "simple_check",
    flashcardAlgorithm: "simple_flip",
    podcastStyle: "storyteller_explainer",
    customSystemInstruction: "",
  },
  high_school: {
    enabledModes: ["notes", "flashcards", "quiz", "podcast", "ask"],
    defaultMode: "notes",
    noteFormat: "cornell_exam",
    noteSections: {
      executiveOverview: true,
      mathProofs: true,
      contrastTables: true,
      misconceptions: true,
      analogies: true,
      discussionPrompts: true,
      actionItems: false,
    },
    rigorLevel: 2,
    citationStyle: "coordinate_pills",
    quizStyle: "diagnostic_mcq",
    flashcardAlgorithm: "leitner_5_box",
    podcastStyle: "socratic_debate",
    customSystemInstruction: "",
  },
  undergrad: {
    enabledModes: ["notes", "flashcards", "quiz", "podcast", "ask"],
    defaultMode: "notes",
    noteFormat: "executive_proofs",
    noteSections: {
      executiveOverview: true,
      mathProofs: true,
      contrastTables: true,
      misconceptions: true,
      analogies: false,
      discussionPrompts: false,
      actionItems: false,
    },
    rigorLevel: 3,
    citationStyle: "coordinate_pills",
    quizStyle: "diagnostic_mcq",
    flashcardAlgorithm: "leitner_5_box",
    podcastStyle: "socratic_debate",
    customSystemInstruction: "",
  },
  scholar: {
    enabledModes: ["notes", "flashcards", "quiz", "podcast", "ask"],
    defaultMode: "notes",
    noteFormat: "executive_proofs",
    noteSections: {
      executiveOverview: true,
      mathProofs: true,
      contrastTables: true,
      misconceptions: true,
      analogies: false,
      discussionPrompts: false,
      actionItems: false,
    },
    rigorLevel: 4,
    citationStyle: "coordinate_pills",
    quizStyle: "case_vignettes",
    flashcardAlgorithm: "leitner_5_box",
    podcastStyle: "socratic_debate",
    customSystemInstruction: "",
  },
  researcher: {
    enabledModes: ["notes", "podcast", "ask"],
    defaultMode: "notes",
    noteFormat: "literature_critique",
    noteSections: {
      executiveOverview: true,
      mathProofs: true,
      contrastTables: true,
      misconceptions: true,
      analogies: false,
      discussionPrompts: false,
      actionItems: false,
    },
    rigorLevel: 5,
    citationStyle: "apa_7",
    quizStyle: "case_vignettes",
    flashcardAlgorithm: "leitner_5_box",
    podcastStyle: "methodology_review",
    customSystemInstruction: "",
  },
  teacher: {
    enabledModes: ["notes", "flashcards", "quiz", "ask"],
    defaultMode: "notes",
    noteFormat: "lesson_plan",
    noteSections: {
      executiveOverview: true,
      mathProofs: true,
      contrastTables: true,
      misconceptions: true,
      analogies: true,
      discussionPrompts: true,
      actionItems: true,
    },
    rigorLevel: 3,
    citationStyle: "coordinate_pills",
    quizStyle: "exam_rubric_builder",
    flashcardAlgorithm: "simple_flip",
    podcastStyle: "lecture_monologue",
    customSystemInstruction: "",
  },
  custom: {
    enabledModes: ["notes", "flashcards", "quiz", "podcast", "ask"],
    defaultMode: "notes",
    noteFormat: "custom_modular",
    noteSections: {
      executiveOverview: true,
      mathProofs: true,
      contrastTables: true,
      misconceptions: true,
      analogies: false,
      discussionPrompts: false,
      actionItems: false,
    },
    rigorLevel: 3,
    citationStyle: "coordinate_pills",
    quizStyle: "diagnostic_mcq",
    flashcardAlgorithm: "leitner_5_box",
    podcastStyle: "socratic_debate",
    customSystemInstruction: "",
  },
};

export const ROLE_METADATA: Record<UserRole, { label: string; desc: string }> = {
  undergrad: { label: "Undergraduate", desc: "Lectures, formulas and exam prep." },
  high_school: { label: "High school", desc: "Cornell-style notes and worked examples." },
  school_student: { label: "Middle school", desc: "Simple words, clear definitions, analogies." },
  scholar: { label: "Postgraduate", desc: "Dense texts, law and medicine, more depth." },
  researcher: { label: "Researcher", desc: "Paper critiques, methods and APA references." },
  teacher: { label: "Teacher", desc: "Lesson plans, discussion questions and handouts." },
  custom: { label: "Self-learner", desc: "Balanced defaults to adjust as you like." },
};
