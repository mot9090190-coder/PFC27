# PFC27 squad data sources

The roster importer combines these public datasets. Names and squad membership are imported as published; missing ratings, shirt numbers, dates or positions are not fabricated.

- **ewenme/squads** — historical European club squads, 2004/05–2020/21. Its README identifies Transfermarkt as the upstream source. PFC27 uses its player name, position, birth date and nationality fields.
- **footballcsv/cache.footballsquads** — historical club squad sheets. The repository is marked CC0-1.0; it supplies shirt numbers, positions and, where present, nationality and date of birth.
- **OpenFootballBase-Data** — season-by-season squads. Its release documents Wikipedia source text as CC BY-SA 4.0 and Wikidata as CC0; the source page and revision are available in the upstream data. PFC27 imports player, shirt number, position and nationality.

The importer only accepts a club-season roster when at least 12 distinct players have usable position data. Club lists without a sourced roster remain separate from player-roster coverage.
