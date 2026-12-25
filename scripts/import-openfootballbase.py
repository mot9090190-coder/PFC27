#!/usr/bin/env python3
"""Build PFC27 historical squad data from the public ewenme/squads CSV archive.

Source: https://github.com/ewenme/squads
The source documents Transfermarkt as its upstream source. Names, positions,
birth dates and nationalities are imported; PFC27 does not invent shirt numbers.
"""
from __future__ import annotations
import csv, io, json, re, urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/data/imported-rosters.js"
BASE = "https://raw.githubusercontent.com/ewenme/squads/master/data"
FILES = {
    "eng": "premier_league.csv",
    "esp": "primera_division.csv",
    "ger": "1_bundesliga.csv",
    "ita": "serie_a.csv",
    "fra": "ligue_1.csv",
    "ned": "eredivisie.csv",
    "rus": "premier_liga.csv",
}
SEASONS = {"2007/08": "2007", "2016/17": "2016"}
POSITION_GROUPS = {
    "goalkeeper": "GK", "centre-back": "DEF", "left-back": "DEF",
    "right-back": "DEF", "sweeper": "DEF", "defender": "DEF",
    "defensive midfield": "MID", "central midfield": "MID",
    "attacking midfield": "MID", "left midfield": "MID",
    "right midfield": "MID", "midfielder": "MID",
    "centre-forward": "FWD", "second striker": "FWD",
    "left winger": "FWD", "right winger": "FWD", "striker": "FWD",
    "forward": "FWD",
}
ALIASES = {
    "manchester city": "Manchester City", "manchester united": "Manchester United",
    "tottenham hotspur": "Tottenham Hotspur", "west ham united": "West Ham United",
    "borussia mönchengladbach": "Borussia Mönchengladbach",
    "bayer 04 leverkusen": "Bayer Leverkusen", "bayer leverkusen": "Bayer Leverkusen",
    "fc bayern münchen": "Bayern Munich", "bayern munich": "Bayern Munich",
    "inter milan": "Inter", "fc internazionale": "Inter",
    "ac milan": "Milan", "as roma": "Roma", "ss lazio": "Lazio",
    "paris saint-germain": "Paris Saint-Germain", "psg": "Paris Saint-Germain",
    "zenit st. petersburg": "Zenit", "zenit saint petersburg": "Zenit",
    "spartak moskau": "Spartak Moscow", "cska moskau": "CSKA Moscow",
    "lokomotive moskau": "Lokomotiv Moscow",
    "ajax amsterdam": "Ajax", "psv eindhoven": "PSV",
    "feyenoord rotterdam": "Feyenoord", "az alkmaar": "AZ Alkmaar",
}
def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", (s or "").lower()).strip()

def group_for(position):
    p = norm(position)
    for label, group in POSITION_GROUPS.items():
        if norm(label) == p:
            return group
    if "goal" in p: return "GK"
    if "back" in p or "defen" in p: return "DEF"
    if "mid" in p: return "MID"
    if "wing" in p or "strik" in p or "forward" in p or "attack" in p: return "FWD"
    return None

def download(url):
    req = urllib.request.Request(url, headers={"User-Agent": "PFC27-roster-import/1.0"})
    with urllib.request.urlopen(req, timeout=90) as response:
        return response.read().decode("utf-8-sig")

def download_bytes(url):
    req = urllib.request.Request(url, headers={"User-Agent": "PFC27-roster-import/1.0"})
    with urllib.request.urlopen(req, timeout=180) as response:
        return response.read()

