import { describe, expect, it } from "vitest";
import type { Lesson } from "../../src/content/schema";
import { validatePath } from "../../src/content/validate";
import { draftPath, fullPath, karika, lesson } from "./fixtures";

const dev = (lessons: Lesson[]) => validatePath(lessons, { release: false });
const release = (lessons: Lesson[]) => validatePath(lessons, { release: true });

/** Replaces the lesson at `order` with the result of `edit`. */
function edited(lessons: Lesson[], order: number, edit: (l: Lesson) => Lesson): Lesson[] {
  return lessons.map((l) => (l.order === order ? edit(l) : l));
}

describe("validatePath — development mode (structure and order)", () => {
  it("accepts the draft Path", () => {
    expect(dev(draftPath())).toEqual({ ok: true, errors: [] });
  });

  it("accepts a complete Path", () => {
    expect(dev(fullPath())).toEqual({ ok: true, errors: [] });
  });

  it("rejects a gap in `order`", () => {
    const lessons = edited(draftPath(), 4, (l) => ({ ...l, order: 5 }));
    const result = dev(lessons);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/order/i);
  });

  it("rejects two lessons with the same `order`", () => {
    const lessons = edited(draftPath(), 3, (l) => ({ ...l, order: 2 }));
    expect(dev(lessons).ok).toBe(false);
  });

  it("rejects two lessons with the same id", () => {
    const lessons = edited(draftPath(), 3, (l) => ({ ...l, id: "L2" }));
    expect(dev(lessons).errors.join("\n")).toMatch(/id/i);
  });

  it("rejects `part.n` out of range for its mantra", () => {
    const lessons = edited(draftPath(), 3, (l) => ({
      ...l,
      part: { n: 4, of: 3, heading: "Out of range" },
    }));
    const result = dev(lessons);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/part/i);
  });

  it("rejects parts whose count disagrees with `of`", () => {
    const lessons = draftPath()
      .filter((l) => l.order !== 3)
      .map((l, i) => ({ ...l, order: i + 1 }));
    expect(dev(lessons).ok).toBe(false);
  });

  it("rejects a mantra taught in several lessons without part numbers", () => {
    const lessons = [
      lesson({ order: 1, mantra: 1, ending: false }),
      lesson({ order: 2, mantra: 1 }),
    ];
    expect(dev(lessons).ok).toBe(false);
  });

  it("rejects two endings for one mantra", () => {
    const lessons = [lesson({ order: 1, mantra: 1 }), lesson({ order: 2, mantra: 1 })];
    const result = dev(lessons);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/ending/i);
  });

  it("rejects mantras out of order", () => {
    const lessons = [lesson({ order: 1, mantra: 2 }), lesson({ order: 2, mantra: 1 })];
    expect(dev(lessons).errors.join("\n")).toMatch(/mantra/i);
  });

  it("rejects a kārikā that appears twice", () => {
    const lessons = edited(fullPath(), 6, (l) => ({ ...l, karikas: [...l.karikas, karika(12)] }));
    const result = dev(lessons);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("Kārikā 1.12");
  });

  it("rejects a mantra whose kārikās have no featured one", () => {
    const lessons = edited(draftPath(), 4, (l) => ({
      ...l,
      karikas: l.karikas.map((k) => ({ ...k, featured: false })),
    }));
    expect(dev(lessons).errors.join("\n")).toMatch(/featured/i);
  });

  it("rejects a mantra whose kārikās have two featured", () => {
    const lessons = edited(draftPath(), 4, (l) => ({
      ...l,
      karikas: l.karikas.map((k, i) => ({ ...k, featured: i < 2 })),
    }));
    expect(dev(lessons).errors.join("\n")).toMatch(/featured/i);
  });

  it("does not require completeness or review", () => {
    expect(dev(draftPath()).ok).toBe(true);
  });
});

describe("validatePath — release mode (also completeness and review)", () => {
  it("accepts a complete, reviewed Path", () => {
    expect(release(fullPath())).toEqual({ ok: true, errors: [] });
  });

  it("rejects the draft Path", () => {
    expect(release(draftPath()).ok).toBe(false);
  });

  it("rejects a Path missing a mantra", () => {
    const lessons = fullPath()
      .filter((l) => l.mantra !== 12)
      .map((l, i) => ({ ...l, order: i + 1 }));
    const result = release(lessons);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/mantra 12/i);
    // The same Path is structurally fine in development.
    expect(dev(lessons).ok).toBe(true);
  });

  it("rejects a Path missing a kārikā", () => {
    const lessons = edited(fullPath(), 6, (l) => ({
      ...l,
      karikas: l.karikas.filter((k) => k.ref !== "Kārikā 1.5"),
    }));
    const result = release(lessons);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("Kārikā 1.5");
    expect(dev(lessons).ok).toBe(true);
  });

  it("rejects a lesson without `reviewedBy`", () => {
    const lessons = edited(fullPath(), 3, ({ reviewedBy: _r, ...l }) => l);
    const result = release(lessons);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/reviewedBy/);
  });

  it("rejects a lesson without `reviewedOn`", () => {
    const lessons = edited(fullPath(), 3, ({ reviewedOn: _r, ...l }) => l);
    expect(release(lessons).errors.join("\n")).toMatch(/reviewedOn/);
  });

  it("rejects any text still marked as a draft, even if reviewed", () => {
    const lessons = edited(fullPath(), 2, (l) => ({
      ...l,
      phrases: [{ ...l.phrases[0]!, note: "DRAFT — not reviewed. Something." }],
    }));
    const result = release(lessons);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/DRAFT/);
  });
});
