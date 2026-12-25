#!/usr/bin/env python3
"""Import real season squads from OpenFootballBase into PFC27's compact JS format.

Source data is released as Parquet by OpenFootballBase-Data. Wikipedia-derived
squad data is CC BY-SA 4.0; Wikidata is CC0. Keep this attribution in the game.
"""
from __future__ import annotations
import io, json, re, tarfile, urllib.request
from pathlib import Path
import duckdb

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/data/imported-rosters.js"
REPO = "florentfougeres/OpenFootballBase-Data"
SEASONS = ("2007-08", "2016-17", "2026-27")
LEAGUE_CODES = {
    "ENG-PL":"eng", "ESP-LL":"esp", "GER-BL":"ger", "ITA-SA":"ita",
    "FRA-L1":"fra", "TUR-SL":"tur", "NED-ED":"ned", "RUS-PL":"rus",
    "UKR-PL":"ukr", "BRA-SA":"bra", "USA-MLS":"mls",
}
ALIASES = {
    "manchester city":"Manchester City", "manchester united":"Manchester United",
    "real madrid":"Real Madrid", "atletico madrid":"Atlético de Madrid",
    "athletic bilbao":"Athletic Club", "inter milan":"Inter", "ac milan":"AC Milan",
    "bayern munich":"Bayern Munich", "paris saint germain":"Paris Saint-Germain",
    "psv eindhoven":"PSV", "ajax amsterdam":"Ajax", "feyenoord rotterdam":"Feyenoord",
    "zenit saint petersburg":"Zenit", "cska moscow":"CSKA Moscow",
    "dynamo kyiv":"Dynamo Kyiv", "shakhtar donetsk":"Shakhtar Donetsk",
    "los angeles fc":"Los Angeles FC", "inter miami cf":"Inter Miami",
    "flamengo":"Flamengo", "palmeiras":"Palmeiras", "sao paulo":"São Paulo",
}
def norm(value):
    value = value.lower().replace("&", "and")
    value = re.sub(r"[^a-z0-9]+", " ", value).strip()
    for suffix in (" football club", " fc", " cf", " afc", " sc", " f c"):
        if value.endswith(suffix): value = value[:-len(suffix)].strip()
    return value

def group(position):
    p = (position or "").lower()
    if any(x in p for x in ("goalkeeper", "goal keeper", "keeper")) or p in ("gk","g"): return "GK"
    if any(x in p for x in ("defend", "back")) or p in ("df","def"): return "DEF"
    if any(x in p for x in ("forward", "striker", "winger", "attack")) or p in ("fw","st","f"): return "FWD"
    if any(x in p for x in ("midfield", "midfielder")) or p in ("mf","mid"): return "MID"
    return None

def main():
    api = f"https://api.github.com/repos/{REPO}/releases/tags/data-1.54.0"
    req = urllib.request.Request(api, headers={"Accept":"application/vnd.github+json","User-Agent":"PFC27-roster-import"})
    release = json.load(urllib.request.urlopen(req, timeout=60))
    assets = [a for a in release.get("assets",[]) if a["name"].endswith("-data.tar.gz")]
    if not assets: raise RuntimeError("Latest OpenFootballBase release has no *-data.tar.gz asset")
    req = urllib.request.Request(assets[0]["browser_download_url"], headers={"User-Agent":"PFC27-roster-import"})
    archive = urllib.request.urlopen(req, timeout=180).read()
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as tf:
        members = [m for m in tf.getmembers() if m.isfile() and (m.name.endswith(".parquet") or m.name.endswith("manifest.json"))]
        temp = ROOT / ".roster-import-tmp"
        temp.mkdir(exist_ok=True)
        tf.extractall(temp, members=members, filter="data")
    files = list((temp / "squad").glob("*.parquet"))
    if not files: raise RuntimeError("No squad Parquet files found in release archive")
    con = duckdb.connect()
    rows = []
    for season in SEASONS:
        matches = [str(p) for p in files if p.name.startswith(season)]
        if not matches: continue
        query = "SELECT season, competition, club, player, shirt_number, position FROM read_parquet(?)"
        rows.extend(con.execute(query, [matches]).fetchall())
    con.close()
    # Catalog names are read from the existing JS source so this importer never
    # invents clubs. Matching is conservative; unmatched source clubs are skipped.
    catalog_text = (ROOT / "src/data/leagues.js").read_text(encoding="utf-8")
    club_blocks = re.findall(r"clubs:\[([^]]*)\]", catalog_text)
    catalog_names = {name for block in club_blocks for name in re.findall(r"'([^']+)'", block)}
    historical_block = catalog_text.split("export const historical2016_17Clubs", 1)[-1].split("};", 1)[0]
    catalog_names.update(re.findall(r"'([^']+)'", historical_block))
    catalog_by_norm = {norm(name): name for name in catalog_names}
    out = {}
    season_clubs = {}
    for season, competition, club, player, number, position in rows:
        league_id = LEAGUE_CODES.get(competition)
        if not league_id: continue
        canonical = ALIASES.get(norm(club), catalog_by_norm.get(norm(club), club))
        role = group(position)
        if not role or not player: continue
        season_label = season.replace("-", "/")
        season_clubs.setdefault(season_label, {}).setdefault(league_id, set()).add(canonical)
        out.setdefault(season_label, {}).setdefault(canonical, []).append({
            "name": player, "number": number if isinstance(number, int) else None, "group": role
        })
    # Deduplicate while preserving source order and discard suspiciously tiny squads.
    for season, clubs in out.items():
        for club, players in list(clubs.items()):
            seen=set(); unique=[]
            for p in players:
                key=p["name"].casefold()
                if key not in seen: seen.add(key); unique.append(p)
            if len(unique) >= 14: clubs[club]=unique
            else: del clubs[club]
    for season, leagues in season_clubs.items():
        for league, clubs in list(leagues.items()):
            leagues[league] = {club for club in clubs if len(out.get(season, {}).get(club, [])) >= 14}
            if not leagues[league]: del leagues[league]
    payload = json.dumps(out, ensure_ascii=False, separators=(",",":"))
    clubs_payload = json.dumps({season:{league:sorted(clubs) for league,clubs in leagues.items()} for season,leagues in season_clubs.items()}, ensure_ascii=False, separators=(",",":"))
    OUT.write_text(
        "// Generated by scripts/import-openfootballbase.py. Do not edit by hand.\n"
        "// Attribution: OpenFootballBase-Data; squad rows sourced from Wikipedia (CC BY-SA 4.0), Wikidata (CC0).\n"
        f"export const importedRosters = {payload};\n"
        f"export const importedSeasonClubs = {clubs_payload};\n"
        f"export const importedRosterMeta = {{ generatedAt: {json.dumps(release.get('published_at'))}, source: 'OpenFootballBase-Data {release.get('tag_name','latest')}' }};\n",
        encoding="utf-8"
    )
    print("Imported", sum(len(v) for v in out.values()), "club-season squads across", len(out), "seasons")
    print("Source release:", release.get("tag_name"))

if __name__ == "__main__":
    main()
