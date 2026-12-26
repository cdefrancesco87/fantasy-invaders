# Fantasy Invaders Implementation Plan

> Starting document of 2026-12-24, kept as history. The game has changed: for the current state see `docs/mechanics.md`.

> Execution: superpowers:executing-plans, in this session.

**Goal:** a fantasy wave shooter with five bosses, the last one the Black Dragon.
**Architecture:** classic scripts with no build; rules in `js/game/` separate from drawing (`js/art/`, `js/game/render.js`), tested with `node --test` in a `vm` context.
**Spec:** ../specs/2026-12-24-fantasy-invaders-design.md

## Review Focus
- Pause or focus loss mid-game: nothing moves.
- A second hit during invulnerability: takes no life.
- A hit that takes the dragon past several thresholds at once: goes to the right phase.
- Restarting after victory or defeat: no leftover state.
- Blocked localStorage: the game still starts (already in storage.js).

## Tasks
- [x] 1. Rules: waves, bosses, dragon phases, bonuses, lives (test first, `tests/game.test.js`).
- [x] 2. Drawings: ranger, five monsters, five bosses, backdrops.
- [x] 3. Interface: menu, controls, music, IT/EN text, page.
- [x] 4. Check in Chromium (screens, phone, automatic game), README, push to main.
