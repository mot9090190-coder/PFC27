# PFC27 — PIXEL FOOTBALL CAREER 27

PFC27 is an original pixel-art football game project. Its focus is a playable football match and a modular player editor.

## Current prototype
- Main menu with Match and Player Editor.
- Match setup screen with club, season, difficulty, duration and weather selectors.
- A 2D 11v11 pitch prototype with basic action controls.
- Starter pixel-player editor with name, position, kit colour and height.
- Gameplay and attribute specification in `docs/GAMEPLAY_SPEC.md`.

## Important source note
The intended foundation is the user's SMH source archive and previously agreed requirements. The unrelated Touchline remake is **not** part of PFC27 and must not be imported. The SMH archive was not available in the accessible file set during initial scaffolding, so the current prototype is a clean implementation of the agreed direction, not a port of SMH.

## Roadmap
See `docs/ROADMAP.md` for milestones and `docs/GAMEPLAY_SPEC.md` for controls, attributes, positions, editor and match presentation.

## Development principles
- Prioritize a genuinely playable match over menu-only features.
- Separate match simulation, rendering, controls, data and UI as the project grows.
- Keep Android and iOS behavior consistent.
- Never mark a feature complete until it has been tested.
- Do not claim season database accuracy until source data is imported and verified.
