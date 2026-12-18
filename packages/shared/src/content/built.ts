// The shape of the bundled lesson file the app reads (apps/mobile/src/content/generated/path.json),
// and the step that produces it from parsed lessons.
//
// Our own commentary (phrase and kārikā notes, the summary and the optional Markdown body) becomes
// simple text blocks, so the app renders it with its own components: no WebView and no Markdown
// parser at runtime (research R3). Canonical text is passed through untouched.
import type { Ending, Karika, Lesson, Phrase } from "./schema";

export type TextSpan = { text: string; em?: true };
export type TextBlock = { type: "p"; spans: TextSpan[] };

export type BuiltPhrase = Omit<Phrase, "note"> & { note: TextBlock[] };
export type BuiltKarika = Omit<Karika, "note"> & { note: TextBlock[] };
export type BuiltEnding = Omit<Ending, "summary"> & { summary: TextBlock[] };
export type BuiltLesson = Omit<Lesson, "phrases" | "karikas" | "ending" | "body"> & {
  phrases: BuiltPhrase[];
  karikas: BuiltKarika[];
  ending?: BuiltEnding;
  /** The Markdown body, if any: a longer introduction. Empty when the file has none. */
  intro: TextBlock[];
};

export type ContentMode = "development" | "release";

export type BuiltPath = {
  pathId: "mandukya";
  /** A hash of the lessons, so stored progress can tell which content it was made against. */
  contentVersion: string;
  mode: ContentMode;
  lessons: BuiltLesson[];
};

/**
 * Turns a little Markdown into paragraphs of text spans. Supported: paragraphs (separated by a
 * blank line) and *emphasis* or _emphasis_. Single line breaks, as YAML folded text and wrapped
 * Markdown produce, join into spaces. Heading marks (`#`) are dropped, keeping the words.
 */
export function toTextBlocks(markdown: string | undefined): TextBlock[] {
  if (!markdown) return [];
  return markdown
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((para) =>
      para
        .split("\n")
        .map((line) => line.replace(/^\s*#{1,6}\s+/, "").trim())
        .filter(Boolean)
        .join(" "),
    )
    .filter(Boolean)
    .map((para) => ({ type: "p" as const, spans: toSpans(para) }));
}

function toSpans(para: string): TextSpan[] {
  const spans: TextSpan[] = [];
  // *text* or _text_, not touching whitespace inside the marks (so "2 * 3 * 4" stays plain).
  const emphasis = /(\*|_)(?!\s)(.+?)(?<!\s)\1/g;
  let last = 0;
  for (const match of para.matchAll(emphasis)) {
    if (match.index > last) spans.push({ text: para.slice(last, match.index) });
    spans.push({ text: match[2]!, em: true });
    last = match.index + match[0].length;
  }
  if (last < para.length) spans.push({ text: para.slice(last) });
  return spans;
}

/** Converts parsed lessons to the bundled form, in Path order. */
export function buildLessons(lessons: Lesson[]): BuiltLesson[] {
  return [...lessons]
    .sort((a, b) => a.order - b.order)
    .map(({ body, phrases, karikas, ending, ...rest }) => ({
      ...rest,
      phrases: phrases.map((p) => ({ ...p, note: toTextBlocks(p.note) })),
      karikas: karikas.map((k) => ({ ...k, note: toTextBlocks(k.note) })),
      ...(ending ? { ending: { ...ending, summary: toTextBlocks(ending.summary) } } : {}),
      intro: toTextBlocks(body),
    }));
}
