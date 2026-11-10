# 0007 — Automated tests for generator and parser

Status: open
Priority: low
Depends on: none

## Goal
Guard the generator/parser round-trip with automated tests.

## Context / notes
`src/generator.js` and `src/parser.js` are pure-ish and testable without Blockly's DOM
for the text-level pieces (classify/parseStatements). Pick a lightweight runner (e.g.
node:test) that fits the zero-/few-dependency setup.

## Acceptance
- Representative scripts survive text → blocks → text unchanged (modulo documented
  normalisation).
