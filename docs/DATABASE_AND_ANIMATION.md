# PFC27 data and animation notes

## 2025/26 historical squad database

Source module: `src/data/season-2025-26.js`.

A separate historical pack is now selectable for Arsenal, Manchester City, Liverpool, Barcelona, Real Madrid and Bayern Munich. It uses 2025/26 league/club/UEFA/DFB roster sources. Shirt numbers are nullable and are only filled where the season-specific source confirms them; missing numbers are intentionally not copied from a later season. Position groups are broad categories for match line-up generation, not verified tactical roles.

## 2026/27 squad database

Source module: `src/data/season-2026-27.js`.

The first roster pack covers six selectable clubs:
- Arsenal
- Manchester City
- Liverpool
- Barcelona
- Real Madrid
- Bayern Munich

Each player record contains a shirt number, display name and broad positional group (GK, DEF, MID or FWD). The current match prototype selects an XI from these groups and attaches the selected players to the simulated match entities. Exact roles (e.g. RB vs CB), player attributes, preferred foot, height, nationality and face likeness are not populated unless verified in a later data pass. Ratings are deliberately not invented.

The source URLs are stored per club in the data module. Competition registration and domestic league squad lists can differ; this data pack must be checked against current official club/competition sources before it is labelled final. It is a six-club starter pack, not a complete world database.

The 2016/17 season is not selectable yet. It must have its own historical squad pack before being enabled.

## Animation layer

Source module: `src/animation.js`; styles: `src/styles.css`.

The current procedural pixel sprite contains separate head, body, arms, legs, boots and shadow elements. Implemented states and action clips include:
- idle / breathing
- run and sprint
- dribble while carrying the ball
- pass, shot / kick and cross
- tackle / slide
- header, jump / celebration, goalkeeper dive
- body feint and fall clips (available to the animation controller; not yet exposed as player controls)

Movement updates an eight-way facing label and a continuous facing angle. The sprite is still a CSS-driven pixel-art construction, not a finished directional sprite sheet, motion capture or skeletal 3D animation.

The match engine publishes a short event history plus a separate pending-event queue. The renderer consumes pending events so saves, headers and goal celebrations are not lost when visible history rolls over. The simulation now supports shots toward both goals, a basic goalkeeper save check, aerial header contests, and opponent decisions to carry, pass or shoot. These are early gameplay systems, not advanced goalkeeper positioning, keeper catch animations or realistic ball-contact physics.

Action clips use root-level animation events to return the player to locomotion after the action. This is an implementation improvement, not a claim that every clip has been browser-tested.

## Next animation pass

1. Replace the rough procedural silhouettes with actual multi-frame directional pixel sprites.
2. Add ball-contact frames and sync the foot/ball timing for passes, shots and dribbles.
3. Connect headers, falls and feints to real match situations rather than exposing them as decorative clips.
4. Build goalkeeper positioning, save and catch logic before calling dives gameplay-complete.
5. Add player-specific kit colours and visible goalkeeper differentiation.

## Next database pass

1. Verify every club roster and shirt number against current official sources.
2. Add exact playing positions and starting formations for each club.
3. Add player attributes from a consistent, documented rating model.
4. Add player metadata only from reliable sources.
5. Build and verify the separate 2016/17 archive.
6. Add stable player IDs so transfers and career saves can reference the same player across seasons.

## Automated checks

A small Node.js regression suite lives in `tests/engine.test.mjs`. Run it with `npm test`. GitHub Actions runs the same checks on pushes and pull requests. These tests cover the simulation API and coordinate bounds; they do not replace browser/device playtesting.
