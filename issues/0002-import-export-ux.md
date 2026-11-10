# 0002 — Replace Import/Export buttons with clearer UX

Status: open
Priority: medium
Depends on: 0001

## Goal
Make the four toolbar buttons (Import/Export .txt, Open/Save Project) easier to
understand for a first-time, non-technical audience.

## Context / notes
Import/export now use the browser download + file-picker (see `renderer.js`). Labels
and grouping could be clearer; consider icons, tooltips, and separating "DuckyScript
payload (.txt)" from "Scrucky project (.xml)".

## Acceptance
- A new user can tell, without explanation, which button produces the runnable payload
  vs. which saves the editable project.
