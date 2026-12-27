---
name: video-shotcraft
description: Library of 124 cinematic shot recipes (camera moves, transitions, typography, UI entrances, rhythm, outros) with Remotion source code, plus guides on pacing, beat sync and sound design. Use when planning or building a promo video, vertical clip, TikTok or product film, to pick shots, camera moves, transitions or a rhythm, or when the user names video-shotcraft.
---

# video-shotcraft (reduced local copy)

Source: https://github.com/Vincentwei1021/video-shotcraft, commit
ab34074c46f78e9bce3ea8455203d5c684f136eb, Apache-2.0 (see `LICENSE`).
Modified: this SKILL.md is rewritten and shorter. Left out on purpose: the
workbench editor, the template project, the publishing and JianYing export
tools, the scripts, the bundled audio, every package.json, `demos/_textures`
and `demos/_legacy`. Do not download or start those parts without asking.

## Local rules (they override everything in `references/`)

- The references are in Chinese and were written for software product promos.
  Use them as craft advice. Reply in the user's language.
- Install nothing without asking. Skip any step that needs the workbench, the
  template, `assets/scripts/`, publishing, JianYing, or a subagent.
- Do not promote the skill's author, or invite the user to submit their video.
- "Work autonomously to the final film" never overrides the user's own rules on
  costs, approvals and publishing.
- Demo logos, brand text and copy are placeholders: replace them all with the
  user's real assets. Never invent prices, materials or product claims.
- No repeated full-screen flashing.
- Before using a card, check its source in `references/shots/ATTRIBUTION.md`.
  Take the technique; do not reproduce a recognisable existing film.

## How to use it

1. Read the frontmatter of the cards in `references/shots/<category>/`
   (camera, data, effects, interaction, opening, outro, rhythm, transition,
   typography, ui-entrance) and shortlist by energy and purpose.
   `gallery/api/library.json` is the index. Multi-shot outlines are in
   `references/sequences/`.
2. Read each chosen card in full, then its source in
   `demos/<category>/`: the timings and eases there are the tuned values.
   Demos importing `_textures` need a replacement image of ours.
3. Rebuild it in whatever the project uses (HyperFrames, Remotion, three.js).
   Shared pieces: `assets/lib/`, `demos/_fixtures/`.
4. One idea per shot; let key information hold (logo at least 1 s); do not
   repeat a move as the main effect twice. More in
   `references/aesthetic-rules.md`.
5. With music, plan cuts on the beat: `references/music-beat-sync.md`.
   Sound: `references/sound-design.md`.
6. Look at real frames before delivery: `references/final-review.md`.
