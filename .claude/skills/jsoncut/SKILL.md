---
name: jsoncut
description: Reference for the JsonCut API (jsoncut.com), a hosted service that renders images and videos from JSON - clips, 65 transitions, titles, HTML layers, audio, subtitles. Use only when the user names JsonCut or asks to render with it; for normal video work use hyperframes.
---

# JsonCut (reference copy)

Source: https://github.com/jsoncut/jsoncut-skill, commit 3b8cd48. The README states MIT. Text only, no code. This SKILL.md is written for this project.

## Local rules (they override the files in `docs/`)

- JsonCut is a hosted service: files are uploaded to its servers. Exports and the API need a paid plan. State the cost and wait for an explicit yes before creating any job.
- Never ask for the API key in chat. It belongs in the environment's network secrets, or use the hosted connector at https://mcp.jsoncut.com/mcp.
- Never upload personal data, and never create public share links without asking.
- Validate a config (`/api/v1/jobs/validate`) before creating a job.

## Files

`docs/api.md` (endpoints, jobs, files), `docs/video-generation.md` (clips, layers, transitions, audio), `docs/image-generation.md`, `docs/html-layers.md`, `docs/examples.md`.
