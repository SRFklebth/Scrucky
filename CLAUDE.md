# Scrucky — project notes for agents

Scratch-style visual block editor for **DuckyScript**, served as a **static web app**
(no backend). Built on Blockly. For security-awareness demonstrations of BadUSB /
keystroke-injection devices. See `README.md` for the full overview.

## Architecture

- Pure client-side app: `index.html`, `styles.css`, `renderer.js`, and `src/` (`blocks.js`,
  `generator.js`, `parser.js`). Blockly is vendored into `vendor/blockly/` (git-ignored).
- Served by **nginx** from a container (`Dockerfile`, `nginx.conf`, `docker-compose.yml`).
  There is deliberately no server-side code — keep it that way unless there's a strong reason.
- Import/export use the browser's download + file-picker (`renderer.js`), not any server.

## Keeping DuckyScript round-tripping intact

A DuckyScript command is modelled in three places that must stay in sync:
`src/blocks.js` (the block), `src/generator.js` (block → text), `src/parser.js` (text → block).
When adding or changing a command, update all three so Export → Import is lossless.

## Issue tracking

Issues are markdown files in `issues/`, one per file (`issues/NNNN-slug.md`), with a
`Status:` line. Conventions and the index live in `issues/README.md`.
