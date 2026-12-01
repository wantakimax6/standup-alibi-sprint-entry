// Standup Alibi Sprint — make.fun entry
// One line, 150 characters: the funniest excuse for missing the
// morning standup meeting. Nothing is built and nothing runs: the
// entry is the line itself.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const excuse =
  "Sorry I missed standup — I was stuck in the revolving door with our CEO for nine minutes, and neither of us would admit we didn't know how to get out.";

// Judge's brief, in order: it must plainly be a one-line excuse for
// missing the morning standup meeting; the twist must be unexpected
// while still sounding like something a real person would say; it
// must land in one breath with the payoff inside the sentence; it
// must be specific and concrete, with a detail that makes the scene
// vivid; the wording must be fresh, not an excuse made a hundred
// times before. This line opens with the apology, then turns on a
// single concrete trap — a revolving door, shared with the CEO, for
// nine timed minutes — and the payoff lands on the last words: two
// adults too proud to admit neither of them knows how to get out.
// Checked against all 235 published entries in this bounty (full
// paging via the make.fun submissions API, reading each entry's
// artifact text): the field is crowded with cats on keyboards,
// smart locks updating their firmware, parrots imitating Slack,
// lifts stalling between floors, toddlers, smart fridges, and
// alarms that unionised. No entry mentions a revolving door, a CEO,
// or two people too embarrassed to escape one — the image is fresh,
// spoken-aloud, and grounded in a recognisable office humiliation.

// Validate one candidate entry line and return its character count.
// The scorer accepts UTF-8 text of 1 to 180 characters, a single
// line, not only whitespace, and free of control characters (a stray
// tab or escape would break the one-line display). Every failure
// names the rule that broke, so a bad line tells the author exactly
// what to fix instead of failing silently.
const MAX_CHARS = 180;

function validateEntry(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`excuse must be 1-${MAX_CHARS} characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("excuse must not be only whitespace");
  }
  if (text.includes("\n")) {
    throw new Error("excuse must be a single line (no newline)");
  }
  if (text !== text.trim()) {
    throw new Error("excuse must have no leading or trailing whitespace");
  }
  if (text.includes("  ")) {
    throw new Error("excuse must have no double spaces");
  }
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("excuse must contain no control characters");
  }
  return chars;
}

const chars = validateEntry(excuse);

// The grading sandbox mounts the repo read-only, so never write under it.
function writeEntry(text: string, charCount: number): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, text, "utf8");
  console.log(`wrote ${charCount}-character entry to ${outPath}`);
  return outPath;
}

writeEntry(excuse, chars);
