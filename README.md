# PFC27 — PIXEL FOOTBALL CAREER 27

PFC27 is an original browser-based pixel football game. The current build is a playable prototype, not a finished commercial-quality football simulator.

## Playable systems
- 11v11 real-time match prototype with movement, possession, passing, through balls, crosses, shots, tackles, match clock and score.
- Procedural pixel footballers with idle, run, sprint, dribble, pass, shot, cross, tackle, header, celebration and goalkeeper-dive clips.
- Match setup with league, club, season, difficulty, match length and weather selectors.
- Starter player editor.
- Settings page with the FUZ promo mode.
- Friend match prototype using PeerJS/WebRTC data connections. The host creates a room code; the friend joins with that code. This still requires browser testing on real devices and networks.

## Leagues
The selector currently contains 14 league catalogues: England, Spain, Germany, Italy, France, Türkiye, Netherlands, Russia, Kazakhstan, Ukraine, China, MLS, Saudi Arabia and Brazil. Clubs without an imported player roster are playable with generic match squads.

## Season databases
- 2026/27: separate roster pack for six clubs.
- 2025/26: separate roster pack for six clubs.
- 2016/17: historical starter roster pack for Arsenal, Manchester City, Liverpool, Barcelona, Real Madrid and Bayern Munich. The displayed ratings are original PFC27 estimates, not copied FIFA/SoFIFA ratings. Shirt numbers remain blank until verified.
- Historical club lists are available for the 14 leagues; they do not imply that every club has a fully imported historical player roster.

The official EA FIFA 17 club/league list was used as a reference for supported 2016/17 competitions and club membership: https://www.easports.com/es/fifa/noticias/2016/fifa-17-leagues-and-teams

## Development
- Match simulation: `src/engine.js`
- Animation controller: `src/animation.js`
- Peer-to-peer transport: `src/online.js`
- Season and league data: `src/data/`
- Automated regression tests: run `npm test`
- GitHub Actions test workflow: `.github/workflows/tests.yml`

## Important status
Recent code changes have been committed to GitHub, but the browser game has not yet been tested on Android/iOS, the online mode has not been verified with two real devices, and no live deployment has been confirmed. Do not treat the current prototype as fully tested.
