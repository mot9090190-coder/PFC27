# PFC27 migration: browser prototype -> Unity

## Decision
New development moves to Unity. The current HTML/JS prototype is frozen as a reference; it is not the target runtime.

## Target
- Unity 6 LTS + URP
- Android landscape as the first playable platform
- 3D humanoid players with a shared rig and modular identity
- 11v11 match simulation, ball physics, animation state machine and broadcast-style camera
- Data-driven clubs, squads, kits and player attributes

## Migration order
1. Project opens and builds on Android; landscape and input are verified.
2. Pitch, goals, ball physics and camera.
3. One fully rigged player with locomotion, turns, pass, shot and tackle animations.
4. Modular appearance system: head/face, eyes, brows, hair, facial hair, body, kit and boots.
5. Two-player ball interaction and goalkeeper.
6. Full 11v11 team AI and match rules.
7. Team selection, databases, match UI, audio and polish.

## Asset policy
- Preserve existing PNG atlases as reference material only.
- Do not treat a four-view 2D sprite sheet as a 3D model.
- Use properly licensed 3D meshes, humanoid rigs, animation clips and modular mesh/material variants.
- Keep player appearance and roster data separate from runtime scene objects.

## Deployment
Render's current static-site service can continue serving the archived web prototype and documentation. It does not compile Unity projects. Unity builds must be made with the Unity Editor or a configured Unity build runner; Android APK/AAB and WebGL are separate build targets.
