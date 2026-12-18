// Content build (research R3, contracts/lesson-file.md).
//
//   pnpm content:build            validate, then write apps/mobile/src/content/generated/path.json
//   pnpm content:check            validate only
//   pnpm content:check --release  validate for a release: also completeness and review
//
// Release mode is also on when CONTENT_MODE=release (set by the EAS production profile), so a
// store build can never bundle draft or unreviewed lessons.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import matter from "gray-matter";
import { buildLessons, type BuiltPath, type ContentMode } from "../src/content/built";
import { LessonSchema, type Lesson } from "../src/content/schema";
import { validatePath } from "../src/content/validate";

const repoRoot = resolve(import.meta.dirname, "../../..");
const contentDir = join(repoRoot, "content/path/mandukya");
const outFile = join(repoRoot, "apps/mobile/src/content/generated/path.json");

type Args = { check: boolean; mode: ContentMode };

function parseArgs(argv: string[]): Args {
  const known = new Set(["--check", "--release"]);
  const unknown = argv.filter((a) => a !== "--" && !known.has(a));
  if (unknown.length) {
    fail([`unknown option(s): ${unknown.join(" ")} — use --check and/or --release`]);
  }
  const release = argv.includes("--release") || process.env.CONTENT_MODE === "release";
  return { check: argv.includes("--check"), mode: release ? "release" : "development" };
}

function fail(errors: string[]): never {
  console.error(
    `✗ Content check failed (${errors.length} problem${errors.length === 1 ? "" : "s"}):`,
  );
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

function readLessons(): Lesson[] {
  let files: string[];
  try {
    files = readdirSync(contentDir)
      .filter((f) => f.endsWith(".md"))
      .sort();
  } catch {
    fail([`no lesson folder at ${relative(repoRoot, contentDir)}`]);
  }
  if (files.length === 0) fail([`no lesson files in ${relative(repoRoot, contentDir)}`]);

  const lessons: Lesson[] = [];
  const errors: string[] = [];
  for (const file of files) {
    const path = join(contentDir, file);
    const where = relative(repoRoot, path);
    let parsed: matter.GrayMatterFile<string>;
    try {
      parsed = matter(readFileSync(path, "utf8"));
    } catch (e) {
      errors.push(`${where}: the front matter isn't valid YAML — ${(e as Error).message}`);
      continue;
    }
    const body = parsed.content.trim();
    const result = LessonSchema.safeParse({ ...parsed.data, ...(body ? { body } : {}) });
    if (result.success) {
      lessons.push(result.data);
    } else {
      for (const issue of result.error.issues) {
        const field = issue.path.join(".") || "(file)";
        errors.push(`${where}: ${field} — ${issue.message}`);
      }
    }
  }
  if (errors.length) fail(errors);
  return lessons;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const lessons = readLessons();
  const { ok, errors } = validatePath(lessons, { release: args.mode === "release" });
  if (!ok) fail(errors);

  const summary = `${lessons.length} lesson${lessons.length === 1 ? "" : "s"}, ${args.mode} mode`;
  if (args.check) {
    console.log(`✓ Content is valid (${summary}).`);
    return;
  }

  const built = buildLessons(lessons);
  const contentVersion = createHash("sha256")
    .update(JSON.stringify(built))
    .digest("hex")
    .slice(0, 12);
  const path: BuiltPath = { pathId: "mandukya", contentVersion, mode: args.mode, lessons: built };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, `${JSON.stringify(path, null, 2)}\n`);
  console.log(`✓ Built ${relative(repoRoot, outFile)} (${summary}, version ${contentVersion}).`);
}

main();
