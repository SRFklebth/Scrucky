# 0001 — Verify the Docker/web deployment end to end

Status: open
Priority: high
Depends on: none

## Goal
Confirm the app builds and serves correctly as a container and is reachable from
another machine on the network at `http://<host-ip>:8080`.

## Context / notes
The project was pivoted from an Electron desktop app to a static web app served by
nginx (`Dockerfile`, `nginx.conf`, `docker-compose.yml`). The image build and runtime
could not be validated in the dev sandbox (no Docker daemon access there), so a real
build/run on a host is still outstanding.

## Acceptance
- `docker compose up -d --build` succeeds.
- Opening `http://<host-ip>:8080` loads the editor, the Blockly workspace renders,
  blocks drag from the toolbox, and the live DuckyScript preview updates.
- Export downloads `payload.txt`; Import re-creates the blocks; Save/Open project
  round-trips the `.scrucky.xml`.
- Security headers from `nginx.conf` are present on responses.
