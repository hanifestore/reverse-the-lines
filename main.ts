// First to pass: reverse the lines of a file
// (u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
// program/v1 — reads the only file in /input, writes /output/<id>.out.
//
// Everything is done on raw bytes, never decoded text. Only LF
// (0x0A) ends a line; CR, vertical tab, form feed, U+0085,
// U+2028/U+2029, NUL and every other control byte, and a BOM
// (U+FEFF) anywhere — including as the file's first character —
// are ordinary line content, kept byte for byte. Decoding would
// be a bug here: a TextDecoder with its usual settings drops a
// leading BOM, and readline drops a CR before an LF.
//
// Line rule, byte for byte: a newline at the end of the file ends
// its last line and no empty line follows it, while a last line
// with no newline after it is still a line and gains one in the
// answer. So an empty file gives an empty file (still written),
// LF gives LF, LF LF gives LF LF, "a\n\n" gives "\na\n", both
// "a\nb" and "a\nb\n" give "b\na\n", and "a\r\nb" gives
// "b\na\r\n" — the CR stays with its own line, and every newline
// this program writes is LF alone.
//
// Method, sized for the bounds (1,000,000 lines, 10,000,000 bytes,
// a 2,000,000-byte line, 999,996 empty lines in a row): read the
// whole file as one Buffer, count its LFs, and record every line's
// start offset in one Uint32Array. The line count is the LF count,
// plus one when the file is non-empty and does not end in LF (the
// unterminated last line); an empty file has no lines at all.
// Then copy the lines back-to-front into one preallocated output
// Buffer — n+1 bytes always suffice, since the answer is the
// input's bytes rearranged, plus at most the one newline a missing
// final newline owes — and write it with a single writeFileSync,
// so the answer is on disk before the program ends. No unshift or
// splice at the front, no string or Buffer per line, no recursion
// per line, no write per line: each of those is quadratic or
// call-bound at a million lines and misses the time limits
// (10 s on the largest file, 7 s on the empty-lines file, 1.5 s
// on the tiny ones, Node.js startup included).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const name = readdirSync(inDir).find((f) => f.endsWith(".in")) ?? "";
const buf = readFileSync(inDir + "/" + name);
const n = buf.length;

// Count LFs first so the starts table is allocated exactly once.
let lf = 0;
for (let i = 0; i < n; i++) if (buf[i] === 10) lf++;

// Lines: one per LF, plus the unterminated last line when the
// file does not end in LF. Empty file: no lines, empty answer.
// `terminated` is read once here and reused for the last line's
// end below, so both decisions always agree on the same byte.
const terminated = n > 0 && buf[n - 1] === 10;
const lines = n === 0 ? 0 : lf + (terminated ? 0 : 1);
const starts = new Uint32Array(lines);
let s = 0;
if (lines > 0) {
  starts[s++] = 0;
  for (let i = 0; i < n && s < lines; i++)
    if (buf[i] === 10) starts[s++] = i + 1;
}

// Copy lines in reverse into one preallocated buffer. Each line's
// bytes exclude its LF; the LF written after it is always LF
// alone, whatever the line itself ends with (CR included).
const out = Buffer.allocUnsafe(n + 1);
let o = 0;
for (let k = lines - 1; k >= 0; k--) {
  const start = starts[k];
  // Line k ends just before the LF that precedes line k+1, or at
  // the end of the file for the last line (whose LF, if present,
  // is the file's final byte).
  const end = k + 1 < lines ? starts[k + 1] - 1 : terminated ? n - 1 : n;
  buf.copy(out, o, start, end);
  o += end - start;
  out[o++] = 10;
}

writeFileSync(outDir + "/" + name.replace(/\.in$/, ".out"), out.subarray(0, o));