def main():
    rosters = defaultdict(lambda: defaultdict(list))
    season_clubs = defaultdict(lambda: defaultdict(set))
    total_rows = 0
    for season, year in SEASONS.items():
        for league_id, filename in FILES.items():
            url = f"{BASE}/{year}/{filename}"
            try:
                raw = download(url)
            except Exception as exc:
                print(f"SKIP {season} {league_id}: {exc}")
                continue
            reader = csv.DictReader(io.StringIO(raw))
            added = 0
            for row in reader:
                club = (row.get("club_name") or "").strip()
                name = (row.get("player_name") or "").strip()
                group = group_for(row.get("position") or "")
                if not club or not name or not group:
                    continue
                canonical = ALIASES.get(norm(club), club)
                player = {
                    "name": name, "number": None, "group": group,
                    "position": (row.get("position") or "").strip(),
                    "nationality": (row.get("nationality") or "").strip(),
                    "dateOfBirth": (row.get("date_of_birth") or "").strip(),
                }
                bucket = rosters[season][canonical]
                if not any(p["name"] == name for p in bucket):
                    bucket.append(player)
                    added += 1
                    season_clubs[season][league_id].add(canonical)
            total_rows += added
            print(f"{season} {league_id}: {added} player rows")
    # 2026/27 English top-flight club squads. The source has a calendar-year
    # folder and includes the clubs it has published; only PFC27 Premier League
    # clubs are accepted, so Championship entries are ignored.
    current_names = {
        "AFC_Bournemouth_989_2026.csv": "Bournemouth",
        "Arsenal_FC_11_2026.csv": "Arsenal",
        "Aston_Villa_405_2026.csv": "Aston Villa",
        "Brentford_FC_1148_2026.csv": "Brentford",
        "Brighton_and_Hove_Albion_1237_2026.csv": "Brighton & Hove Albion",
        "Chelsea_FC_631_2026.csv": "Chelsea",
        "Crystal_Palace_873_2026.csv": "Crystal Palace",
        "Everton_FC_29_2026.csv": "Everton",
        "Fulham_FC_931_2026.csv": "Fulham",
        "Leeds_United_399_2026.csv": "Leeds United",
        "Liverpool_FC_31_2026.csv": "Liverpool",
        "Manchester_City_281_2026.csv": "Manchester City",
        "Manchester_United_985_2026.csv": "Manchester United",
        "Newcastle_United_762_2026.csv": "Newcastle United",
        "Nottingham_Forest_703_2026.csv": "Nottingham Forest",
        "Sunderland_AFC_289_2026.csv": "Sunderland",
        "Tottenham_Hotspur_148_2026.csv": "Tottenham Hotspur",
    }
    try:
        for filename, club in current_names.items():
            url = f"https://raw.githubusercontent.com/Samoilov2004/premier_league_dataset/main/dataset/DATA_CSV/Season_2026/{filename}"
            try:
                raw = download(url)
            except Exception:
                continue
            for row in csv.DictReader(io.StringIO(raw)):
                name = (row.get("name") or "").strip()
                group = group_for(row.get("position") or "")
                if not name or not group:
                    continue
                nationality = (row.get("nationality") or "").strip().strip("[]").replace("'", "")
                number_text = (row.get("jerseyNumber") or "").strip()
                try:
                    number = int(number_text) if number_text else None
                except ValueError:
                    number = None
                player = {
                    "name": name, "number": number, "group": group,
                    "position": (row.get("position") or "").strip(),
                    "nationality": nationality,
                    "dateOfBirth": (row.get("dateOfBirth") or "").strip(),
                }
                bucket = rosters["2026/27"][club]
                if not any(p["name"] == name for p in bucket):
                    bucket.append(player)
                    season_clubs["2026/27"]["eng"].add(club)
                    total_rows += 1
        print(f"2026/27 eng: {len(season_clubs['2026/27']['eng'])} clubs")
    except Exception as exc:
        print(f"2026/27 English squads unavailable: {exc}")

    # Supplement the CSV archive with real club squad sheets from footballcsv.
    # This source covers several additional top-flight leagues and includes shirt numbers.
    import zipfile
    import io as _io
    source_zip_url = "https://codeload.github.com/footballcsv/cache.footballsquads/zip/refs/heads/master"
    source_folders = {
        "eng": "faprem", "esp": "laliga", "ita": "seriea", "fra": "ligue1",
        "ned": "ere", "rus": "rfpl", "tur": "superl", "ukr": "upl",
    }
    source_roots = {
        "eng": "eng", "esp": "spain", "ita": "italy", "fra": "france",
        "ned": "netherl", "rus": "russia", "tur": "turkey", "ukr": "ukraine",
    }
    extra_aliases = {
        "athletic bilbao": "Athletic Club", "atletico madrid": "Atlético de Madrid",
        "deportivo la coruna": "Deportivo La Coruña", "real sociedad": "Real Sociedad",
        "real betis": "Real Betis", "manchester city": "Manchester City",
        "manchester united": "Manchester United", "west bromwich albion": "West Bromwich Albion",
        "west ham united": "West Ham United", "tottenham hotspur": "Tottenham Hotspur",
        "newcastle united": "Newcastle United", "stoke city": "Stoke City",
        "swansea city": "Swansea City", "west ham": "West Ham United",
        "paris saint germain": "Paris Saint-Germain", "saint etienne": "Saint-Étienne",
        "olympique lyonnais": "Lyon", "olympique marseille": "Marseille",
        "internazionale": "Inter", "ac milan": "Milan", "as roma": "Roma",
        "ss lazio": "Lazio", "fenerbahce": "Fenerbahçe", "besiktas": "Beşiktaş",
        "galatasaray": "Galatasaray", "trabzonspor": "Trabzonspor",
        "metalist kharkiv": "Metalist Kharkiv", "dynamo kyiv": "Dynamo Kyiv",
        "shakhtar donetsk": "Shakhtar Donetsk",
    }
    try:
        archive = download_bytes(source_zip_url)
        with zipfile.ZipFile(_io.BytesIO(archive)) as zf:
            for season, year_folder in (("2007/08", "2007-2008"), ("2016/17", "2016-2017")):
                for league_id, folder in source_folders.items():
                    root = source_roots[league_id]
                    prefix = f"cache.footballsquads-master/{root}/{year_folder}/{folder}/"
                    for member in zf.namelist():
                        if not member.startswith(prefix) or not member.endswith(".txt") or member.endswith("/README.md"):
                            continue
                        raw_text = zf.read(member).decode("utf-8-sig", errors="replace")
                        lines = raw_text.splitlines()
                        if not lines:
                            continue
                        title_match = re.match(r"=\s*(.*?)\s+-\s+", lines[0])
                        if not title_match:
                            continue
                        raw_club = title_match.group(1).strip()
                        club = extra_aliases.get(norm(raw_club), ALIASES.get(norm(raw_club), raw_club))
                        reader_lines = []
                        for line in lines[1:]:
                            if line.strip().lower().startswith("== past players"):
                                break
                            if line.strip() and not line.strip().startswith("="):
                                reader_lines.append(line)
                        if not reader_lines:
                            continue
                        rows = csv.reader(reader_lines, skipinitialspace=True)
                        try:
                            headers = [h.strip().lower() for h in next(rows)]
                        except StopIteration:
                            continue
                        added = 0
                        for cols in rows:
                            if len(cols) < 3:
                                continue
                            row = {headers[i]: (cols[i].strip() if i < len(cols) else "") for i in range(len(headers))}
                            name = row.get("name", "").strip()
                            pos = row.get("pos", row.get("position", "")).strip().upper()
                            group = {"G":"GK","D":"DEF","M":"MID","F":"FWD"}.get(pos)
                            if not name or not group:
                                continue
                            try:
                                number = int(row.get("number", ""))
                            except (TypeError, ValueError):
                                number = None
                            nationality = row.get("nat", row.get("nationality", "")).strip()
                            dob = row.get("date of birth", row.get("dob", "")).strip()
                            player = {
                                "name": name, "number": number, "group": group,
                                "position": pos, "nationality": nationality, "dateOfBirth": dob,
                            }
                            bucket = rosters[season][club]
                            if not any(norm(p["name"]) == norm(name) for p in bucket):
                                bucket.append(player)
                                added += 1
                        if added:
                            season_clubs[season][league_id].add(club)
            print("footballcsv supplement imported")
    except Exception as exc:
        print(f"footballcsv supplement unavailable: {exc}")


    # Broad international coverage from OpenFootballBase (Wikipedia CC BY-SA 4.0,
    # Wikidata CC0). Its release contains one Parquet squad file per season.
    try:
        import tarfile, tempfile, duckdb
        release_url = "https://github.com/florentfougeres/OpenFootballBase-Data/releases/download/data-1.54.0/openfootballbase-data.tar.gz"
        archive = download_bytes(release_url)
        competition_leagues = {
            "ENG-PL":"eng", "ESP-LL":"esp", "DEU-BL":"ger", "ITA-SA":"ita",
            "FRA-L1":"fra", "NLD-ED":"ned", "TUR-SL":"tur", "RUS-L1":"rus",
            "UKR-PL":"ukr", "USA-MLS":"mls", "SAU-PL":"ksa", "BRA-SA":"bra",
            "CHN-CSL":"chn",
        }
        league_source = (ROOT / "src/data/leagues.js").read_text(encoding="utf-8")
        candidates = defaultdict(dict)
        def key_name(value):
            value = norm(value)
            value = re.sub(r"\b(football club|f c|c f|a f c|fc|cf|afc|s c|s k|a c|sc|sk|club|calcio|societa sportiva|r c d|r c|s s|a s)\b", " ", value)
            return re.sub(r"\s+", " ", value).strip()
        def register_candidates(league_id, names):
            for canonical in names:
                for key in {norm(canonical), key_name(canonical)}:
                    if key:
                        candidates[league_id].setdefault(key, canonical)
        for match in re.finditer(r"\{id:'(\w+)'[^}]*?clubs:\[(.*?)\]\}", league_source, re.S):
            register_candidates(match.group(1), re.findall(r"'([^']*)'", match.group(2)))
        for block_name in ("historical2016_17Clubs", "historical2007_08Clubs"):
            block = re.search(rf"export const {block_name} = \{{(.*?)\n\}};", league_source, re.S)
            if block:
                for line in block.group(1).splitlines():
                    row = re.match(r"\s*(\w+):\[(.*?)\],?\s*$", line)
                    if row:
                        register_candidates(row.group(1), re.findall(r"'([^']*)'", row.group(2)))
        aliases = {
            ("esp","athletic bilbao"):"Athletic Club", ("esp","atletico madrid"):"Atlético de Madrid",
            ("esp","deportivo la coruna"):"Deportivo La Coruña", ("ita","inter milan"):"Inter",
            ("ita","ac milan"):"Milan", ("ita","as roma"):"Roma", ("ita","ss lazio"):"Lazio",
            ("eng","man utd"):"Manchester United", ("eng","man city"):"Manchester City",
            ("tur","fenerbahce"):"Fenerbahçe", ("tur","besiktas"):"Beşiktaş",
            ("tur","galatasaray"):"Galatasaray", ("ukr","shakhtar donetsk"):"Shakhtar Donetsk",
            ("ukr","dynamo kyiv"):"Dynamo Kyiv", ("mls","inter miami"):"Inter Miami",
            ("ksa","al hilal"):"Al-Hilal", ("ksa","al nassr"):"Al-Nassr",
            ("ksa","al ittihad"):"Al-Ittihad", ("ksa","al ahli"):"Al-Ahli",
            ("bra","flamengo"):"Flamengo", ("bra","palmeiras"):"Palmeiras",
        }
        with tempfile.TemporaryDirectory() as temp_dir:
            with tarfile.open(fileobj=_io.BytesIO(archive), mode="r:gz") as tar:
                selected = []
                for member in tar.getmembers():
                    if member.isfile() and re.search(r"/squad/(2007-08|2016-17|2026-27)\.[^/]+\.parquet$", member.name):
                        selected.append(member)
                for member in selected:
                    match = re.search(r"/squad/(2007-08|2016-17|2026-27)\.[^/]+\.parquet$", member.name)
                    season = {"2007-08":"2007/08","2016-17":"2016/17","2026-27":"2026/27"}[match.group(1)]
                    target = Path(temp_dir) / (season.replace("/","-") + ".parquet")
                    target.write_bytes(tar.extractfile(member).read())
                    con = duckdb.connect()
                    rows = con.execute(
                        "SELECT competition, club, player, shirt_number, position, nationality FROM read_parquet(?)",
                        [str(target)]
                    ).fetchall()
                    con.close()
                    added = 0
                    for competition, source_club, name, shirt_number, position, nationality in rows:
                        league_id = competition_leagues.get(competition)
                        if not league_id or not name:
                            continue
                        pos = (position or "").upper()
                        group = {"GK":"GK","DF":"DEF","MF":"MID","FW":"FWD"}.get(pos)
                        if not group:
                            continue
                        raw_key = norm(source_club)
                        club = aliases.get((league_id, raw_key)) or candidates[league_id].get(raw_key) or candidates[league_id].get(key_name(source_club))
                        if not club:
                            reduced = key_name(source_club)
                            for candidate_key, candidate_name in candidates[league_id].items():
                                if reduced.endswith(" " + candidate_key) or candidate_key.endswith(" " + reduced):
                                    club = candidate_name
                                    break
                        if not club:
                            continue
                        try:
                            number = int(shirt_number) if shirt_number is not None else None
                        except (TypeError, ValueError):
                            number = None
                        player = {
                            "name": name, "number": number, "group": group,
                            "position": pos, "nationality": nationality or "", "dateOfBirth": "",
                        }
                        bucket = rosters[season][club]
                        if not any(norm(p["name"]) == norm(name) for p in bucket):
                            bucket.append(player)
                            season_clubs[season][league_id].add(club)
                            added += 1
                    print(f"OpenFootballBase {season}: {competition} imported {added} rows")
        print("OpenFootballBase release imported")
    except Exception as exc:
        print(f"OpenFootballBase release unavailable: {exc}")

    # Keep clubs only when a usable squad of at least 12 distinct players exists.
    for season in list(season_clubs):
        for league_id in list(season_clubs[season]):
            valid = {club for club in season_clubs[season][league_id]
                     if len(rosters[season][club]) >= 12}
            season_clubs[season][league_id] = valid
            for club in list(rosters[season]):
                if club not in valid and not any(club in clubs for clubs in season_clubs[season].values()):
                    rosters[season].pop(club, None)
            if not valid:
                season_clubs[season].pop(league_id, None)
    clean_rosters = {season: {club: players for club, players in clubs.items()}
                     for season, clubs in rosters.items()}
    clean_clubs = {season: {league: sorted(clubs) for league, clubs in leagues.items()}
                   for season, leagues in season_clubs.items()}
    OUT.write_text(
        "// Generated by scripts/import-openfootballbase.py. Do not edit by hand.\n"
        "// Sources: ewenme/squads and footballcsv/cache.footballsquads (historical squad data).\n"
        f"export const importedRosters = {json.dumps(clean_rosters, ensure_ascii=False, separators=(',', ':'))};\n"
        f"export const importedSeasonClubs = {json.dumps(clean_clubs, ensure_ascii=False, separators=(',', ':'))};\n"
        "export const importedRosterMeta = { generatedAt: new Date().toISOString(), source: 'ewenme/squads + footballcsv/cache.footballsquads', seasons: ['2007/08','2016/17','2026/27'] };\n",
        encoding="utf-8"
    )
    club_count = sum(len(v) for leagues in clean_clubs.values() for v in leagues.values())
    player_count = sum(len(players) for clubs in clean_rosters.values() for players in clubs.values())
    if club_count < 50 or player_count < 1000:
        raise RuntimeError(f"Import looks incomplete: {club_count} clubs, {player_count} players")
    print(f"IMPORTED {club_count} club-season entries and {player_count} player-season entries")
if __name__ == "__main__":
    main()
