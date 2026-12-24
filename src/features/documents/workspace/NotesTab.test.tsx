import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { DocumentRow } from "@/features/documents/types";

vi.mock("@/components/common/MarkdownView", () => ({
  default: ({ children }: { children: string }) => <div data-testid="markdown-view">{children}</div>,
}));
vi.mock("@/features/documents/components/AskPanel", () => ({
  AskPanel: () => <div data-testid="ask-panel" />,
}));
vi.mock("@/features/documents/components/WorkspaceOutline", () => ({
  default: () => <div data-testid="outline" />,
}));
vi.mock("@/features/documents/components/NotesSettingsPopover", () => ({ default: () => null }));
vi.mock("@/components/common/AiFeedbackButtons", () => ({ AiFeedbackButtons: () => null }));
vi.mock("@/components/ui/resizable", () => ({
  ResizablePanelGroup: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  ResizablePanel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  ResizableHandle: () => null,
}));
const modes = vi.hoisted(() => ({ enabled: ["notes", "flashcards", "quiz", "podcast", "ask"] }));
vi.mock("@/features/settings/context/SettingsContext", () => ({
  useSettings: () => ({
    preferences: { enabledModes: modes.enabled },
    settings: { readingTargetWpm: 200, preferredModel: "llama-3.3-70b" },
    notesSettings: { showPageSummaryBanner: true },
  }),
}));
vi.mock("@/features/documents/context/AppShellContext", () => ({
  useAppShell: () => ({ setCopilotOpen: () => {} }),
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: () => {} }) }));

import { NotesTab } from "./NotesTab";

const doc: DocumentRow = {
  id: "doc-1",
  title: "Photosynthesis",
  source_type: "text",
  status: "ready",
  error_code: null,
  created_at: "2026-11-01T00:00:00Z",
};

function mockViewport(desktop: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: desktop,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

const originalMatchMedia = window.matchMedia;
afterEach(() => {
  window.matchMedia = originalMatchMedia;
  modes.enabled = ["notes", "flashcards", "quiz", "podcast", "ask"];
});

function renderNotes(overrides: Partial<React.ComponentProps<typeof NotesTab>> = {}) {
  return render(
    <NotesTab
      doc={doc}
      note={{ id: "n1", document_id: "doc-1", markdown: "# Light reactions\n\nText." }}
      assetsLoading={false}
      streaming={false}
      progress={null}
      incomplete={null}
      onGenerate={() => {}}
      onRequestDelete={() => {}}
      headings={[{ id: "light-reactions", text: "Light reactions", level: 1 }]}
      {...overrides}
    />,
  );
}

describe("NotesTab", () => {
  it("shows notes, outline and chat side by side on desktop", () => {
    mockViewport(true);
    renderNotes();
    expect(screen.getAllByTestId("markdown-view")).toHaveLength(1);
    expect(screen.getAllByTestId("ask-panel")).toHaveLength(1);
    expect(screen.getAllByTestId("outline")).toHaveLength(1);
  });

  it("keeps chat in a sheet on mobile until it is asked for", () => {
    mockViewport(false);
    renderNotes();
    expect(screen.getAllByTestId("markdown-view")).toHaveLength(1);
    expect(screen.queryByTestId("ask-panel")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    expect(screen.getAllByTestId("ask-panel")).toHaveLength(1);
  });

  it.each([
    ["desktop", true],
    ["mobile", false],
  ])("hides chat on %s when it is switched off in Settings", (_label, desktop) => {
    modes.enabled = ["notes", "flashcards", "quiz", "podcast"];
    mockViewport(desktop);
    renderNotes();
    expect(screen.queryByTestId("ask-panel")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ask/ })).not.toBeInTheDocument();
  });

  it("gives the mobile view the same actions as desktop", () => {
    mockViewport(false);
    renderNotes();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Export PDF/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Regenerate" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    expect(screen.getByRole("button", { name: "Delete document" })).toBeInTheDocument();
  });

  it("asks before regenerating, because the current notes are replaced", () => {
    const onGenerate = vi.fn();
    renderNotes({ onGenerate });
    fireEvent.click(screen.getByRole("button", { name: "Regenerate" }));
    expect(onGenerate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Regenerate notes" }));
    expect(onGenerate).toHaveBeenCalledWith({ force: true });
  });

  it("shows section progress while generating and a continue action when paused", () => {
    mockViewport(false);
    const { rerender } = renderNotes({ note: null, streaming: true, progress: { section: 2, total: 5, cached: false } });
    expect(screen.getAllByText("Generating notes… Section 2 of 5").length).toBeGreaterThan(0);

    const onGenerate = vi.fn();
    rerender(
      <NotesTab
        doc={doc}
        note={{ id: "draft", document_id: "doc-1", markdown: "# Part" }}
        assetsLoading={false}
        streaming={false}
        progress={null}
        incomplete="Paused after 2 of 5 sections."
        onGenerate={onGenerate}
        onRequestDelete={() => {}}
        headings={[]}
      />,
    );
    screen.getByRole("button", { name: /Continue generating/ }).click();
    expect(onGenerate).toHaveBeenCalledWith();
  });

  it("shows the processing state on mobile", () => {
    mockViewport(false);
    renderNotes({ note: null, doc: { ...doc, status: "processing" } });
    expect(screen.getByText("Reading your source…")).toBeInTheDocument();
  });
});
