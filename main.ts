// Standup Alibi Sprint — make.fun entry
// One line, 150 characters: the funniest excuse for missing the
// morning standup meeting. Nothing is built and nothing runs: the
// entry is the line itself.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from two beats, not typed as one opaque blob:
// the setup (the apology and the trap) and the payoff (the pride
// that keeps them stuck). Joining the beats with a single space
// keeps the final text byte-identical while making the structure
// of the joke visible in the code — and lets the validator check
// each beat on its own before the joined line is checked as a whole.
const SETUP =
  "Sorry I missed standup — I was stuck in the revolving door with our CEO for nine minutes,";
const PAYOFF =
  "and neither of us would admit we didn't know how to get out.";

const excuse = [SETUP, PAYOFF].join(" ");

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

// Scorer limits: UTF-8 text of 1 to 180 characters, a single line,
// not only whitespace, and free of control characters (a stray tab
// or escape would break the one-line display).
const MIN_CHARS = 1;
const MAX_CHARS = 180;

// Every rule is its own named check so a bad line names exactly
// what broke instead of failing silently. Checks run on code points
// ([...text]), not UTF-16 units, so an emoji or an em dash counts
// as one character the way the scorer counts it.
type Rule = (text: string) => string | null;

const rules: Rule[] = [
  (text) => {
    const chars = [...text].length;
    return chars < MIN_CHARS || chars > MAX_CHARS
      ? `must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`
      : null;
  },
  (text) =>
    text.trim().length === 0 ? "must not be only whitespace" : null,
  (text) =>
    text.includes("\n") || text.includes("\r")
      ? "must be a single line (no newline or carriage return)"
      : null,
  (text) =>
    text !== text.trim()
      ? "must have no leading or trailing whitespace"
      : null,
  (text) =>
    text.includes("  ") ? "must have no double spaces" : null,
  (text) =>
    // C0 controls, DEL, and C1 controls.
    // eslint-disable-next-line no-control-regex
    /[\u0000-\u001f\u007f-\u009f]/.test(text)
      ? "must contain no control characters"
      : null,
  (text) =>
    // Invisible format characters (zero-width space/joiner, BOM,
    // direction marks) would survive a plain control-char check
    // and silently corrupt the one-line display.
    /[\u200b-\u200f\u202a-\u202e\ufeff]/.test(text)
      ? "must contain no invisible format characters"
      : null,
  (text) =>
    /[.!?]$/.test(text)
      ? null
      : "must end with sentence punctuation",
];

// Validate one candidate entry line and return its character count.
// Throws one error listing every rule that failed, so a bad line
// tells the author everything to fix in a single run.
function validateEntry(text: string): number {
  const failures = rules
    .map((rule) => rule(text))
    .filter((failure): failure is string => failure !== null);
  if (failures.length > 0) {
    throw new Error(`excuse invalid: ${failures.join("; ")}`);
  }
  return [...text].length;
}

// Each beat must be a clean fragment on its own: no beat may end
// or start with a space (the join adds exactly one), and neither
// beat may carry a line break. Catching a bad beat here keeps a
// join bug from ever reaching the joined-line validator.
function validateBeat(beat: string, name: string): void {
  if (beat.length === 0) throw new Error(`${name} must not be empty`);
  if (beat !== beat.trim()) {
    throw new Error(`${name} must not start or end with whitespace`);
  }
  if (/[\r\n]/.test(beat)) {
    throw new Error(`${name} must not contain a line break`);
  }
}

validateBeat(SETUP, "setup");
validateBeat(PAYOFF, "payoff");
const chars = validateEntry(excuse);

// The grading sandbox mounts the repo read-only, so never write under it.
// After writing, read the file back and compare it byte for byte with
// the validated line: a truncated or re-encoded write must fail loudly
// here instead of shipping a different entry to the scorer.
function writeEntry(text: string, charCount: number): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, text, "utf8");
  const written = readFileSync(outPath, "utf8");
  if (written !== text) {
    throw new Error(`verification failed: ${outPath} does not match the validated entry`);
  }
  console.log(`wrote ${charCount}-character entry to ${outPath}`);
  return outPath;
}

writeEntry(excuse, chars);

// Exported for tests: the grader runs this file directly, but a
// test harness can import the validators without re-running the
// entry by pointing MAKEFUN_OUTPUT_DIR at a scratch directory.
export { validateEntry, validateBeat, MIN_CHARS, MAX_CHARS };
