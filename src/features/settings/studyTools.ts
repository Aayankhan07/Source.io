import {
  BookOpen,
  FileText,
  GraduationCap,
  Headphones,
  Layers,
  Library,
  ListChecks,
  MessageSquare,
  Microscope,
  Presentation,
  Sliders,
  Smile,
} from "lucide-react";
import type { StudyModeId, UserRole } from "@/types/customization";

/** Role and tool labels shared by onboarding and Settings. */
export const ROLE_ICONS: Record<UserRole, typeof GraduationCap> = {
  undergrad: GraduationCap,
  high_school: BookOpen,
  school_student: Smile,
  scholar: Library,
  researcher: Microscope,
  teacher: Presentation,
  custom: Sliders,
};

export const ROLE_ORDER: UserRole[] = [
  "undergrad",
  "high_school",
  "school_student",
  "scholar",
  "researcher",
  "teacher",
  "custom",
];

export const STUDY_TOOLS: { id: StudyModeId; label: string; desc: string; icon: typeof FileText }[] = [
  { id: "notes", label: "Notes", desc: "Structured notes with references to your source.", icon: FileText },
  { id: "flashcards", label: "Flashcards", desc: "Cards that come back when you are due to review them.", icon: Layers },
  { id: "quiz", label: "Quiz", desc: "Practice questions that explain each answer.", icon: ListChecks },
  { id: "podcast", label: "Podcast", desc: "Two hosts talk through your material, with a transcript.", icon: Headphones },
  { id: "ask", label: "Chat", desc: "Ask questions beside your notes and see the passages used.", icon: MessageSquare },
];

/** Turns a tool on or off. Returns null when that would leave no tools. */
export function toggleTool(enabled: StudyModeId[], id: StudyModeId): StudyModeId[] | null {
  if (!enabled.includes(id)) return [...enabled, id];
  return enabled.length === 1 ? null : enabled.filter((m) => m !== id);
}
