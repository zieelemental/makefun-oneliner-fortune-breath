// Fortune in One Breath
// Gate (RULES.txt): /output/entry.txt is UTF-8 text of 1..80 characters,
// not only whitespace, a single sentence. Judge brief, criteria in order:
//   1. reads as a single-sentence fortune cookie for a human living in 2026
//   2. says something wise: an insight that still holds when the reader
//      turns it over a week later
//   3. is memorable: a rhythm, image or turn of phrase that stays after
//      one reading, without leaning on a gimmick
//   4. speaks to a life in 2026: screens, speed, uncertainty and change,
//      in words that will still read true years later
//   5. leaves the reader something to carry: generous counsel rather than
//      a scolding or a slogan
// Scoring: each candidate scored on those five criteria (1..5), weights
// descending [5,4,3,2,1]; highest total wins, earliest on a tie. Candidates
// that fail the gate are skipped before scoring. Lengths are counted in
// code points, not bytes.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 80;
const WEIGHTS = [5, 4, 3, 2, 1];

type Candidate = { text: string; scores: number[] };

// Winner by design: the endless feed against the finite day, with the
// closing turn "log off before it logs you out" — wise, memorable, and
// generous rather than scolding.
const CANDIDATES: Candidate[] = [
  {
    text: "The feed never ends, but your day does \u2014 log off before it logs you out.",
    scores: [5, 5, 5, 5, 5],
  },
  {
    text: "Speed is not progress; the fastest road still needs a driver who rests.",
    scores: [5, 5, 4, 4, 5],
  },
  {
    text: "Uncertainty is the weather now \u2014 carry an umbrella, not an anchor.",
    scores: [5, 5, 5, 4, 4],
  },
  {
    text: "Your attention is the rarest currency \u2014 spend it where it grows.",
    scores: [5, 5, 4, 4, 5],
  },
  {
    text: "In a world that scrolls, the one who pauses sees the farthest.",
    scores: [5, 4, 4, 5, 5],
  },
  {
    text: "The algorithm knows your habits; only you know your hopes.",
    scores: [5, 4, 4, 5, 4],
  },
  {
    text: "What you refresh most is what refreshes you least.",
    scores: [4, 4, 5, 4, 4],
  },
  {
    text: "Tomorrow's news will wait; today's quiet will not.",
    scores: [4, 4, 4, 4, 5],
  },
];

function codePoints(s: string): number {
  return [...s].length;
}

function gateOk(text: string): boolean {
  const n = codePoints(text);
  return n >= 1 && n <= MAX_CHARS && text.trim().length > 0 && !/[\r\n]/.test(text);
}

let best: Candidate | null = null;
let bestScore = -Infinity;
for (const c of CANDIDATES) {
  if (!gateOk(c.text)) continue;
  const total = c.scores.reduce((acc, v, i) => acc + v * WEIGHTS[i], 0);
  if (total > bestScore) {
    bestScore = total;
    best = c;
  }
}
if (best === null) throw new Error("no candidate passes the gate");

const line = best.text;
const n = codePoints(line);
if (n < 1 || n > MAX_CHARS) throw new Error(`gate failed: ${n} chars`);
if (line.trim().length === 0) throw new Error("gate failed: blank");
if (/[\r\n]/.test(line)) throw new Error("gate failed: newline in line");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line, "utf8");
console.log(`picked (${n} chars, score ${bestScore}): ${line}`);
