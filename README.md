# Scrucky

A **Scratch-style visual block editor for [DuckyScript](https://docs.hak5.org/hak5-usb-rubber-ducky/)**, served as a static web app.

Scrucky is a teaching aid for security-awareness demonstrations: it shows, visually, how a USB device that pretends to be a keyboard (a "BadUSB" / Rubber Ducky–class device) is programmed. Users drag blocks together, see the generated DuckyScript update live, and export it as a `.txt` payload. The point is to make the mechanism legible to a non-technical audience so they understand why an unknown USB stick is dangerous.

> Intended for authorized security education and awareness demonstrations.

## How it works

The editor is built on [Blockly](https://developers.google.com/blockly). Everything runs in the browser — there is **no backend**. The app is three small modules plus the Blockly runtime:

| File | Role |
|------|------|
| `index.html` / `styles.css` | Page shell, toolbar, dark theme |
| `renderer.js` | Builds the Blockly toolbox, live preview, import/export |
| `src/blocks.js` | Custom DuckyScript block definitions |
| `src/generator.js` | Blocks → DuckyScript text |
| `src/parser.js` | DuckyScript text → blocks (round-trip import) |

Import/export use the browser's own download and file-picker — no files touch any server.

## Run it with Docker (intended deployment)

The app is served by nginx from a container, so it can be reached by anyone on the same (offline) network.

```bash
docker compose up -d --build
```

Then, from any machine on the network:

| URL | What |
|-----|------|
| `http://<host-ip>/scrucky/` | The block editor (`http://<host-ip>/` redirects here) |
| `http://<host-ip>/doc/` | DuckyScript reference for people writing their own payloads (source: `doc/`) |

The container listens on 8080 internally and is published on host port **80**. If port 80 is taken on the host, change the `ports` mapping in `docker-compose.yml` to `"8080:8080"` and add `:8080` to the URLs.

To reach it over Wi-Fi, other devices must be on the same network as the host, the network must allow device-to-device traffic (guest Wi-Fi often has *client isolation* that blocks this), and the host firewall must allow inbound TCP on the published port.

Step-by-step instructions for a workshop (finding your IP, opening the firewall, troubleshooting Wi-Fi): see [`DEPLOYMENT.md`](DEPLOYMENT.md).

The container is a static file server only: it runs as a non-root user, read-only, with no backend code.

## Local development

Requires Node.js (only to fetch Blockly and run a tiny static dev server).

```bash
npm install        # fetches Blockly
npm run dev        # vendors Blockly, serves on http://127.0.0.1:8080
```

`vendor/blockly/` is generated from `node_modules` by `npm run vendor`; it is git-ignored.

## Project tracking

Work is tracked as markdown files in [`issues/`](issues/). See [`issues/README.md`](issues/README.md).
