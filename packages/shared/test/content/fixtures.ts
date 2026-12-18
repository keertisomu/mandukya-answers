// Builders for lesson objects used by the content tests.
//
// `rawMantra7Part1` mirrors the contract example (contracts/lesson-file.md) as gray-matter would
// hand it over: YAML dates arrive as Date objects. The other builders produce already-parsed
// `Lesson` values for whole-Path tests, so a test can bend one rule at a time.
import type { Ending, Karika, Lesson, Phrase } from "../../src/content/schema";

export function rawMantra7Part1(): Record<string, unknown> {
  return {
    id: "07",
    order: 7,
    title: "Not the knower",
    mantra: 7,
    part: { n: 1, of: 3, heading: "Not the knower" },
    phrases: [
      {
        devanagari: "नान्तःप्रज्ञं",
        iast: "nāntaḥprajñam",
        pronunciation: "naan-tah-prag-yam",
        meaning: "not aware of the inner world",
        note: "You are not the dreamer. The one who lives in a dream world is not\nwhat you most deeply are.\n",
      },
      {
        devanagari: "न बहिष्प्रज्ञं",
        iast: "na bahiṣprajñam",
        pronunciation: "na ba-hish-prag-yam",
        meaning: "not aware of the outer world",
        note: "You are not the waker either — the one busy with the world of objects.\n",
      },
    ],
    reviewedBy: "Name of reviewer",
    reviewedOn: new Date("2027-01-15T00:00:00Z"),
  };
}

export function phrase(overrides: Partial<Phrase> = {}): Phrase {
  return {
    devanagari: "ॐ",
    iast: "om",
    pronunciation: "om",
    meaning: "the sacred syllable",
    note: "A note in our own words.",
    ...overrides,
  };
}

export function karika(n: number, featured = false): Karika {
  return {
    ref: `Kārikā 1.${n}`,
    devanagari: "॥",
    iast: "…",
    pronunciation: "…",
    translation: "A translation.",
    source: "Translator, title, year — licence",
    note: "What Gauḍapāda adds.",
    featured,
  };
}

export function ending(mantra: number): Ending {
  return {
    fullMantra: {
      ref: `Māṇḍūkya ${mantra}`,
      devanagari: "॥",
      iast: "…",
      pronunciation: "…",
      translation: "A translation.",
      source: "Translator, title, year — licence",
    },
    summary: "A few plain sentences.",
    prompt: "A small reflection for the day.",
  };
}

type LessonInit = {
  order: number;
  mantra: number;
  part?: { n: number; of: number };
  karikas?: number[]; // kārikā numbers in chapter 1; the first is featured
  ending?: boolean;
  reviewed?: boolean;
};

export function lesson(init: LessonInit): Lesson {
  const isLast = !init.part || init.part.n === init.part.of;
  const refs = init.karikas ?? [];
  return {
    id: `L${init.order}`,
    order: init.order,
    title: `Lesson ${init.order}`,
    mantra: init.mantra,
    ...(init.part ? { part: { ...init.part, heading: `Part ${init.part.n}` } } : {}),
    phrases: [phrase()],
    karikas: refs.map((n, i) => karika(n, i === 0)),
    ...((init.ending ?? isLast) ? { ending: ending(init.mantra) } : {}),
    ...((init.reviewed ?? true) ? { reviewedBy: "A reviewer", reviewedOn: "2027-01-15" } : {}),
  };
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/**
 * A complete, release-ready Path: mantras 1–12 with mantra 7 in three parts (14 lessons), and
 * kārikās 1.1–1.9 on mantra 6, 1.10–1.18 on mantra 7, 1.19–1.23 on 11 and 1.24–1.29 on 12.
 */
export function fullPath(): Lesson[] {
  const lessons: Lesson[] = [];
  let order = 1;
  for (let mantra = 1; mantra <= 12; mantra++) {
    const karikas =
      mantra === 6
        ? range(1, 9)
        : mantra === 11
          ? range(19, 23)
          : mantra === 12
            ? range(24, 29)
            : undefined;
    if (mantra === 7) {
      lessons.push(lesson({ order: order++, mantra, part: { n: 1, of: 3 } }));
      lessons.push(lesson({ order: order++, mantra, part: { n: 2, of: 3 } }));
      lessons.push(
        lesson({ order: order++, mantra, part: { n: 3, of: 3 }, karikas: range(10, 18) }),
      );
    } else {
      lessons.push(lesson({ order: order++, mantra, ...(karikas ? { karikas } : {}) }));
    }
  }
  return lessons;
}

/** A small Path like the development drafts: mantra 1, then mantra 7 in three parts. */
export function draftPath(): Lesson[] {
  return [
    lesson({ order: 1, mantra: 1, reviewed: false }),
    lesson({ order: 2, mantra: 7, part: { n: 1, of: 3 }, reviewed: false }),
    lesson({ order: 3, mantra: 7, part: { n: 2, of: 3 }, reviewed: false }),
    lesson({
      order: 4,
      mantra: 7,
      part: { n: 3, of: 3 },
      karikas: range(10, 18),
      reviewed: false,
    }),
  ];
}
