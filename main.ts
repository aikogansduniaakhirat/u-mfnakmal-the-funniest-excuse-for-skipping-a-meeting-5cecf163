import { mkdirSync, writeFileSync } from "node:fs";

// One-line excuse for skipping a pointless meeting.
// Engine: the excuse is not avoidance, it is the speaker admitting they are the
// only person in the company who still holds the memory of a decision that was
// already made. The turn reclassifies remembering as a social offence.

const LINE =
  "Can't make it - I'm the only one who remembers we settled this in March, and apparently that's disruptive now.";

const MAX_CHARS = 200;

// The field's stock excuses: this bounty's judge penalises them by name.
const SATURATED =
  /\b(wifi|wi-fi|cat|dentist|double[- ]?booked|priorit(y|ies)|let me circle back|hard stop|calendar|doctor'?s appointment|childcare|school run)\b/i;

function compose(): string {
  const text = LINE.trim();

  if (!text) throw new Error("empty line");
  if (/[\r\n]/.test(text)) throw new Error("must be a single line");
  if ([...text].length > MAX_CHARS) {
    throw new Error(`over the cap: ${[...text].length} > ${MAX_CHARS}`);
  }
  // criterion 1: it has to be an excuse for skipping, in the first person.
  if (!/^Can't make it\b/.test(text)) {
    throw new Error("criterion 1: it must open as the excuse itself");
  }
  // criterion 3: the recognition has to be an office memory, not a gadget.
  if (!text.includes("March")) {
    throw new Error("criterion 3: the remembered date is the whole recognition");
  }
  // criterion 5: the button is the reclassification, and it has to be last.
  if (!text.endsWith("disruptive now.")) {
    throw new Error("the turn must be the last thing on the line");
  }
  const drift = text.match(SATURATED);
  if (drift) {
    throw new Error(`stock excuse the judge penalises: ${JSON.stringify(drift[0])}`);
  }
  return text;
}

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const out = compose();

// The grader runs the program twice and compares the files. compose() is a pure
// constant, so prove it here rather than trusting it: a future edit that reaches
// for Date.now() or a random pick fails at the build instead of at the gate.
if (compose() !== out) throw new Error("non-deterministic: two composes differ");

// NFC keeps the character count and the byte count in agreement on the grader.
if (out !== out.normalize("NFC")) throw new Error("not NFC-normalised");

mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}/entry.txt`, out);
console.log(`chars=${[...out].length} bytes=${Buffer.byteLength(out, "utf8")}`);
