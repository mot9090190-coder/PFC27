// PFC27 season database. Senior first-team squads for 2026/27.
// Positions are intentionally stored as broad groups where source lists do not
// publish exact roles. No ratings are fabricated.
const make = (rows, group) => rows.trim().split('\n').filter(Boolean).map(row => {
  const split = row.indexOf('|');
  return { number: Number(row.slice(0, split)), name: row.slice(split + 1), group };
});
export const season2026_27 = {
  season: '2026/27',
  updated: '2026-12-25',
  clubs: [
    { id:'arsenal', name:'Arsenal', country:'ENG', source:'https://www.uefa.com/uefachampionsleague/clubs/52280/squad/', players:[
      ...make(`1|David Raya
13|Kepa Arrizabalaga
30|Illan Meslier`, 'GK'),
      ...make(`2|William Saliba
3|Cristhian Mosquera
4|Ben White
5|Piero Hincapié
6|Gabriel Magalhães
12|Jurriën Timber
15|Ezri Konsa
33|Riccardo Calafiori`, 'DEF'),
      ...make(`8|Martin Ødegaard
10|Eberechi Eze
23|Mikel Merino
36|Martín Zubimendi
39|Bruno Guimarães
41|Declan Rice`, 'MID'),
      ...make(`7|Bukayo Saka
14|Viktor Gyökeres
17|Christos Tzolis
20|Noni Madueke
29|Kai Havertz`, 'FWD') ] },
    { id:'man-city', name:'Manchester City', country:'ENG', source:'https://www.uefa.com/uefachampionsleague/clubs/52919/squad/', players:[
      ...make(`1|Gianluigi Donnarumma
13|Marcus Bettinelli
28|Gerónimo Rulli`, 'GK'),
      ...make(`3|Rúben Dias
6|Marc Guéhi
21|Rayan Aït-Nouri
22|Vitor Reis
24|Joško Gvardiol
45|Abdukodir Khusanov
61|Kaden Braithwaite
82|Rico Lewis`, 'DEF'),
      ...make(`5|Elliot Anderson
8|Mateo Kovačić
10|Rayan Cherki
11|Jérémy Doku
17|Enzo Fernández
27|Matheus Nunes
32|Ayyoub Bouaddi
33|Nico O’Reilly
47|Phil Foden`, 'MID'),
      ...make(`7|Iliman Ndiaye
9|Erling Haaland
37|Allan Elias
42|Antoine Semenyo
56|Ryan McAidoo`, 'FWD')
    ] },
    { id:'liverpool', name:'Liverpool', country:'ENG', source:'https://www.uefa.com/uefachampionsleague/clubs/7889/squad/', players:[
      ...make(`1|Alisson Becker
25|Giorgi Mamardashvili
28|Freddie Woodman
56|Vítězslav Jaroš`, 'GK'),
      ...make(`2|Joe Gomez
4|Virgil van Dijk
5|Jérémy Jacquet
6|Milos Kerkez
12|Conor Bradley
15|Giovanni Leoni
21|Kostas Tsimikas
30|Jeremie Frimpong
33|Ronald Araújo
44|Luke Chambers
52|Isaac Mabaya`, 'DEF'),
      ...make(`7|Florian Wirtz
8|Dominik Szoboszlai
10|Alexis Mac Allister
23|Víctor Muñoz
38|Ryan Gravenberch
42|Trey Nyoni
53|James McConnell
67|Lewis Koumas`, 'MID'),
      ...make(`9|Alexander Isak
18|Cody Gakpo
22|Hugo Ekitiké
29|Bradley Barcola
73|Rio Ngumoha
76|Jayden Danns`, 'FWD')
    ] },
    { id:'barcelona', name:'Barcelona', country:'ESP', source:'https://www.fcbarcelona.com/en/football/first-team/news/4570894/202627-first-team-jersey-numbers-confirmed/', players:[
      ...make(`1|Joan García
13|Wojciech Szczęsny
25|Dominik Livaković`, 'GK'),
      ...make(`2|João Cancelo
3|Alejandro Balde
4|Brian Fariñas
5|Pau Cubarsí
12|Xavi Espart
15|Andreas Christensen
18|Gerard Martín
23|Jules Koundé
24|Eric García`, 'DEF'),
      ...make(`6|Gavi
8|Pedri
16|Rodrigo
20|Dani Olmo
21|Frenkie de Jong
22|Marc Bernal`, 'MID'),
      ...make(`7|Fermín López
9|Gabriel Jesus
10|Lamine Yamal
11|Raphinha
14|Karim Adeyemi
17|Anthony Gordon
19|Roony Bardghji`, 'FWD')
    ] },
    { id:'real-madrid', name:'Real Madrid', country:'ESP', source:'https://www.uefa.com/uefachampionsleague/clubs/50051/squad/', players:[
      ...make(`1|Thibaut Courtois
13|Andriy Lunin`, 'GK'),
      ...make(`2|Raúl Asencio
3|Éder Militão
4|Dean Huijsen
12|Trent Alexander-Arnold
16|Ibrahima Konaté
17|Marc Cucurella
18|Álvaro Carreras
22|Antonio Rüdiger
23|Ferland Mendy
24|Denzel Dumfries`, 'DEF'),
      ...make(`5|Jude Bellingham
6|Eduardo Camavinga
8|Federico Valverde
14|Aurélien Tchouaméni
15|Arda Güler
20|Bernardo Silva
27|Thiago Pitarch`, 'MID'),
      ...make(`7|Vinícius Júnior
9|Endrick
10|Kylian Mbappé
11|Rodrygo
19|Carlos Espí
21|Brahim Díaz
25|Yan Diomande`, 'FWD')
    ] },
    { id:'bayern', name:'Bayern Munich', country:'GER', source:'https://www.uefa.com/uefachampionsleague/clubs/50037/squad/', players:[
      ...make(`1|Manuel Neuer
26|Sven Ulreich
40|Jonas Urbig`, 'GK'),
      ...make(`2|Dayot Upamecano
3|Min-jae Kim
4|Jonathan Tah
11|Nathaniel Brown
19|Alphonso Davies
21|Hiroki Ito
23|Sacha Boey
27|Konrad Laimer
44|Josip Stanišić`, 'DEF'),
      ...make(`6|Joshua Kimmich
8|Tom Bischof
10|Jamal Musiala
34|Ismael Saibari
39|Bara Sapoko Ndiaye
42|Lennart Karl
45|Aleksandar Pavlović`, 'MID'),
      ...make(`7|Serge Gnabry
9|Harry Kane
14|Luis Díaz
17|Michael Olise
36|Noah Codjo-Evora
46|Tim Binder
49|Maycon Cardozo`, 'FWD')
    ] }
  ]
};
export function getClubSquad(name, database = season2026_27) {
  return database.clubs.find(club => club.name === name) || null;
}
export function getStartingXI(name, database = season2026_27) {
  const club = getClubSquad(name, database);
  if (!club) return [];
  const preferred = ['GK','DEF','DEF','DEF','DEF','MID','MID','MID','FWD','FWD','FWD'];
  const used = new Set();
  return preferred.map(group => {
    const player = club.players.find(p => p.group === group && !used.has(p.name));
    if (!player) return null;
    used.add(player.name);
    return player;
  }).filter(Boolean);
}

