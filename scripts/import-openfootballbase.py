#!/usr/bin/env python3
"""Build PFC27 historical squad data from the public ewenme/squads CSV archive.

Source: https://github.com/ewenme/squads
The source documents Transfermarkt as its upstream source. Names, positions,
birth dates and nationalities are imported; PFC27 does not invent shirt numbers.
"""
from __future__ import annotations
import csv, io, json, re, urllib.request, unicodedata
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
    value = unicodedata.normalize("NFKD", (s or "").lower())
    value = "".join(ch for ch in value if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+", " ", value).strip()

def group_for(position):
    p = norm(position)
    if p in {"gk", "goalkeeper"}: return "GK"
    if p in {"cb", "lb", "rb", "lwb", "rwb", "lcb", "rcb", "sw", "def"}: return "DEF"
    if p in {"cdm", "cm", "cam", "lm", "rm", "mid"}: return "MID"
    if p in {"st", "cf", "lw", "rw", "lf", "rf", "fwd"}: return "FWD"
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

def as_int(value):
    try: return int(float(value))
    except (TypeError, ValueError): return None

def download_page(url):
    data = download_bytes(url)
    for encoding in ("utf-8-sig", "cp1251"):
        try: return data.decode(encoding)
        except UnicodeDecodeError: pass
    raise ValueError(f"Unsupported text encoding: {url}")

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
        "bra": "seriea", "chn": "superlge", "mls": "mls",
    }
    source_roots = {
        "eng": "eng", "esp": "spain", "ita": "italy", "fra": "france",
        "ned": "netherl", "rus": "russia", "tur": "turkey", "ukr": "ukraine",
        "bra": "brazil", "chn": "china", "mls": "usa",
    }
    source_years = {
        "eng": {"2007/08": "2007-2008", "2016/17": "2016-2017"},
        "esp": {"2007/08": "2007-2008", "2016/17": "2016-2017"},
        "ita": {"2007/08": "2007-2008", "2016/17": "2016-2017"},
        "fra": {"2007/08": "2007-2008", "2016/17": "2016-2017"},
        "ned": {"2007/08": "2007-2008", "2016/17": "2016-2017"},
        "rus": {"2007/08": "2007-2008", "2016/17": "2016-2017"},
        "tur": {"2007/08": "2007-2008", "2016/17": "2016-2017"},
        "ukr": {"2007/08": "2007-2008", "2016/17": "2016-2017"},
        "bra": {"2007/08": "2007", "2016/17": "2016"},
        "chn": {"2007/08": "2007", "2016/17": "2016"},
        "mls": {"2007/08": "2007", "2016/17": "2016"},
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
        "beijing guo an": "Beijing Guoan", "shandong luneng": "Shandong Luneng",
        "shanghai shenhua": "Shanghai Shenhua", "liaoning huludao": "Liaoning FC",
        "zhejiang lucheng": "Zhejiang Lucheng", "tianjin teda": "Tianjin TEDA",
        "los angeles galaxy": "LA Galaxy", "new york red bulls": "New York Red Bulls",
        "dc united": "D.C. United", "chivas usa": "Chivas USA",
        "kansas city wizards": "Kansas City Wizards", "toronto fc": "Toronto FC",
        "atletico paranaense": "Athletico Paranaense",
        "atletico mineiro": "Atlético Mineiro", "america mineiro": "América Mineiro",
        "sport recife": "Sport Recife", "santa cruz": "Santa Cruz",
        "chapecoense": "Chapecoense", "vitoria": "Vitória",
    }
    try:
        archive = download_bytes(source_zip_url)
        with zipfile.ZipFile(_io.BytesIO(archive)) as zf:
            for season in ("2007/08", "2016/17"):
                for league_id, folder in source_folders.items():
                    root = source_roots[league_id]
                    year_folder = source_years[league_id][season]
                    if league_id == "bra" and season == "2007/08":
                        folder = "campeon"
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



    # Saudi Pro League: season-aligned historical squad snapshots (2011/12-2025/26)
    # plus the current-season fantasy bootstrap. Import only roster fields.
    saudi_aliases = {
        "al ahli": "Al-Ahli", "al ahly": "Al-Ahli", "al hilal": "Al-Hilal",
        "al ittihad": "Al-Ittihad", "al nassr": "Al-Nassr",
        "al shabab": "Al-Shabab", "al ettifaq": "Al-Ettifaq",
        "al taawoun": "Al-Taawoun", "al fateh": "Al-Fateh",
        "al fayha": "Al-Fayha", "al faisaly": "Al-Faisaly",
        "al wehda": "Al-Wehda", "al raed": "Al-Raed",
        "al khaleej": "Al-Khaleej", "al qadsiah": "Al-Qadsiah",
        "al hazem": "Al-Hazem", "al najmah": "Al-Najmah",
        "al kholood": "Al-Kholood", "neom s c": "Neom SC",
        "neom sc": "Neom SC", "al okhdood": "Al-Okhdood",
        "al riyadh": "Al-Riyadh", "damac": "Damac",
    }
    try:
        history_url = "https://raw.githubusercontent.com/AbdulmajeedSalmeen/saudi-pro-league-analyzer/main/data/squad_history_clean.csv"
        history = csv.DictReader(io.StringIO(download(history_url)))
        for row in history:
            if row.get("season") != "2016/17":
                continue
            club = saudi_aliases.get(norm(row.get("team")), row.get("team", "").strip())
            name = (row.get("player_name") or "").strip()
            pos = (row.get("position") or "").strip()
            group = group_for(pos)
            if not name or not group:
                continue
            try:
                number = int(float(row.get("shirt_number") or ""))
            except (TypeError, ValueError):
                number = None
            player = {
                "name": name, "number": number, "group": group,
                "position": pos, "nationality": (row.get("nationality") or "").strip(),
                "dateOfBirth": "",
            }
            bucket = rosters["2016/17"][club]
            if not any(norm(p["name"]) == norm(name) for p in bucket):
                bucket.append(player)
                season_clubs["2016/17"]["ksa"].add(club)
        print("Saudi historical squads imported for 2016/17")
    except Exception as exc:
        print(f"Saudi historical squads unavailable: {exc}")

    try:
        current_spl_url = "https://raw.githubusercontent.com/TopMarx/spl/main/data/2026/csv/players.csv"
        current_spl = csv.DictReader(io.StringIO(download(current_spl_url)))
        for row in current_spl:
            name = (row.get("web_name") or row.get("known_name") or row.get("name") or "").strip()
            team = (row.get("team_name") or "").strip()
            club = saudi_aliases.get(norm(team))
            pos = (row.get("position") or "").strip().upper()
            group = {"GK":"GK", "DEF":"DEF", "MID":"MID", "FWD":"FWD"}.get(pos)
            if not club or not name or not group:
                continue
            nationality = (row.get("nationality") or "").strip().strip("[]").replace("'", "")
            player = {
                "name": name, "number": None, "group": group,
                "position": pos, "nationality": nationality, "dateOfBirth": "",
            }
            bucket = rosters["2026/27"][club]
            if not any(norm(p["name"]) == norm(name) for p in bucket):
                bucket.append(player)
                season_clubs["2026/27"]["ksa"].add(club)
        print(f"2026/27 ksa: {len(season_clubs['2026/27']['ksa'])} clubs")
    except Exception as exc:
        print(f"Saudi current squads unavailable: {exc}")


    # 2026/27: full EA FC 27 player database snapshot (12 Sep 2026).
    # The public dataset is pulled from EA's public ratings API and contains
    # current club, league, position, nationality, birth date and ratings.
    # Replace earlier partial English/Saudi snapshots with this unified source.
    rosters["2026/27"] = defaultdict(list)
    season_clubs["2026/27"] = defaultdict(set)
    fc27_leagues = {
        "Premier League": "eng",
        "LALIGA EA SPORTS": "esp",
        "Bundesliga": "ger",
        "Serie A Enilive": "ita",
        "Ligue 1 McDonald's": "fra",
        "Trendyol Süper Lig": "tur",
        "Eredivisie": "ned",
        "MLS": "mls",
        "CSL": "chn",
        "ROSHN Saudi League": "ksa",
        "Ukrayina Liha": "ukr",
        "Liga do Brasil": "bra",
    }
    fc27_aliases = {
        "man utd": "Manchester United", "spurs": "Tottenham Hotspur",
        "nott m forest": "Nottingham Forest", "newcastle utd": "Newcastle United",
        "brighton": "Brighton & Hove Albion", "afc bournemouth": "Bournemouth",
        "ipswich": "Ipswich Town",
        "fc barcelona": "Barcelona", "villarreal cf": "Villarreal",
        "ca osasuna": "Osasuna", "celta": "Celta Vigo", "getafe cf": "Getafe",
        "rc deportivo": "Deportivo La Coruña", "levante ud": "Levante",
        "sevilla fc": "Sevilla", "rcd espanyol": "Espanyol",
        "r racing club": "Racing Santander", "valencia cf": "Valencia",
        "d alaves": "Alavés", "malaga cf": "Málaga",
        "fc bayern munchen": "Bayern Munich", "tsg hoffenheim": "Hoffenheim",
        "leverkusen": "Bayer Leverkusen", "frankfurt": "Eintracht Frankfurt",
        "1 fsv mainz 05": "Mainz 05", "m gladbach": "Borussia Mönchengladbach",
        "sv werder bremen": "Werder Bremen", "1 fc koln": "1. FC Köln",
        "fc schalke 04": "Schalke 04", "fc augsburg": "Augsburg",
        "milano fc": "Milan", "lombardia fc": "Inter", "istanbul basaksehir": "Başakşehir", "ssc napoli": "Napoli",
        "bergamo calcio": "Atalanta", "as roma": "Roma", "latium": "Lazio",
        "paris sg": "Paris Saint-Germain", "rc lens": "Lens", "ol": "Lyon",
        "stade rennais fc": "Rennes", "as monaco": "Monaco",
        "losc lille": "Lille", "om": "Marseille", "toulouse fc": "Toulouse",
        "fc lorient": "Lorient", "stade brestois 29": "Brest",
        "ogc nice": "Nice", "angers sco": "Angers", "aj auxerre": "Auxerre",
        "havre ac": "Le Havre", "estac troyes": "Troyes",
        "gaziantep": "Gaziantep FK", "corum futbol kulubu": "Çorum FK",
        "amed sportif faaliyetler": "Amed Sportif Faaliyetler",
        "erzurumspor futbol kulubu": "Erzurumspor FK",
        "n e c nijmegen": "NEC", "sc heerenveen": "Heerenveen",
        "sc telstar": "Telstar", "sc cambuur": "Cambuur",
        "inter miami cf": "Inter Miami", "chicago fire fc": "Chicago Fire",
        "lafc": "Los Angeles FC", "whitecaps fc": "Vancouver Whitecaps",
        "new england": "New England Revolution", "sounders fc": "Seattle Sounders",
        "red bulls": "New York Red Bulls", "sj earthquakes": "San Jose Earthquakes",
        "philadelphia": "Philadelphia Union", "sporting kc": "Sporting Kansas City",
        "al hilal": "Al-Hilal", "al nassr": "Al-Nassr",
        "al qadsiah": "Al-Qadsiah", "al ahli": "Al-Ahli",
        "al ittihad": "Al-Ittihad", "al shabab": "Al-Shabab",
        "al fateh": "Al-Fateh", "al taawoun": "Al-Taawoun",
        "al khaleej": "Al-Khaleej", "al faisaly": "Al-Faisaly",
        "al riyadh": "Al-Riyadh", "al ettifaq": "Al-Ettifaq",
        "al fayha": "Al-Fayha", "al hazem": "Al-Hazem",
        "al kholood": "Al-Kholood",
        "zhejiang pro": "Zhejiang", "henan fc": "Henan",
        "beijing fc": "Beijing Guoan", "qingdao w coast": "Qingdao West Coast",
        "sz peng city": "Shenzhen Peng City", "shanghai port fc": "Shanghai Port",
        "tianjin jmt fc": "Tianjin Jinmen Tiger",
    }
    fc27_url = "https://raw.githubusercontent.com/LakshmiKanth11/EA_FC_ANALYSIS/main/EA_FC_PLAYERS_DATASET_AND_%20DASHBOARD/data/players.csv"
    try:
        fc27_reader = csv.DictReader(io.StringIO(download(fc27_url)))
        added_by_league = defaultdict(int)
        for row in fc27_reader:
            if row.get("edition") != "fc27" or row.get("gender") != "Men's Football":
                continue
            league_id = fc27_leagues.get((row.get("league") or "").strip())
            if not league_id:
                continue
            source_club = (row.get("club") or "").strip()
            name = (row.get("common_name") or "").strip()
            if not name:
                name = " ".join(x for x in [
                    (row.get("first_name") or "").strip(),
                    (row.get("last_name") or "").strip()
                ] if x)
            if not source_club or not name:
                continue
            canonical = fc27_aliases.get(norm(source_club), source_club)
            group = group_for(row.get("position") or "")
            if not group:
                continue
            birth = (row.get("birthdate") or "").strip()
            birth_match = re.fullmatch(r"(\d{2})-(\d{2})-(\d{4})", birth)
            if birth_match:
                birth = f"{birth_match.group(3)}-{birth_match.group(2)}-{birth_match.group(1)}"
            player = {
                "id": (row.get("player_id") or "").strip(),
                "name": name, "number": None, "group": group,
                "position": (row.get("position") or "").strip(),
                "alternatePositions": (row.get("alternate_positions") or "").strip(),
                "nationality": (row.get("nationality") or "").strip(),
                "dateOfBirth": birth,
                "rating": as_int(row.get("overall_rating")),
                "heightCm": as_int(row.get("height_cm")),
                "weightKg": as_int(row.get("weight_kg")),
                "preferredFoot": (row.get("preferred_foot") or "").strip(),
                "skillMoves": as_int(row.get("skill_moves")),
                "weakFoot": as_int(row.get("weak_foot")),
                "playstyles": (row.get("playstyles") or "").strip(),
            }
            for stat in ("pace", "shooting", "passing", "dribbling", "defending", "physicality"):
                player[stat] = as_int(row.get(stat))
            bucket = rosters["2026/27"][canonical]
            if not any(p.get("id") == player["id"] for p in bucket):
                bucket.append(player)
                season_clubs["2026/27"][league_id].add(canonical)
                added_by_league[league_id] += 1
        print("2026/27 FC27 imported: " + ", ".join(
            f"{league}={count}" for league, count in sorted(added_by_league.items())
        ))
    except Exception as exc:
        print(f"FC27 2026/27 source unavailable: {exc}")

    # Kazakhstan Premier League 2026 squads from KAZ-Football.
    # The index page links to all 16 club sheets; names/numbers/positions
    # are read from the published squad blocks. Missing fields stay blank.
    try:
        from html.parser import HTMLParser
        from urllib.parse import urljoin
        class KplLinks(HTMLParser):
            def __init__(self):
                super().__init__(); self.links=[]; self.href=None; self.parts=[]
            def handle_starttag(self, tag, attrs):
                if tag == "a":
                    self.href = dict(attrs).get("href"); self.parts=[]
            def handle_data(self, data):
                if self.href is not None: self.parts.append(data)
            def handle_endtag(self, tag):
                if tag == "a" and self.href:
                    self.links.append((self.href, "".join(self.parts).strip()))
                    self.href=None; self.parts=[]
        index_url = "https://kaz-football.kz/26/ast26.shtml"
        index_html = download_page(index_url)
        link_parser = KplLinks(); link_parser.feed(index_html)
        team_names = {
            "кайрат": "Kairat", "астана": "Astana", "тобол": "Tobol",
            "елимай": "Elimai", "актобе": "Aktobe", "женис": "Zhenis",
            "ордабасы": "Ordabasy", "окжетпес": "Okzhetpes",
            "кызылжар": "Kyzylzhar", "улытау": "Ulytau", "кайсар": "Kaisar",
            "жетысу": "Zhetysu", "атырау": "Atyrau", "каспий": "Caspiy",
            "иртыш": "Irtysh", "алтай": "Altai",
        }
        pages = {}
        for href, label in link_parser.links:
            url = urljoin(index_url, href)
            key = re.sub(r"\s*\(.*?\)", "", (label or "").lower()).strip()
            if "/26/" in url and url.lower().endswith("26.shtml") and key in team_names:
                pages[url] = team_names[key]
        pages.setdefault(index_url, "Astana")
        group_labels = [
            ("Вратари", "GK"), ("Защитники", "DEF"),
            ("Полузащитники", "MID"), ("Нападающие", "FWD"),
        ]
        added_kaz = 0
        for page_url, club in pages.items():
            try:
                html = download_page(page_url)
                class TextParser(HTMLParser):
                    def __init__(self):
                        super().__init__(); self.parts=[]
                    def handle_data(self, data):
                        self.parts.append(data)
                parser = TextParser(); parser.feed(html)
                page_text = " ".join(" ".join(parser.parts).split())
                for label, group in group_labels:
                    match = re.search(label + r"\s*:\s*(.*?)(?=(?:Вратари|Защитники|Полузащитники|Нападающие)\s*:|$)", page_text, re.I)
                    if not match: continue
                    section = match.group(1)
                    entries = list(re.finditer(r"№\s*(\d+)?\s*[-–]\s*(.*?)(?=\s*\(|,\s*№\s*\d+\s*[-–]|$)", section))
                    for entry in entries:
                        name = " ".join(entry.group(2).split()).strip(" ,.;")
                        if len(name) < 3: continue
                        number = as_int(entry.group(1))
                        player = {
                            "name": name.title(), "number": number, "group": group,
                            "position": label, "nationality": "", "dateOfBirth": "",
                        }
                        bucket = rosters["2026/27"][club]
                        if not any(norm(p["name"]) == norm(player["name"]) for p in bucket):
                            bucket.append(player)
                            season_clubs["2026/27"]["kaz"].add(club)
                            added_kaz += 1
            except Exception as exc:
                print(f"KAZ squad page skipped {page_url}: {exc}")
        print(f"2026/27 kaz: {len(season_clubs['2026/27']['kaz'])} clubs, {added_kaz} players")
    except Exception as exc:
        print(f"Kazakhstan 2026 squads unavailable: {exc}")


    # 2026/27 roster ratings and club squads from SoFIFA's documented FC 26 API.
    # The latest FC 26 roster is used as the ratings snapshot for the 2026/27
    # season. Kazakhstan remains sourced from KAZ-Football because it is not
    # represented as a licensed league in the EA/SoFIFA database.
    fc27_rosters_backup = {club: list(players) for club, players in rosters["2026/27"].items()}
    fc27_clubs_backup = {league: set(clubs) for league, clubs in season_clubs["2026/27"].items()}
    try:
        import time
        def sofifa_json(path):
            url = "https://api.sofifa.net" + path
            req = urllib.request.Request(url, headers={
                "User-Agent": "PFC27 non-commercial football career game (https://github.com/mot9090190-coder/PFC27)",
                "Accept": "application/json",
            })
            with urllib.request.urlopen(req, timeout=60) as response:
                return json.loads(response.read().decode("utf-8"))

        league_payload = sofifa_json("/leagues")
        league_rows = league_payload.get("data", [])
        candidates = [
            str(item.get("latestRoster") or item.get("roster") or "")
            for item in league_rows
            if str(item.get("version", "")) == "26"
        ]
        roster_ids = [value for value in candidates if value.startswith("26")]
        if not roster_ids:
            raise RuntimeError("SoFIFA API did not publish an FC 26 roster ID")
        sofifa_roster = max(roster_ids, key=lambda value: int(value))
        print(f"SoFIFA selected FC 26 roster {sofifa_roster}")

        # Preserve the independently sourced Kazakhstan 2026 squads.
        kaz_clubs = dict(rosters["2026/27"])
        kaz_names = set(season_clubs["2026/27"].get("kaz", set()))
        rosters["2026/27"] = defaultdict(list)
        season_clubs["2026/27"] = defaultdict(set)
        for club in kaz_names:
            rosters["2026/27"][club] = kaz_clubs.get(club, [])
            if rosters["2026/27"][club]:
                season_clubs["2026/27"]["kaz"].add(club)

        sofifa_league_map = {
            ("eng", "premier league"): "eng",
            ("esp", "laliga ea sports"): "esp",
            ("esp", "laliga"): "esp",
            ("ger", "bundesliga"): "ger",
            ("ita", "serie a"): "ita",
            ("fra", "ligue 1"): "fra",
            ("tur", "super lig"): "tur",
            ("ned", "eredivisie"): "ned",
            ("mls", "major league soccer"): "mls",
            ("mls", "mls"): "mls",
            ("ksa", "roshn saudi league"): "ksa",
            ("ksa", "saudi pro league"): "ksa",
            ("bra", "brasileirao assaí"): "bra",
            ("bra", "brasileirao"): "bra",
            ("rus", "russian premier league"): "rus",
            ("rus", "premier liga"): "rus",
        }
        country_to_league = {
            "england": "eng", "spain": "esp", "germany": "ger",
            "italy": "ita", "france": "fra", "turkey": "tur",
            "netherlands": "ned", "united states": "mls",
            "saudi arabia": "ksa", "brazil": "bra", "russia": "rus",
        }
        pos_names = {
            0: "GK", 1: "DEF", 2: "DEF", 3: "DEF", 4: "DEF", 5: "DEF",
            6: "DEF", 7: "DEF", 8: "DEF", 9: "MID", 10: "MID", 11: "MID",
            12: "MID", 13: "MID", 14: "MID", 15: "MID", 16: "MID",
            17: "MID", 18: "MID", 19: "MID", 20: "FWD", 21: "FWD",
            22: "FWD", 23: "FWD", 24: "FWD", 25: "FWD", 26: "FWD",
            27: "FWD",
        }
        def sofifa_group(player):
            value = player.get("position1")
            try:
                return pos_names.get(int(value))
            except (TypeError, ValueError):
                return group_for(str(value or ""))

        def extract_players(node):
            found = []
            if isinstance(node, dict):
                looks_like_player = (
                    ("id" in node or "playerId" in node)
                    and any(key in node for key in ("firstName", "lastName", "commonName", "name"))
                    and ("position1" in node or "overall" in node or "rating" in node or "jerseyNumber" in node)
                )
                if looks_like_player:
                    found.append(node)
                else:
                    for value in node.values():
                        found.extend(extract_players(value))
            elif isinstance(node, list):
                for value in node:
                    found.extend(extract_players(value))
            return found

        teams_payload = sofifa_json(f"/teams/{sofifa_roster}")
        team_rows = teams_payload.get("data", [])
        league_aliases = {
            "premier league": "eng", "laliga ea sports": "esp", "laliga": "esp",
            "bundesliga": "ger", "serie a": "ita", "ligue 1": "fra",
            "super lig": "tur", "eredivisie": "ned",
            "major league soccer": "mls", "mls": "mls",
            "roshn saudi league": "ksa", "saudi pro league": "ksa",
            "brasileirao assai": "bra", "brasileirao": "bra",
            "russian premier league": "rus", "premier liga": "rus",
        }
        club_aliases = {
            "man utd": "Manchester United", "manchester utd": "Manchester United",
            "spurs": "Tottenham Hotspur", "nott m forest": "Nottingham Forest",
            "newcastle utd": "Newcastle United", "brighton": "Brighton & Hove Albion",
            "afc bournemouth": "Bournemouth", "fc barcelona": "Barcelona",
            "villarreal cf": "Villarreal", "ca osasuna": "Osasuna",
            "celta": "Celta Vigo", "getafe cf": "Getafe", "rcd espanyol": "Espanyol",
            "fc bayern munchen": "Bayern Munich", "bayern munchen": "Bayern Munich",
            "tsg hoffenheim": "Hoffenheim", "leverkusen": "Bayer Leverkusen",
            "frankfurt": "Eintracht Frankfurt", "m gladbach": "Borussia Mönchengladbach",
            "sv werder bremen": "Werder Bremen", "1 fc koln": "1. FC Köln",
            "fc schalke 04": "Schalke 04", "fc augsburg": "Augsburg",
            "milano fc": "Milan", "lombardia fc": "Inter", "ssc napoli": "Napoli",
            "bergamo calcio": "Atalanta", "latium": "Lazio", "paris sg": "Paris Saint-Germain",
            "rc lens": "Lens", "ol": "Lyon", "as monaco": "Monaco",
            "losc lille": "Lille", "om": "Marseille", "ogc nice": "Nice",
            "inter miami cf": "Inter Miami", "lafc": "Los Angeles FC",
            "whitecaps fc": "Vancouver Whitecaps", "sounders fc": "Seattle Sounders",
            "red bulls": "New York Red Bulls", "sj earthquakes": "San Jose Earthquakes",
            "philadelphia": "Philadelphia Union", "sporting kc": "Sporting Kansas City",
            "al hilal": "Al-Hilal", "al nassr": "Al-Nassr", "al qadsiah": "Al-Qadsiah",
            "al ahli": "Al-Ahli", "al ittihad": "Al-Ittihad", "al shabab": "Al-Shabab",
            "al fateh": "Al-Fateh", "al taawoun": "Al-Taawoun",
            "al khaleej": "Al-Khaleej", "al ettifaq": "Al-Ettifaq",
            "al fayha": "Al-Fayha", "al hazem": "Al-Hazem",
            "al kholood": "Al-Kholood",
            "atletico mineiro": "Atlético Mineiro",
            "athletico paranaense": "Athletico Paranaense",
            "red bull bragantino": "Red Bull Bragantino",
        }
        accepted = 0
        added_players = 0
        for team in team_rows:
            if str(team.get("gender", "male")).lower() not in ("male", "men"):
                continue
            league = team.get("league") or {}
            league_name = norm(league.get("name", ""))
            country = norm(league.get("country") or team.get("country") or "")
            league_id = league_aliases.get(league_name)
            if not league_id:
                league_id = country_to_league.get(country)
                # Country fallback is restricted to known top-flight competition labels.
                if league_id and league_name not in {
                    "premier league", "laliga", "laliga ea sports", "bundesliga",
                    "serie a", "ligue 1", "super lig", "eredivisie",
                    "major league soccer", "mls", "roshn saudi league",
                    "saudi pro league", "brasileirao assaí", "brasileirao",
                    "russian premier league", "premier liga",
                }:
                    league_id = None
            if not league_id:
                continue
            team_id = team.get("id")
            source_club = (team.get("name") or "").strip()
            if not team_id or not source_club:
                continue
            time.sleep(1.05)  # Stay below SoFIFA's published 60 requests/minute limit.
            details = sofifa_json(f"/team/{team_id}/{sofifa_roster}")
            payload = details.get("data", details)
            players = extract_players(payload)
            if not players:
                print(f"SoFIFA team has no parsed squad: {source_club} ({team_id})")
                continue
            canonical = club_aliases.get(norm(source_club), ALIASES.get(norm(source_club), source_club))
            team_added = 0
            for source_player in players:
                group = sofifa_group(source_player)
                if not group:
                    continue
                first = (source_player.get("firstName") or "").strip()
                last = (source_player.get("lastName") or "").strip()
                common = (source_player.get("commonName") or "").strip()
                name = common or " ".join(x for x in (first, last) if x)
                if not name:
                    name = (source_player.get("name") or "").strip()
                if not name:
                    continue
                player_id = source_player.get("id") or source_player.get("playerId")
                try:
                    number = int(source_player.get("jerseyNumber"))
                except (TypeError, ValueError):
                    number = None
                birth = ""
                if source_player.get("birthYear") and source_player.get("birthMonth") and source_player.get("birthDay"):
                    birth = f"{int(source_player['birthYear']):04d}-{int(source_player['birthMonth']):02d}-{int(source_player['birthDay']):02d}"
                player = {
                    "id": str(player_id) if player_id is not None else "",
                    "name": name, "number": number, "group": group,
                    "position": str(source_player.get("position1") or ""),
                    "nationality": (source_player.get("country") or "").strip(),
                    "dateOfBirth": birth,
                    "rating": as_int(source_player.get("overall") or source_player.get("rating")),
                    "heightCm": as_int(source_player.get("height")),
                    "weightKg": as_int(source_player.get("weight")),
                    "preferredFoot": str(source_player.get("foot") or ""),
                    "skillMoves": as_int(source_player.get("skillMoves")),
                    "weakFoot": as_int(source_player.get("weakFoot")),
                    "pace": as_int(source_player.get("pac")),
                    "shooting": as_int(source_player.get("sho")),
                    "passing": as_int(source_player.get("pas")),
                    "dribbling": as_int(source_player.get("dri")),
                    "defending": as_int(source_player.get("def")),
                    "physicality": as_int(source_player.get("phy")),
                }
                bucket = rosters["2026/27"][canonical]
                identity = player["id"] or norm(name)
                if not any((p.get("id") or norm(p.get("name", ""))) == identity for p in bucket):
                    bucket.append(player)
                    team_added += 1
            if team_added:
                season_clubs["2026/27"][league_id].add(canonical)
                accepted += 1
                added_players += team_added
        print(f"SoFIFA FC26 roster {sofifa_roster}: {accepted} clubs, {added_players} players")
        if accepted < 60 or added_players < 1000:
            raise RuntimeError(f"SoFIFA import unexpectedly small: {accepted} clubs, {added_players} players")
    except Exception as exc:
        # The documented SoFIFA partner API may return 403 to automated CI.
        # Preserve the full 12 Sep 2026 FC27 snapshot rather than wiping it or
        # publishing an empty 2026/27 season.
        rosters["2026/27"] = defaultdict(list, fc27_rosters_backup)
        season_clubs["2026/27"] = defaultdict(set, fc27_clubs_backup)
        print(f"SoFIFA API unavailable ({exc}); keeping the FC27 12-Sep-2026 database snapshot.")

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
        "// Sources: ewenme/squads + footballcsv/cache.footballsquads (historical), SoFIFA FC 26 latest-roster API snapshot (2026/27), and KAZ-Football (Kazakhstan 2026).\n"
        f"export const importedRosters = {json.dumps(clean_rosters, ensure_ascii=False, separators=(',', ':'))};\n"
        f"export const importedSeasonClubs = {json.dumps(clean_clubs, ensure_ascii=False, separators=(',', ':'))};\n"
        "export const importedRosterMeta = { generatedAt: new Date().toISOString(), source: 'ewenme/squads + footballcsv/cache.footballsquads + SoFIFA FC 26 API + KAZ-Football', seasons: ['2007/08','2016/17','2026/27'] };\n",
        encoding="utf-8"
    )
    club_count = sum(len(v) for leagues in clean_clubs.values() for v in leagues.values())
    player_count = sum(len(players) for clubs in clean_rosters.values() for players in clubs.values())
    if club_count < 50 or player_count < 1000:
        raise RuntimeError(f"Import looks incomplete: {club_count} clubs, {player_count} players")
    print(f"IMPORTED {club_count} club-season entries and {player_count} player-season entries")
if __name__ == "__main__":
    main()
