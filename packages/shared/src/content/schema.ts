// Zod schemas for one lesson file (data-model §1, contracts/lesson-file.md).
//
// Canonical text (Devanagari, IAST, pronunciation, translations, with their source) and our own
// commentary (`meaning`, `note`, `summary`, `prompt`) sit in separate fields, so the app can never
// present interpretation as scripture (constitution, Principle III).
//
// These schemas check one file on its own. Rules that span lessons — order, parts, one ending per
// mantra, each kārikā once, completeness and review for a release — are in validate.ts.
import { z } from "zod";

/** Required text: present and not just whitespace. */
const text = z.string().trim().min(1, "must not be empty");

/** A calendar date. YAML `2027-01-15` arrives from gray-matter as a Date; it's kept as "2027-01-15". */
const isoDate = z
  .union([z.date(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "must be a date like 2027-01-15")])
  .transform((value) => (typeof value === "string" ? value : value.toISOString().slice(0, 10)));

/** "Kārikā 1.1" … "Kārikā 1.29" (chapter 1, the chapter on the Upaniṣad). */
export const KARIKA_REF = /^Kārikā 1\.([1-9]|1[0-9]|2[0-9])$/;
export const KARIKA_COUNT = 29;
export const MANTRA_COUNT = 12;

export const STATES = ["jagrat", "svapna", "sushupti", "turiya"] as const;

export const PhraseSchema = z.strictObject({
  devanagari: text,
  iast: text,
  pronunciation: text,
  meaning: text,
  note: text,
});

export const KarikaSchema = z.strictObject({
  ref: z
    .string()
    .transform((s) => s.normalize("NFC").trim())
    .pipe(z.string().regex(KARIKA_REF, 'must be "Kārikā 1.1" … "Kārikā 1.29"')),
  devanagari: text,
  iast: text,
  pronunciation: text,
  translation: text,
  source: text,
  note: text,
  featured: z.boolean({ error: "must be true or false" }),
});

export const FullMantraSchema = z.strictObject({
  ref: text,
  devanagari: text,
  iast: text,
  pronunciation: text,
  translation: text,
  source: text,
});

export const EndingSchema = z.strictObject({
  fullMantra: FullMantraSchema,
  summary: text,
  state: z.enum(STATES).optional(),
  prompt: text,
});

export const PartSchema = z.strictObject({
  n: z.int().min(1),
  of: z.int().min(1),
  heading: text,
});

export const LessonSchema = z
  .strictObject({
    id: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]*$/, "use letters, digits and hyphens"),
    order: z.int().min(1),
    title: text,
    mantra: z.int().min(1).max(MANTRA_COUNT),
    part: PartSchema.optional(),
    phrases: z.array(PhraseSchema).min(1, "needs at least one phrase"),
    karikas: z.array(KarikaSchema).default([]),
    ending: EndingSchema.optional(),
    reviewedBy: text.optional(),
    reviewedOn: isoDate.optional(),
    /** The optional Markdown body: a longer introduction to the lesson. */
    body: z.string().optional(),
  })
  .superRefine((lesson, ctx) => {
    const { part } = lesson;
    if (part && part.n > part.of) {
      ctx.addIssue({
        code: "custom",
        path: ["part", "n"],
        message: `part ${part.n} of ${part.of} is out of range`,
      });
    }
    const isLastPart = !part || part.n === part.of;
    if (isLastPart && !lesson.ending) {
      ctx.addIssue({
        code: "custom",
        path: ["ending"],
        message: "the last part of a mantra needs an `ending`",
      });
    }
    if (!isLastPart && lesson.ending) {
      ctx.addIssue({
        code: "custom",
        path: ["ending"],
        message: "only the mantra's last part has an `ending`",
      });
    }
    if (!isLastPart && lesson.karikas.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["karikas"],
        message: "kārikās go on the mantra's last part only",
      });
    }
  });

export type Phrase = z.output<typeof PhraseSchema>;
export type Karika = z.output<typeof KarikaSchema>;
export type FullMantra = z.output<typeof FullMantraSchema>;
export type Ending = z.output<typeof EndingSchema>;
export type Part = z.output<typeof PartSchema>;
export type Lesson = z.output<typeof LessonSchema>;
export type State = (typeof STATES)[number];
