# PFC27 Gameplay Specification

## Identity
PFC27 means **PIXEL FOOTBALL CAREER 27**. It is a pixel-art football game with a playable match as its core. The first public prototype focuses on **Match** and **Player Editor**. Player career and manager career remain locked until their systems are ready.

## Match controls
- Virtual joystick: movement.
- R2: sprint.
- L while in possession: dribble/skill in the joystick direction.
- L without possession: assisted defensive stance.
- Square: cross.
- X: ground pass.
- Circle: shot.
- Triangle: through pass.
- Shot combinations: Circle + R = finesse; Circle + Square = flair; Circle + X = fake shot; Circle + L = chip.
- The exact R shoulder mapping must be finalized before shipping.

## Player attributes (1–99)
**Dribbling:** Agility, Balance, Reactions, Ball Control, Dribbling, Composure.  
**Pace:** Acceleration, Sprint Speed.  
**Shooting:** Attacking Position, Finishing, Shot Power, Long Shots, Volleys, Penalties.  
**Passing:** Vision, Crossing, Free Kick Accuracy, Short Passing, Long Passing, Curve.  
**Physical:** Jumping, Strength, Stamina, Aggression.  
**Defending:** Interceptions, Heading Accuracy, Defensive Awareness, Standing Tackle, Sliding Tackle.  
**Goalkeeping:** Diving, Handling, Kicking, Reflexes, Positioning.

## Positions
GK, LB, CB, RB, CDM, CM, CAM, LM, RM, LW, RW, ST.

Position OVR must be calculated from weighted attributes, not a simple average. Goalkeepers prioritize goalkeeping attributes; centre-backs prioritize defensive awareness, tackles, strength and heading; wide attackers prioritize pace, dribbling and crossing; strikers prioritize finishing, attacking position and shot power. Final coefficients must be implemented and tuned with test players.

## Player editor
The long-term editor is modular: face shape, eyes, brows, nose, mouth, hair, hair colour, skin palette, body preset, height, kit, sleeves, socks and boots. The target is a large combinable library of parts, not a single static portrait. The first prototype contains only starter controls.

## Match presentation
- Full-size pitch with small player sprites.
- Directional movement and readable player silhouettes.
- Ball physics and possession transitions.
- Animations planned: running, sprinting, passing, shooting, dribbling, feints, tackles, falls, shoulder challenges, jumps, headers, acrobatic shots, goalkeeper dives, referee and crowd reactions.
- Match settings: difficulty, duration, stadium and weather.

## Season data
Required season datasets: 2026/27 and 2016/17. Do not claim roster accuracy until the dataset has been imported and checked. The supplied SMH source archive is the intended source foundation; Touchline is not part of PFC27.
