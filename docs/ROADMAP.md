# PFC27 Development Roadmap

PFC27 is an original football game. Other football titles may be used as high-level references for genre conventions, but their code, assets, ratings database or identity are not the project's foundation.

## Milestone 0 — Project foundation
- [x] Create a dedicated repository and browser project structure.
- [x] Separate match simulation, animation, data and UI modules.

## Milestone 1 — Playable match prototype
- [x] 11v11 match scene with procedural pixel-art footballers.
- [x] Basic movement, switching, possession, passing, crossing, tackling and shooting.
- [x] Touch joystick and action buttons.
- [x] Match clock, score, duration and difficulty settings.
- [x] Expand club selector to 14 league catalogues.
- [x] Add separate season selection for 2025/26, 2026/27 and 2016/17.
- [x] Add FUZ promo-code mode with elite-team assistance.
- [x] Add a PeerJS/WebRTC friend-room prototype.
- [ ] Verify match balance and online synchronization with two real devices.
- [ ] Test Android and iOS viewports and fix observed issues.

## Milestone 2 — Player editor
- [x] Starter player preview, name, position, kit colour and height.
- [ ] Modular face, hair, facial features, body, sleeves, socks and boots.
- [ ] Persistent save/load and career integration.

## Milestone 3 — Football systems
- [ ] Position-weighted overall ratings and a verified attribute model.
- [ ] More complete team AI, formations and tactical movement.
- [ ] Fouls, set pieces, penalties, substitutions and match events.
- [ ] Stadiums, weather effects, referee, crowd and audio.

## Milestone 4 — Season data and animation
- [x] Separate 2025/26 and 2026/27 roster packs for six clubs each.
- [x] Historical 2016/17 starter rosters for six clubs with clearly-labelled PFC27 rating estimates.
- [x] League and historical club catalogue for 14 competitions/regions.
- [x] Procedural idle, run, sprint, dribble and action animation clips.
- [ ] Import and verify full squads, positions, shirt numbers and player attributes for every club/season.
- [ ] Add multi-frame directional sprite sets and synchronize ball contact.
- [ ] Expand club kits, player faces and stadium presentation.

## Quality gate
The current build is still a prototype. Automated tests have been added but have not been confirmed as passing in a completed CI run. Browser testing and live deployment have not been completed. A feature is not considered production-ready until it has been tested.
