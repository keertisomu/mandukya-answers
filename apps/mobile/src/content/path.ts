// Access to the bundled lessons. `generated/path.json` is written by `pnpm content:build` from
// content/path/mandukya/*.md, already validated (research R3); it isn't committed.
import type { BuiltLesson, BuiltPath } from "@turiya/shared";
import data from "./generated/path.json";

const path = data as unknown as BuiltPath;
const lessons: readonly BuiltLesson[] = [...path.lessons].sort((a, b) => a.order - b.order);
const byId = new Map(lessons.map((l) => [l.id, l]));

/** Every lesson, in Path order. */
export function getLessons(): readonly BuiltLesson[] {
  return lessons;
}

export function getLesson(id: string): BuiltLesson | undefined {
  return byId.get(id);
}

/** The lesson at position `n` in the Path, counting from 1. */
export function getLessonByOrder(n: number): BuiltLesson | undefined {
  return lessons[n - 1];
}

export function lessonCount(): number {
  return lessons.length;
}

/** Identifies the bundled content, so stored progress can record which version it met. */
export function contentVersion(): string {
  return path.contentVersion;
}

/** "development" while draft lessons are bundled; "release" for store builds. */
export function contentMode(): BuiltPath["mode"] {
  return path.mode;
}
