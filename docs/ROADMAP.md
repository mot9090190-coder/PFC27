# PFC27 Development Roadmap

PFC27 is an original football game built as its own project. External football games may be used only as high-level references for genre conventions; their code, assets and identity are not the project's foundation.

## Milestone 0 — Project foundation
- [x] Create dedicated GitHub repository.
- [x] Record the original game scope and first milestone.
- [x] Establish a standalone browser-based project structure.

## Milestone 1 — Playable match prototype
- [x] Main menu: Match / Editor entry points.
- [x] Match setup with six club selections and a 2026/27 roster pack.
- [x] 11v11 match scene with procedural pixel-art player sprites.
- [x] Basic player movement and player switching.
- [x] Basic ball movement, possession, passing, crossing, tackling and shooting.
- [x] Touch joystick and action buttons.
- [ ] Improve opponent and teammate AI, formations and tactical movement.
- [ ] Test on narrow Android and iOS viewports and fix observed issues.\n- [x] Add automated Node.js regression tests and a GitHub Actions test workflow.

## Milestone 2 — Player editor
- [x] Starter player preview, name, position, kit colour and height controls.
- [ ] Modular face, hair and facial-feature parts.
- [ ] Skin-tone and hair-colour palettes.
- [ ] Body, sleeve, sock and boot presets.
- [ ] Persistent save and load of created players.
- [ ] Connect the created player to a playable career squad.

## Milestone 3 — Football systems
- [ ] Position-weighted overall ratings and a verified attribute model.
- [ ] Tactical formations and team behavior.
- [ ] Fouls, set pieces, penalties and goalkeeper save logic.
- [ ] Stadium, weather, match presentation and audio.

## Milestone 4 — Animation and content expansion
- [x] Procedural idle, run, sprint and dribble states.
- [x] Pass, shot, cross and tackle action clips.
- [x] Initial header, jump, goalkeeper-dive, feint and fall clips.
- [ ] Finished multi-frame directional sprite sets.
- [ ] Sync animation frames with ball contact and player state.
- [ ] Referee, crowd and stadium ambience.
- [x] Add separate 2025/26 and 2026/27 roster packs for six clubs, with source-backed optional shirt numbers.\n- [ ] Build and verify the separate 2016/17 archive.

## Quality gate
A feature is marked complete only when it is implemented and tested. The current repository changes have not yet been browser-tested or deployed.
