# PFC27 squad data sources

The importer keeps the source season and source dataset explicit. Missing shirt numbers, ratings, positions or personal details are left blank rather than invented.

- **SoFIFA API (FC 26 latest roster)** — primary player ratings and squad source for the 2026/27 game season. Imports the latest available FC 26 roster, player identities, clubs, positions, nationality, birth date, overall rating, physical profile, foot, skill moves and core attributes. The API documents roster, league, team and player endpoints. PFC27 links to SoFIFA in the game footer for attribution.
- **KAZ-Football** — 2026 Kazakhstan Premier League club squad sheets, including shirt numbers and position groups where published. Kazakhstan is not represented as a licensed domestic league in the SoFIFA roster, so it remains a separately sourced real-world league.
- **ewenme/squads** — historical European club squads, including England, Spain, Germany, Italy, France, Netherlands and Russia.
- **footballcsv/cache.footballsquads** — historical club squad sheets for the 2007/08 and 2016/17 imports, including Brazil, China and MLS.
- **Saudi Pro League squad history / SPL player dataset** — historical 2016/17 and current Saudi player records where available; current SoFIFA squad data takes priority for 2026/27.

## Coverage caveats

SoFIFA reflects the clubs and players included in its FC 26 roster, not every real-world 2026/27 domestic league. The 2026/27 selector uses SoFIFA for the licensed competitions represented in the database; Kazakhstan remains sourced from KAZ-Football. Russia, Ukraine and China may require separate real-world squad sources where they are absent from the FC roster. The importer records only teams with at least 12 distinct players with usable position data.

Club lists and verified player-roster coverage are tracked separately. The calendar-year Kazakhstan squads are mapped to PFC27's 2026/27 selector label.

API documentation: https://sofifa.com/document
SoFIFA: https://sofifa.com
