import { describe, expect, it } from "@jest/globals";
import {
  contentVersion,
  getLesson,
  getLessonByOrder,
  getLessons,
  lessonCount,
} from "@/content/path";

// These tests hold for any valid content, drafts or reviewed lessons alike.
describe("content access", () => {
  it("lists every lesson in Path order", () => {
    const lessons = getLessons();
    expect(lessons.length).toBeGreaterThan(0);
    expect(lessonCount()).toBe(lessons.length);
    expect(lessons.map((l) => l.order)).toEqual(lessons.map((_, i) => i + 1));
  });

  it("finds a lesson by id and by order", () => {
    for (const lesson of getLessons()) {
      expect(getLesson(lesson.id)).toBe(lesson);
      expect(getLessonByOrder(lesson.order)).toBe(lesson);
    }
  });

  it("returns undefined for lessons that don't exist", () => {
    expect(getLesson("no-such-lesson")).toBeUndefined();
    expect(getLessonByOrder(0)).toBeUndefined();
    expect(getLessonByOrder(lessonCount() + 1)).toBeUndefined();
  });

  it("carries commentary as text blocks and a content version", () => {
    const first = getLessonByOrder(1)!;
    expect(first.phrases[0]!.note[0]!.type).toBe("p");
    expect(contentVersion()).toMatch(/^[0-9a-f]{12}$/);
  });
});
