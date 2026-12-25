# PFC27 squad data sources

The importer combines public squad datasets. It stores published names, shirt numbers, positions and nationality where available; missing fields are left blank rather than fabricated.

- **ewenme/squads** — historical European club squads, including England, Spain, Germany, Italy, France, Netherlands and Russia. Upstream README documents Transfermarkt as the source.
- **footballcsv/cache.footballsquads** — historical club squad sheets. PFC27 imports the 2007 and 2016 archive folders for Europe, Brazil, China and MLS; the archive includes player names, shirt numbers, positions and dates of birth.
- **Saudi Pro League Analyzer** — historical Saudi squad snapshots from 2011/12 through 2025/26; PFC27 uses the 2016/17 player rows.
- **TopMarx/spl** — current-season Saudi Pro League player CSV generated from the league fantasy bootstrap; PFC27 uses player name, team, position and nationality where present.

Coverage gaps are kept explicit: the currently integrated public sources do not yet provide a verified Kazakhstan squad archive for these target seasons, nor a Saudi 2007/08 roster. Club lists do not count as player-roster coverage. The importer only accepts a club-season squad when at least 12 distinct players have usable position data.