export function validateSeasonDatabase(database = season2026_27) {
  const issues = [];
  const clubIds = new Set();
  const clubNames = new Set();
  const allowedGroups = new Set(['GK', 'DEF', 'MID', 'FWD']);

  if (!database || !Array.isArray(database.clubs) || !database.clubs.length) {
    return { valid: false, issues: ['Season database has no clubs'] };
  }

  for (const club of database.clubs) {
    if (!club.id || clubIds.has(club.id)) issues.push(`Duplicate or missing club id: ${club.id || '(empty)'}`);
    if (!club.name || clubNames.has(club.name)) issues.push(`Duplicate or missing club name: ${club.name || '(empty)'}`);
    clubIds.add(club.id);
    clubNames.add(club.name);
    if (!club.source || !club.source.startsWith('https://')) issues.push(`${club.name}: missing official source URL`);

    const numbers = new Set();
    const counts = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
    for (const player of club.players || []) {
      if (player.number !== null && (!Number.isInteger(player.number) || player.number < 1 || player.number > 99)) {
        issues.push(`${club.name}: invalid shirt number for ${player.name || '(unnamed player)'}`);
      } else if (player.number !== null && numbers.has(player.number)) {
        issues.push(`${club.name}: duplicate shirt number ${player.number}`);
      }
      if (player.number !== null) numbers.add(player.number);
      if (!player.name || !player.name.trim()) issues.push(`${club.name}: player with empty name`);
      if (!allowedGroups.has(player.group)) issues.push(`${club.name}: invalid position group for ${player.name || player.number}`);
      else counts[player.group]++;
    }

    for (const [group, minimum] of Object.entries({ GK: 1, DEF: 4, MID: 3, FWD: 3 })) {
      if (counts[group] < minimum) issues.push(`${club.name}: needs at least ${minimum} ${group} players; found ${counts[group]}`);
    }
  }

  return { valid: issues.length === 0, issues };
}
