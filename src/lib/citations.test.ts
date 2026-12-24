import { describe, expect, it } from "vitest";
import { citedPage, matchCitation, splitSourcePages, stripCiteTags } from "./citations";

const RAW = `--- Slide / Page 1 ---
Contents and preface.

--- Slide / Page 2 ---
Qubits hold a combination of 0 and 1.
Decoherence is the loss of a qubit's quantum state through interaction with its environment. Designs run near 0.015 kelvin.

--- Slide / Page 3 ---
`;
const pages = splitSourcePages(RAW);

describe("source pages", () => {
  it("splits on page markers and drops empty pages", () => {
    expect([...pages.keys()]).toEqual([1, 2]);
    expect(splitSourcePages("Pasted text with no pages").size).toBe(0);
    expect(splitSourcePages(null).size).toBe(0);
  });

  it.each([
    ["[p. 14, ¶3]", 14],
    ["[Page 4]", 4],
    ["[1, p. 7]", 7],
    ["(Smith, 2020, p. 31)", 31],
    ["[§3.4]", null],
  ])("reads the page from %s", (ref, page) => expect(citedPage(ref)).toBe(page));
});

describe("matchCitation", () => {
  it("finds the supporting sentence on the cited page", () => {
    const m = matchCitation(pages, "[p. 2, ¶1]", "Decoherence: noise from the environment makes qubits lose their quantum state.");
    expect(m?.page).toBe(2);
    expect(m?.passage).toBe("Decoherence is the loss of a qubit's quantum state through interaction with its environment.");
    expect(m?.after).toContain("0.015 kelvin.");
  });

  it("refuses a page that does not exist or says something else", () => {
    expect(matchCitation(pages, "[p. 40]", "Decoherence destroys quantum state")).toBeNull();
    expect(matchCitation(pages, "[p. 1]", "Decoherence destroys quantum state")).toBeNull();
    expect(matchCitation(pages, "[p. 2]", "Photosynthesis converts light into chemical energy")).toBeNull();
    expect(matchCitation(pages, "[p. 2]", "")).toBeNull();
  });
});

describe("stripCiteTags", () => {
  it("removes complete and half-streamed tags but keeps the reference", () => {
    expect(stripCiteTags('Noise <cite page="2" para="1">[p. 2, ¶1]</cite>.')).toBe("Noise [p. 2, ¶1].");
    expect(stripCiteTags('Noise <cite page="2')).toBe("Noise ");
    expect(stripCiteTags("a < b")).toBe("a < b");
  });
});
