# PFC27 — PIXEL FOOTBALL CAREER 27

PFC27 is an original pixel-art football game project. Its focus is a playable football match and a modular player editor.

## Current prototype
- Main menu with Match and Player Editor.
- Match setup screen with club, season, difficulty, duration and weather selectors.
- A real-time 11v11 match prototype with player movement, possession, passing, through balls, crosses, shots, tackles, a match clock and score.
- Starter pixel-player editor with name, position, kit colour and height.
- Gameplay and attribute specification in `docs/GAMEPLAY_SPEC.md`.
- A separate simulation module in `src/engine.js`, connected to the match screen.
- Procedural pixel-player sprites with varied hair/skin palettes, club kit colours, idle, run, sprint, dribble, pass, shot, cross, tackle, header, celebration and goalkeeper-save animations.\n- Match engine with two-sided shooting, opponent carry/pass/shot decisions, aerial headers and a basic goalkeeper save check.\n- Automated Node regression tests: run `npm test`.
- Separate 2025/26 and 2026/27 roster packs for six clubs each; uncertain historical shirt numbers remain blank instead of being guessed.

## Original project direction
PFC27 is its own original game. SMH may be consulted only as a reference when useful; it is not the game's base and its code or identity is not being copied. Touchline is unrelated and is not part of PFC27.

## Roadmap
See `docs/ROADMAP.md` for milestones, `docs/GAMEPLAY_SPEC.md` for controls and attributes, and `docs/DATABASE_AND_ANIMATION.md` for roster coverage and animation scope.

## Development principles
- Prioritize a genuinely playable match over menu-only features.
- Separate match simulation, rendering, controls, data and UI as the project grows.
- Keep Android and iOS behavior consistent.
- Never mark a feature complete until it has been tested.
- Do not claim season database accuracy until source data is imported and verified.
