import { UserRole, WorkspacePreferences } from "@/types/customization";

export type NotesDepth = "comprehensive" | "concise" | "feynman";
export type QuizDifficulty = "easy" | "moderate" | "challenging";
export type PreferredModel = "llama-3.3-70b" | "llama-3.1-8b" | "gemini-2.0-flash" | "gpt-4o-mini";
export type PodcastVoiceDuo = "chen-marcus" | "rachel-alex" | "emma-daniel";
export type AppTheme = "light" | "dark" | "system";
export type AccentColor = "slate" | "sky" | "emerald" | "violet";

export interface GeneralSettings {
  displayName: string;
  notesDepth: NotesDepth;
  flashcardBatchSize: number;
  quizDifficulty: QuizDifficulty;
  preferredModel: PreferredModel;
  podcastVoiceDuo: PodcastVoiceDuo;
  playbackSpeed: number;
  autoGeneratePodcast: boolean;
  theme: AppTheme;
  accentColor: AccentColor;
  readingTargetWpm: number;
}

export type NotesFontSize = "compact" | "regular" | "large";
export type NotesFontFamily = "sans" | "serif" | "mono";
export type NotesLineHeight = "tight" | "normal" | "relaxed";
export type RegenerationTone = "academic" | "simplified" | "exam-prep";

export interface NotesViewSettings {
  fontSize: NotesFontSize;
  fontFamily: NotesFontFamily;
  lineHeight: NotesLineHeight;
  renderKaTeX: boolean;
  showCodeLineNumbers: boolean;
  showPageSummaryBanner: boolean;
  autoScrollOutline: boolean;
  outlineDefaultState: "expanded" | "retracted";
  regenerationTone: RegenerationTone;
}

export const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  displayName: "Scholar",
  notesDepth: "comprehensive",
  flashcardBatchSize: 15,
  quizDifficulty: "moderate",
  preferredModel: "llama-3.3-70b",
  podcastVoiceDuo: "chen-marcus",
  playbackSpeed: 1.0,
  autoGeneratePodcast: false,
  theme: "system",
  accentColor: "slate",
  readingTargetWpm: 200,
};

export const DEFAULT_NOTES_SETTINGS: NotesViewSettings = {
  fontSize: "regular",
  fontFamily: "serif",
  lineHeight: "normal",
  renderKaTeX: true,
  showCodeLineNumbers: true,
  showPageSummaryBanner: true,
  autoScrollOutline: true,
  outlineDefaultState: "expanded",
  regenerationTone: "academic",
};

export interface SettingsContextType {
  settings: GeneralSettings;
  updateSettings: (partial: Partial<GeneralSettings>) => void;
  notesSettings: NotesViewSettings;
  updateNotesSettings: (partial: Partial<NotesViewSettings>) => void;
  resetSettings: () => void;
  // Role & Adaptive Workspace Customization
  userRole: UserRole;
  preferences: WorkspacePreferences;
  /** undefined while the auth user or their profile is still loading. */
  onboardingCompleted: boolean | undefined;
  /** User id the settings were loaded for: undefined = auth not known yet, null = signed out. */
  settingsUserId: string | null | undefined;
  /** Drops in-memory settings (and any legacy locally stored API keys); called on sign-out. */
  clearForSignOut: () => void;
  setUserRole: (role: UserRole) => Promise<void>;
  updatePreferences: (partial: Partial<WorkspacePreferences>) => Promise<void>;
  completeOnboarding: (role: UserRole, prefs?: Partial<WorkspacePreferences>) => Promise<void>;
  resetToRolePreset: (role: UserRole) => Promise<void>;
}
