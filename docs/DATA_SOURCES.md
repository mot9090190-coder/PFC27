# PFC27 squad data sources

The importer keeps the source season and source dataset explicit. Missing shirt numbers, ratings, positions or personal details are left blank rather than invented.

- **ewenme/squads** — historical European club squads, including England, Spain, Germany, Italy, France, Netherlands and Russia.
- **footballcsv/cache.footballsquads** — historical club squad sheets for the 2007/08 and 2016/17 imports, including Brazil, China and MLS.
- **EA FC 27 public ratings API snapshot** — current FC27 men's player database, snapshot dated 12 September 2026. PFC27 imports player identity, club, league, position, nationality, birth date, overall rating, physical profile, foot, skill moves and core attributes for the leagues represented in the snapshot.
- **KAZ-Football** — 2026 Kazakhstan Premier League club squad sheets, including shirt numbers and position groups where published.

## Coverage caveats

FC27's licensed database does not include every real-world domestic league. In particular, the current snapshot has only selected Ukrainian and Brazilian clubs, and no Russian or Kazakh domestic league. Kazakhstan is therefore imported separately from KAZ-Football; Russia remains a separate coverage gap. Calendar-year source seasons such as Brazil/China/MLS and Kazakhstan are mapped to PFC27's 2026/27 selector label.

Club lists and verified player-roster coverage are tracked separately. The importer only counts a club as having a full roster when at least 12 distinct players with usable position data are present.
