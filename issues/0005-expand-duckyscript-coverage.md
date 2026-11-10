# 0005 — Expand DuckyScript command coverage

Status: open
Priority: low
Depends on: none

## Goal
Add first-class blocks for DuckyScript commands currently only reachable via the
`raw command` escape hatch.

## Context / notes
Candidates: `REPEAT`, `WAIT_FOR_*`, `HOLD`/`RELEASE`, `LED`, `BUTTON_DEF`, `RANDOM_*`.
Each needs a block (`src/blocks.js`), a generator case (`src/generator.js`), and a
parser case (`src/parser.js`) to keep round-tripping intact.

## Acceptance
- Added commands generate correct DuckyScript and re-import without falling back to raw.
