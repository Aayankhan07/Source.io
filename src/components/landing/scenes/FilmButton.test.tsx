import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FilmButton } from "./FilmButton";

describe("FilmButton", () => {
  it("loads the film only when opened", () => {
    render(<FilmButton />);
    expect(document.querySelector("video")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /watch the 20-second film/i }));

    expect(screen.getByRole("dialog", { name: /source\.io in 20 seconds/i })).toBeInTheDocument();
    expect(document.querySelector("video")).toHaveAttribute("src", "/videos/brag.mp4");
  });
});
