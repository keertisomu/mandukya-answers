import { describe, expect, it } from "vitest";
import { LessonSchema } from "../../src/content/schema";
import { ending, karika, rawMantra7Part1 } from "./fixtures";

/** The dotted paths of every issue Zod reports, e.g. "phrases.0.pronunciation". */
function issuePaths(input: unknown): string[] {
  const result = LessonSchema.safeParse(input);
  if (result.success) return [];
  return result.error.issues.map((issue) => issue.path.join("."));
}

describe("LessonSchema — a single lesson file", () => {
  it("accepts mantra 7, part 1, from the contract example", () => {
    const result = LessonSchema.safeParse(rawMantra7Part1());
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.id).toBe("07");
    expect(result.data.part).toEqual({ n: 1, of: 3, heading: "Not the knower" });
    expect(result.data.phrases).toHaveLength(2);
    expect(result.data.karikas).toEqual([]);
    // YAML dates come through gray-matter as Date objects; they are kept as plain dates.
    expect(result.data.reviewedOn).toBe("2027-01-15");
  });

  it("rejects a phrase with no pronunciation", () => {
    const raw = rawMantra7Part1();
    const phrases = raw.phrases as Record<string, unknown>[];
    delete phrases[1]!.pronunciation;
    expect(issuePaths(raw)).toContain("phrases.1.pronunciation");
  });

  it("rejects an empty pronunciation", () => {
    const raw = rawMantra7Part1();
    (raw.phrases as Record<string, unknown>[])[0]!.pronunciation = "  ";
    expect(issuePaths(raw)).toContain("phrases.0.pronunciation");
  });

  it("rejects kārikās on a part that isn't the mantra's last", () => {
    const raw = { ...rawMantra7Part1(), karikas: [karika(10, true)] };
    expect(issuePaths(raw)).toContain("karikas");
  });

  it("rejects an ending on a part that isn't the mantra's last", () => {
    const raw = { ...rawMantra7Part1(), ending: ending(7) };
    expect(issuePaths(raw)).toContain("ending");
  });

  it("requires an ending on the mantra's last part", () => {
    const raw = { ...rawMantra7Part1(), id: "09", part: { n: 3, of: 3, heading: "What it is" } };
    expect(issuePaths(raw)).toContain("ending");
    expect(issuePaths({ ...raw, ending: ending(7) })).toEqual([]);
  });

  it("requires an ending on a mantra taught in a single lesson", () => {
    const { part: _part, ...raw } = rawMantra7Part1();
    expect(issuePaths(raw)).toContain("ending");
  });

  it("rejects a kārikā without `featured`", () => {
    const { featured: _featured, ...unmarked } = karika(11);
    const raw = {
      ...rawMantra7Part1(),
      part: { n: 3, of: 3, heading: "What it is" },
      karikas: [karika(10, true), unmarked],
      ending: ending(7),
    };
    expect(issuePaths(raw)).toContain("karikas.1.featured");
  });

  it("rejects a kārikā reference outside 1.1–1.29", () => {
    const raw = {
      ...rawMantra7Part1(),
      part: { n: 3, of: 3, heading: "What it is" },
      karikas: [{ ...karika(10, true), ref: "Kārikā 1.30" }],
      ending: ending(7),
    };
    expect(issuePaths(raw)).toContain("karikas.0.ref");
  });

  it.each([0, 13, 7.5, -1, "7"])("rejects mantra %s", (mantra) => {
    expect(issuePaths({ ...rawMantra7Part1(), mantra })).toContain("mantra");
  });

  it("rejects a part number beyond the number of parts", () => {
    const raw = { ...rawMantra7Part1(), part: { n: 4, of: 3, heading: "Too far" } };
    expect(issuePaths(raw)).toContain("part.n");
  });

  it("rejects an unknown ending state", () => {
    const raw = {
      ...rawMantra7Part1(),
      part: { n: 3, of: 3, heading: "What it is" },
      ending: { ...ending(7), state: "dreaming" },
    };
    expect(issuePaths(raw)).toContain("ending.state");
  });

  it("rejects misspelt fields rather than ignoring them", () => {
    const raw = { ...rawMantra7Part1(), reveiwedBy: "Someone" };
    expect(LessonSchema.safeParse(raw).success).toBe(false);
  });
});
