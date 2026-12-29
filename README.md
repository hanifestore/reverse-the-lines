# Reverse the Lines

[![First to pass: reverse the lines of a file](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![Rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/hanifestore/reverse-the-lines/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![Reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/hanifestore/reverse-the-lines/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for the make.fun bounty [First to pass: reverse the lines of a file](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c).

The program writes the input file's lines in reverse order, each
line keeping exactly its bytes. It works on raw bytes and never
decodes text: only LF ends a line, so a CR, vertical tab, form
feed, U+0085, U+2028/U+2029, NUL, any control byte, and a BOM
(U+FEFF) anywhere — including as the file's first character — are
ordinary line content. A newline at the end of the file ends its
last line with no empty line after it; a last line without a
newline is still a line and gains one in the answer. An empty
input produces an empty output file.

Method: read the whole file as one Buffer, count its LFs, record
every line's start offset in one `Uint32Array`, then copy the
lines back-to-front into one preallocated output Buffer (n+1
bytes always suffice) and write it with a single `writeFileSync`.
No per-line strings, no front-insertion, no recursion, no write
per line — linear work at the 1,000,000-line / 10,000,000-byte
bounds, well inside the time limits.

Run it:

    node main.ts

It reads the only `.in` file in `/input` and writes the matching
`.out` file in `/output` (override with `MAKEFUN_INPUT_DIR` /
`MAKEFUN_OUTPUT_DIR`). No network, no packages, no child processes.

License: MIT (see LICENSE).
