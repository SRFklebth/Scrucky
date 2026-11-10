# Issues

Lightweight issue tracking as markdown files. One file per issue.

## Convention

- One file per issue: `issues/NNNN-short-slug.md`, numbered from `0001`.
- Each file starts with a title (`# NNNN — Title`) and a metadata block:
  - `Status:` one of `open`, `in-progress`, `blocked`, `done`, `wontfix`
  - `Priority:` one of `high`, `medium`, `low`
  - `Depends on:` issue numbers this one needs first (or `none`)
- Body: **Goal**, **Context / notes**, **Acceptance** (what "done" looks like).
- Discussion appends to the bottom under a `## Log` heading, newest last.

Keep it simple — this is a small project. Close an issue by setting `Status: done`
(leave the file in place as a record) rather than deleting it.

## Index

| # | Title | Status | Priority |
|---|-------|--------|----------|
| 0001 | Verify the Docker/web deployment end to end | open | high |
| 0002 | Replace Import/Export buttons with clearer UX | open | medium |
| 0003 | Add a "copy to clipboard" action for the preview | open | medium |
| 0004 | Add starter example payloads (education presets) | open | medium |
| 0005 | Expand DuckyScript command coverage | open | low |
| 0006 | Add an on-screen safety/ethics banner | open | medium |
| 0007 | Automated tests for generator and parser | open | low |
