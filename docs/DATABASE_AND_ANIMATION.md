# PFC27 data and animation notes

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

The source URLs are stored per club in the data module. Squad lists are based on official league, club or UEFA squad publications available for 2026/27. Competition registration and domestic league squad lists can differ; the data pack should be treated as a first verified club-roster pass, not a universal all-competitions registration list.

The 2016/17 season is not selectable yet. It must have its own historical squad pack before being enabled.

## Animation layer

Source module: `src/animation.js`; styles: `src/styles.css`.

Current procedural sprite states:
- idle / breathing
- run
- sprint
- dribble while carrying the ball
- pass
- shot / kick
- cross
- tackle

Additional animation clips are scaffolded for header, jump and goalkeeper dive. They are not yet connected to match events and should not be described as fully playable actions.

Sprites also turn to four movement directions. These are CSS-driven pixel-art body-part animations, not captured motion, skeletal 3D animation or finished sprite sheets. Next animation work should replace the rough silhouettes with directional sprite frames and connect each action to the ball and player state machine.

## Next database pass

1. Add exact playing positions and starting formations for each club.
2. Add player attributes from a consistent, documented rating model.
3. Add player metadata only from reliable sources.
4. Build and verify the separate 2016/17 archive.
5. Add stable player IDs so transfers and career saves can reference the same player across seasons.
