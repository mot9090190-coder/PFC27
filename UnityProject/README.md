# PFC27 Unity Edition

This folder starts the Unity replacement for the browser prototype. Target: Unity 6 LTS, Universal Render Pipeline, Android first, landscape orientation.

## Open
1. Install Unity Hub and a Unity 6 LTS editor with Android Build Support.
2. In Unity Hub choose **Add > Add project from disk** and select this folder.
3. Open the project and allow package import.
4. Create a scene named `Main` under `Assets/Scenes`, add an empty GameObject named `PFC27`, and attach `PFCGameBootstrap`.
5. Add the provided scripts to their corresponding GameObjects as the scene is assembled.

## Current status
This is a clean Unity foundation, not a finished game and not yet a compiled APK/WebGL build. The old browser prototype remains in the repository as a reference until each system is replaced and verified.

## Visual direction
The uploaded `assets/base-player-4-views.png` is retained as a reference asset. The final player system is intended to use actual 3D humanoid meshes, rigged animation and modular appearance parts (head, hair, eyes, facial hair, kit, boots), not stretch or recolour the old 2D sheet.
