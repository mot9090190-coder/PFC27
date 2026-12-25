# PFC27 squad data sources

The roster importer currently combines these public datasets. Names and squad membership are imported as published; missing ratings, shirt numbers, dates or positions are not fabricated.

- **ewenme/squads** — historical European club squads, 2004/05–2020/21. Its README identifies Transfermarkt as the upstream source. PFC27 imports player names, positions, birth dates and nationalities.
- **footballcsv/cache.footballsquads** — historical club squad sheets. The repository is marked CC0-1.0; it supplies shirt numbers, positions and, where present, nationality and date of birth.
- **OpenFootballBase-Data** — evaluated as an additional source because it documents season-by-season squads and broader league coverage. Its current release archive returned HTTP 404 in the import workflow, so those rows are **not included** in the current PFC27 database yet. Upstream licensing is Wikipedia CC BY-SA 4.0 and Wikidata CC0.

The importer only accepts a club-season roster when at least 12 distinct players have usable position data. Club lists without a sourced roster remain separate from player-roster coverage.
