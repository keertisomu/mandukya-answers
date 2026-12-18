// Whole-Path checks (data-model §1, "Build checks"). Each lesson is first parsed on its own with
// LessonSchema; these rules need every lesson at once.
//
// - Development mode: structure and order, so the app can be built from a partial set of drafts.
// - Release mode: also completeness (mantras 1–12, kārikās 1.1–1.29) and review (`reviewedBy`,
//   `reviewedOn`, and no text still marked DRAFT), so unreviewed lessons can never ship.
import { KARIKA_COUNT, MANTRA_COUNT, type Lesson } from "./schema";

export type ValidateOptions = { release?: boolean };
export type ValidationResult = { ok: boolean; errors: string[] };

/** The marker draft lessons carry in every piece of our own commentary. */
export const DRAFT_MARKER = "DRAFT";

const label = (l: Lesson) => `lesson "${l.id}" (order ${l.order})`;

export function validatePath(lessons: Lesson[], options: ValidateOptions = {}): ValidationResult {
  const errors: string[] = [];
  const sorted = [...lessons].sort((a, b) => a.order - b.order);

  checkIds(sorted, errors);
  checkOrder(sorted, errors);
  checkMantraSequence(sorted, errors);
  for (const [mantra, group] of groupByMantra(sorted)) {
    checkParts(mantra, group, errors);
    checkEnding(mantra, group, errors);
    checkFeatured(mantra, group, errors);
  }
  checkKarikasOnce(sorted, errors);

  if (options.release) {
    checkAllMantras(sorted, errors);
    checkAllKarikas(sorted, errors);
    checkReviewed(sorted, errors);
    checkNoDrafts(sorted, errors);
  }

  return { ok: errors.length === 0, errors };
}

function checkIds(lessons: Lesson[], errors: string[]) {
  const seen = new Set<string>();
  for (const l of lessons) {
    if (seen.has(l.id)) errors.push(`id "${l.id}" is used by more than one lesson`);
    seen.add(l.id);
  }
}

function checkOrder(lessons: Lesson[], errors: string[]) {
  lessons.forEach((l, i) => {
    const expected = i + 1;
    if (l.order !== expected) {
      errors.push(
        `${label(l)}: expected order ${expected} — \`order\` must run 1…${lessons.length} with no gaps or repeats`,
      );
    }
  });
}

function checkMantraSequence(lessons: Lesson[], errors: string[]) {
  for (let i = 1; i < lessons.length; i++) {
    const prev = lessons[i - 1]!;
    const curr = lessons[i]!;
    if (curr.mantra < prev.mantra) {
      errors.push(`${label(curr)}: mantra ${curr.mantra} comes after mantra ${prev.mantra}`);
    }
  }
}

function groupByMantra(lessons: Lesson[]): Map<number, Lesson[]> {
  const groups = new Map<number, Lesson[]>();
  for (const l of lessons) groups.set(l.mantra, [...(groups.get(l.mantra) ?? []), l]);
  return groups;
}

/** A mantra in several lessons numbers its parts 1…of, in order, with one shared `of`. */
function checkParts(mantra: number, group: Lesson[], errors: string[]) {
  if (group.length === 1) {
    const part = group[0]!.part;
    if (part && (part.n !== 1 || part.of !== 1)) {
      errors.push(
        `mantra ${mantra}: has one lesson, but it is marked part ${part.n} of ${part.of}`,
      );
    }
    return;
  }
  group.forEach((l, i) => {
    if (!l.part) {
      errors.push(
        `${label(l)}: mantra ${mantra} spans ${group.length} lessons, so it needs a \`part\``,
      );
    } else if (l.part.n !== i + 1 || l.part.of !== group.length) {
      errors.push(
        `${label(l)}: is part ${l.part.n} of ${l.part.of}, but mantra ${mantra} has ${group.length} lessons, so it should be part ${i + 1} of ${group.length}`,
      );
    }
  });
}

function checkEnding(mantra: number, group: Lesson[], errors: string[]) {
  const withEnding = group.filter((l) => l.ending);
  if (withEnding.length !== 1) {
    errors.push(
      `mantra ${mantra}: needs exactly one ending, found ${withEnding.length}` +
        (withEnding.length ? ` (${withEnding.map((l) => l.id).join(", ")})` : ""),
    );
  } else if (withEnding[0] !== group[group.length - 1]) {
    errors.push(`mantra ${mantra}: the ending must be on its last lesson`);
  }
}

function checkFeatured(mantra: number, group: Lesson[], errors: string[]) {
  const karikas = group.flatMap((l) => l.karikas);
  if (karikas.length === 0) return;
  const featured = karikas.filter((k) => k.featured);
  if (featured.length !== 1) {
    errors.push(
      `mantra ${mantra}: exactly one kārikā must be featured, found ${featured.length}` +
        (featured.length ? ` (${featured.map((k) => k.ref).join(", ")})` : ""),
    );
  }
}

function checkKarikasOnce(lessons: Lesson[], errors: string[]) {
  const where = new Map<string, string[]>();
  for (const l of lessons) {
    for (const k of l.karikas) where.set(k.ref, [...(where.get(k.ref) ?? []), l.id]);
  }
  for (const [ref, ids] of where) {
    if (ids.length > 1)
      errors.push(`${ref} appears ${ids.length} times (lessons ${ids.join(", ")})`);
  }
}

function checkAllMantras(lessons: Lesson[], errors: string[]) {
  const present = new Set(lessons.map((l) => l.mantra));
  for (let m = 1; m <= MANTRA_COUNT; m++) {
    if (!present.has(m)) errors.push(`release: mantra ${m} has no lesson`);
  }
}

function checkAllKarikas(lessons: Lesson[], errors: string[]) {
  const present = new Set(lessons.flatMap((l) => l.karikas.map((k) => k.ref)));
  for (let n = 1; n <= KARIKA_COUNT; n++) {
    const ref = `Kārikā 1.${n}`;
    if (!present.has(ref)) errors.push(`release: ${ref} is missing`);
  }
}

function checkReviewed(lessons: Lesson[], errors: string[]) {
  for (const l of lessons) {
    if (!l.reviewedBy) errors.push(`release: ${label(l)} has no \`reviewedBy\``);
    if (!l.reviewedOn) errors.push(`release: ${label(l)} has no \`reviewedOn\``);
  }
}

/** Belt and braces: a reviewer's name alone must not let draft text through. */
function checkNoDrafts(lessons: Lesson[], errors: string[]) {
  for (const l of lessons) {
    const fields = findText(l, DRAFT_MARKER);
    if (fields.length) {
      errors.push(`release: ${label(l)} still has ${DRAFT_MARKER} text in ${fields.join(", ")}`);
    }
  }
}

/** Dotted paths of every string inside `value` that contains `needle`. */
function findText(value: unknown, needle: string, path = ""): string[] {
  if (typeof value === "string") return value.includes(needle) ? [path] : [];
  if (Array.isArray(value)) return value.flatMap((v, i) => findText(v, needle, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) =>
      findText(v, needle, path ? `${path}.${k}` : k),
    );
  }
  return [];
}
