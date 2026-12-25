# PFC27 squad data sources

The importer combines public squad datasets. It stores published names, shirt numbers, positions and nationality where available; missing fields are left blank rather than fabricated.

- **ewenme/squads** — historical European club squads, including England, Spain, Germany, Italy, France, Netherlands and Russia. The upstream README documents Transfermarkt as the source.
- **footballcsv/cache.footballsquads** — historical club squad sheets. PFC27 imports the 2007 and 2016 archive folders for Europe, Brazil, China and MLS; the archive includes player names, shirt numbers, positions and dates of birth.
- **Saudi Pro League squad-history dataset** — historical Saudi squad snapshots from 2011/12 through 2025/26; PFC27 uses the 2016/17 player rows.
- **Saudi Pro League current-season player dataset** — current-season player names, clubs, positions and nationality where present; PFC27 maps the 2026 calendar-season snapshot to 2026/27.

## Season-label caveats

Brazil, China and MLS use calendar-year seasons in the source archive. Their 2007 and 2016 squads are stored under PFC27's 2007/08 and 2016/17 selection labels respectively; they are calendar-year source snapshots, not August-to-May seasons.

## Remaining gaps

The integrated public sources do not yet provide a verified Kazakhstan squad archive for these target seasons, or a Saudi 2007/08 roster. The 2026/27 import currently has verified full club squads only for the 17 English clubs present in the source and the 16 Saudi clubs. Club lists do not count as player-roster coverage. The importer only accepts a club-season squad when at least 12 distinct players have usable position data.
