import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const { metrics } = vi.hoisted(() => ({ metrics: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/app" }));
vi.mock("@/features/settings/hooks/useDailyQuotaMetrics", () => ({ useDailyQuotaMetrics: metrics }));

import { DailyQuotaPill } from "./DailyQuotaPill";

const free = {
  usageStats: { total: 5, limit: 25, chat: 2, notes: 1, derivatives: 1, podcast: 1, transcribe: 0 },
  usageCount: 5,
  dailyLimit: 25,
  remaining: 20,
  percentAllowanceRemaining: 80,
  transcriptionUsesPlan: false,
  pillText: "80% limit left",
  glowClasses: "",
  hasByok: false,
  activeByokProvider: null,
  byokLast4: null,
  timeUntilReset: "3 hours 0 minutes",
};
const own = { ...free, hasByok: true, activeByokProvider: "Groq", byokLast4: "1234", pillText: "Your Groq key" };

const open = () => {
  render(<DailyQuotaPill />);
  fireEvent.click(screen.getByRole("button", { name: /AI usage/ }));
};

describe("DailyQuotaPill", () => {
  beforeEach(() => metrics.mockReset());

  it("shows the plan's remaining actions and every kind of activity without a key", () => {
    metrics.mockReturnValue(free);
    open();
    expect(screen.getByText("20 of 25")).toBeInTheDocument();
    for (const label of ["Questions", "Notes", "Quizzes", "Podcasts", "Recordings"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.queryByText("Operational")).not.toBeInTheDocument();
  });

  it("shows no daily limit and no count left with the user's own key", () => {
    metrics.mockReturnValue(own);
    open();
    expect(screen.getByText("No daily limit")).toBeInTheDocument();
    expect(screen.queryByText(/of 25/)).not.toBeInTheDocument();
  });

  it("tells Gemini-only users that recordings still use daily actions", () => {
    metrics.mockReturnValue({ ...own, activeByokProvider: "Google Gemini", transcriptionUsesPlan: true });
    open();
    expect(screen.getByText(/Transcribing recordings still uses daily actions: 20 of 25 left/)).toBeInTheDocument();
  });
});
