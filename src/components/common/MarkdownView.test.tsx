import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/settings/context/SettingsContext", () => ({
  useSettings: () => ({ notesSettings: { fontSize: "regular", fontFamily: "serif", lineHeight: "normal", renderKaTeX: true } }),
}));
import MarkdownView from "./MarkdownView";

const SOURCE = "--- Slide / Page 2 ---\nDecoherence is the loss of a qubit's quantum state through interaction with its environment.";

describe("MarkdownView page references", () => {
  it("opens the passage when the source supports the reference, without showing <cite> tags", () => {
    const { container } = render(
      <MarkdownView sourceText={SOURCE}>
        {'Decoherence makes a qubit lose its quantum state <cite page="2" para="1">[p. 2, ¶1]</cite>.'}
      </MarkdownView>,
    );
    expect(container.textContent).not.toContain("cite");
    fireEvent.click(screen.getByRole("button", { name: /Show page 2/ }));
    expect(screen.getByRole("dialog", { name: "Page 2 of your source" })).toHaveTextContent("Decoherence is the loss");
  });

  it("keeps references the source does not support as plain text", () => {
    const { container } = render(
      <MarkdownView sourceText={SOURCE}>{"Photosynthesis stores light energy [p. 2, ¶4]. Chlorophyll absorbs blue light [p. 90]."}</MarkdownView>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(container.querySelectorAll(".citation-plain")).toHaveLength(2);
    expect(container.querySelector(".citation-chip")).toBeNull();
  });

  it("renders a reference once inside loose lists and tables", () => {
    render(
      <MarkdownView sourceText={SOURCE}>
        {"- Decoherence loses quantum state [p. 2]\n\n- Other\n\n| A |\n| - |\n| Decoherence loses quantum state [p. 2] |"}
      </MarkdownView>,
    );
    expect(screen.getAllByRole("button", { name: /Show page 2/ })).toHaveLength(2);
  });

  it("lets a parent set the text size", () => {
    const { container } = render(<MarkdownView fontSize="inherit">Question?</MarkdownView>);
    expect((container.firstChild as HTMLElement).className).not.toMatch(/text-(sm|base|lg)\b/);
  });
});
