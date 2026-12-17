// The One Reply That Ends Any Group-Chat Argument
// Candidates are scored against the brief: a single message that could end
// a heated chat, funny, relatable, original, punchy within 25 words.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Candidate = {
  text: string;
  endsChat: number; // mechanism that actually stops the thread
  funny: number;
  relatable: number;
  original: number;
};

const candidates: Candidate[] = [
  {
    text: "Congratulations: 87 messages in, you've convinced exactly one person each: yourselves. The rest of us muted this at message nine.",
    endsChat: 9,
    funny: 9,
    relatable: 10,
    original: 8,
  },
  {
    text: "You've both been 'typing…' for six minutes. Whatever you're writing, it's legally a novel now — publish it or delete it.",
    endsChat: 8,
    funny: 8,
    relatable: 9,
    original: 8,
  },
  {
    text: "I asked AI to summarize our 214 messages: you're both furious about a parking spot from March. It sided with the car.",
    endsChat: 7,
    funny: 9,
    relatable: 7,
    original: 9,
  },
];

function wordCount(text: string): number {
  return text.trim().split(/\s+/).length;
}

function score(c: Candidate): number {
  // Brief order: ending power first, then humor, relatability, originality,
  // with a small penalty for every word past fifteen (punchiness).
  const base = c.endsChat * 4 + c.funny * 3 + c.relatable * 2 + c.original;
  return base - Math.max(0, wordCount(c.text) - 15);
}

const eligible = candidates.filter(
  (c) => wordCount(c.text) <= 25 && c.text.length >= 1 && c.text.length <= 280,
);
if (eligible.length === 0) throw new Error("no candidate passes the gate");

const winner = [...eligible].sort((a, b) => score(b) - score(a))[0];
const line = winner.text;

const here = dirname(fileURLToPath(import.meta.url));
const targets = ["/output/entry.txt", join(here, "output", "entry.txt")];
let written = "";
for (const target of targets) {
  try {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, line + "\n", "utf8");
    written = target;
    break;
  } catch {
    // fall through to the local fallback
  }
}
if (!written) throw new Error("could not write entry.txt anywhere");
console.log(`wrote ${written}: ${wordCount(line)} words, ${line.length} chars`);
console.log(line);
