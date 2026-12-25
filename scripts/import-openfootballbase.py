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
    current_dir = "https://api.github.com/repos/Samoilov2004/premier_league_dataset/contents/dataset/DATA_CSV/Season_2026"
    try:
        listing = json.loads(download(current_dir))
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
        for asset in listing:
            club = current_names.get(asset.get("name"))
            if not club:
                continue
            raw = download(asset["download_url"])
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
        "// Source: ewenme/squads (Transfermarkt-derived historical squad data).\n"
        f"export const importedRosters = {json.dumps(clean_rosters, ensure_ascii=False, separators=(',', ':'))};\n"
        f"export const importedSeasonClubs = {json.dumps(clean_clubs, ensure_ascii=False, separators=(',', ':'))};\n"
        "export const importedRosterMeta = { generatedAt: new Date().toISOString(), source: 'ewenme/squads', seasons: ['2007/08','2016/17','2026/27'] };\n",
        encoding="utf-8"
    )
    club_count = sum(len(v) for leagues in clean_clubs.values() for v in leagues.values())
    player_count = sum(len(players) for clubs in clean_rosters.values() for players in clubs.values())
    if club_count < 50 or player_count < 1000:
        raise RuntimeError(f"Import looks incomplete: {club_count} clubs, {player_count} players")
    print(f"IMPORTED {club_count} club-season entries and {player_count} player-season entries")
if __name__ == "__main__":
    main()
