# 0003 — Add a "copy to clipboard" action for the preview

Status: open
Priority: medium
Depends on: none

## Goal
Let users copy the generated DuckyScript straight from the live preview panel.

## Context / notes
Preview lives in `#previewCode` (`index.html` / `renderer.js`). Use the async
Clipboard API; check it works under the page CSP when served over plain HTTP on the
LAN (clipboard write may require a secure context — verify and document the fallback).

## Acceptance
- A "Copy" control copies the exact preview text; a brief confirmation is shown.
