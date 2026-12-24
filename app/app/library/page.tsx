import type { Metadata } from "next";
import { TactileDashboard } from "@/features/dashboard/components/TactileDashboard";

export const metadata: Metadata = { title: "Library | Source.io" };

export default function LibraryPage() {
  return <TactileDashboard view="library" />;
}
