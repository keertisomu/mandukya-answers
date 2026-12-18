import { describe, expect, it } from "vitest";
import { buildLessons, toTextBlocks } from "../../src/content/built";
import { draftPath } from "./fixtures";

describe("toTextBlocks", () => {
  it("returns no blocks for missing or blank text", () => {
    expect(toTextBlocks(undefined)).toEqual([]);
    expect(toTextBlocks("  \n\n ")).toEqual([]);
  });

  it("joins wrapped lines and splits paragraphs on blank lines", () => {
    expect(toTextBlocks("You are not the dreamer.\nNot the waker.\n\nThe fourth.\n")).toEqual([
      { type: "p", spans: [{ text: "You are not the dreamer. Not the waker." }] },
      { type: "p", spans: [{ text: "The fourth." }] },
    ]);
  });

  it("marks *emphasis* and _emphasis_", () => {
    expect(toTextBlocks("Called *turīya*, the _fourth_.")).toEqual([
      {
        type: "p",
        spans: [
          { text: "Called " },
          { text: "turīya", em: true },
          { text: ", the " },
          { text: "fourth", em: true },
          { text: "." },
        ],
      },
    ]);
  });

  it("leaves lone asterisks alone and drops heading marks", () => {
    expect(toTextBlocks("## About\n2 * 3 * 4")).toEqual([
      { type: "p", spans: [{ text: "About 2 * 3 * 4" }] },
    ]);
  });
});

describe("buildLessons", () => {
  it("orders lessons and turns commentary into text blocks, leaving canonical text alone", () => {
    const shuffled = [...draftPath()].reverse();
    const built = buildLessons(shuffled);
    expect(built.map((l) => l.order)).toEqual([1, 2, 3, 4]);
    const last = built[3]!;
    expect(last.phrases[0]!.note).toEqual([
      { type: "p", spans: [{ text: "A note in our own words." }] },
    ]);
    expect(last.phrases[0]!.devanagari).toBe("ॐ");
    expect(last.karikas[0]!.note[0]!.type).toBe("p");
    expect(last.karikas[0]!.translation).toBe("A translation.");
    expect(last.ending!.summary[0]!.spans[0]!.text).toBe("A few plain sentences.");
    expect(last.intro).toEqual([]);
  });
});
