# PFC27 squad data sources

The importer keeps source season and source dataset explicit. Missing shirt numbers, ratings, positions or personal details are left blank rather than invented.

- **EA SPORTS FC 27 player database snapshot — 12 September 2026** — primary source for the 2026/27 player identities, club assignments, positions, nationality, birth dates, overall ratings, height/weight, preferred foot, skill moves and core attributes. The source CSV identifies the edition as `fc27` and includes both men's and women's rows; PFC27 imports the men's data.
- **KAZ-Football** — 2026 Kazakhstan Premier League club squad sheets, including shirt numbers and position groups where published. Kazakhstan is not included as a licensed domestic league in the FC27 database, so its real-world squads are imported separately.
- **ewenme/squads** — historical European club squads, including England, Spain, Germany, Italy, France, Netherlands and Russia.
- **footballcsv/cache.footballsquads** — historical club squad sheets for the 2007/08 and 2016/17 imports, including Brazil, China and MLS.
- **Saudi Pro League squad history / SPL player dataset** — historical 2016/17 and current Saudi player records where available; the FC27 snapshot takes priority for 2026/27.

## SoFIFA availability

SoFIFA documents a partner API for league, team and squad data at https://sofifa.com/document. The API returned HTTP 403 from the automated import runner, so it is **not** treated as a successfully imported source and no SoFIFA data is claimed in the generated roster. The FC27 snapshot dated 12 September 2026 is used instead because it is the newer season-matched database available to the importer.

## Verified generated coverage

| Season | Club-season entries | Player-season entries |
|---|---:|---:|
| 2007/08 | 275 | 9,206 |
| 2016/17 | 297 | 10,525 |
| 2026/27 | 215 | 5,984 |

The 2026/27 pack currently has verified squads in 13 competitions. Kazakhstan contributes all 16 Premier League clubs and 413 player entries. Current gaps: Russia has no 2026/27 roster pack; Ukraine currently has 2 clubs / 71 players, and Brazil 1 club / 26 players. Club catalogues may contain more clubs than the verified roster pack.

## Coverage caveats

The FC27 player database contains the licensed competitions represented in the game, not every real-world 2026/27 domestic league. Kazakhstan remains sourced from KAZ-Football. Russia and any other absent competitions require separate current squad sources. The importer counts a club as having a usable squad only when at least 12 distinct players with position data are present.

Club lists and verified player-roster coverage are tracked separately. Calendar-year Kazakhstan squads are mapped to PFC27's 2026/27 selector label.

Data source repository: https://github.com/LakshmiKanth11/EA_FC_ANALYSIS
Kazakhstan squad source: https://kaz-football.kz/26/ast26.shtml
Historical squad sources: https://github.com/ewenme/squads and https://github.com/footballcsv/cache.footballsquads
