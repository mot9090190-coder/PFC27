// PFC27 historical first-team roster pack: 2025/26.
// Shirt numbers are included only where the cited season source confirms them.
// A null number is intentional; never infer a player's number from a later season.
const make = (rows, group) => rows.trim().split('\n').filter(Boolean).map(row => {
  const split = row.indexOf('|');
  const numberText = row.slice(0, split).trim();
  return { number: numberText === '-' ? null : Number(numberText), name: row.slice(split + 1).trim(), group };
});

export const season2025_26 = {
  season: '2025/26',
  updated: '2026-12-25',
  clubs: [
    { id:'arsenal', name:'Arsenal', country:'ENG', source:'https://www.premierleague.com/en/news/4408012/arsenal-submit-202526-premier-league-squad-list', players:[
      ...make(`-|David Raya
-|Kepa Arrizabalaga`, 'GK'),
      ...make(`-|William Saliba
-|Gabriel Magalhães
-|Ben White
-|Jurriën Timber
-|Riccardo Calafiori
-|Piero Hincapié
-|Cristhian Mosquera
-|Myles Lewis-Skelly`, 'DEF'),
      ...make(`-|Martin Ødegaard
-|Declan Rice
-|Mikel Merino
-|Martín Zubimendi
-|Christian Nørgaard
-|Eberechi Eze
-|Ethan Nwaneri`, 'MID'),
      ...make(`-|Bukayo Saka
-|Gabriel Martinelli
-|Viktor Gyökeres
-|Kai Havertz
-|Noni Madueke
-|Leandro Trossard
-|Gabriel Jesus`, 'FWD')
    ]},
    { id:'man-city', name:'Manchester City', country:'ENG', source:'https://www.premierleague.com/en/news/4407896/202526-premier-league-squad-lists', players:[
      ...make(`-|Gianluigi Donnarumma
-|Marcus Bettinelli
-|James Trafford`, 'GK'),
      ...make(`-|Rayan Aït-Nouri
-|Nathan Aké
-|Rúben Dias
-|Joško Gvardiol
-|John Stones
-|Marc Guéhi
-|Vitor Reis
-|Abdukodir Khusanov
-|Rico Lewis`, 'DEF'),
      ...make(`-|Rayan Cherki
-|Phil Foden
-|Nico González
-|Rodri
-|Mateo Kovačić
-|Bernardo Silva
-|Matheus Nunes
-|Tijjani Reijnders`, 'MID'),
      ...make(`-|Jérémy Doku
-|Erling Haaland
-|Omar Marmoush
-|Antoine Semenyo`, 'FWD')
    ]},
    { id:'liverpool', name:'Liverpool', country:'ENG', source:'https://www.liverpoolfc.com/news/liverpools-squad-numbers-confirmed-2025-26', sources:['https://www.premierleague.com/en/news/4407896/202526-premier-league-squad-lists'], players:[
      ...make(`-|Alisson Becker
25|Giorgi Mamardashvili
28|Freddie Woodman
41|Armin Pécsi`, 'GK'),
      ...make(`-|Joe Gomez
-|Virgil van Dijk
-|Ibrahima Konaté
6|Milos Kerkez
12|Conor Bradley
-|Kostas Tsimikas
-|Andy Robertson
30|Jeremie Frimpong
-|Giovanni Leoni`, 'DEF'),
      ...make(`-|Wataru Endo
7|Florian Wirtz
-|Dominik Szoboszlai
-|Alexis Mac Allister
-|Curtis Jones
-|Ryan Gravenberch
42|Trey Nyoni
-|Stefan Bajcetic`, 'MID'),
      ...make(`-|Alexander Isak
-|Mohamed Salah
-|Federico Chiesa
-|Cody Gakpo
22|Hugo Ekitike
-|Rio Ngumoha
-|Jayden Danns`, 'FWD')
    ]},
    { id:'barcelona', name:'Barcelona', country:'ESP', source:'https://www.fcbarcelona.com/en/football/first-team/news/4354446/202526-first-team-shirt-numbers-confirmed/', players:[
      ...make(`1|Marc-André ter Stegen
13|Joan García
25|Wojciech Szczęsny`, 'GK'),
      ...make(`3|Alejandro Balde
4|Ronald Araújo
5|Pau Cubarsí
15|Andreas Christensen
18|Gerard Martín
23|Jules Koundé
24|Eric García`, 'DEF'),
      ...make(`6|Gavi
8|Pedri
16|Fermín López
17|Marc Casadó
20|Dani Olmo
21|Frenkie de Jong
22|Marc Bernal`, 'MID'),
      ...make(`7|Ferran Torres
9|Robert Lewandowski
10|Lamine Yamal
11|Raphinha
14|Marcus Rashford
28|Roony Bardghji`, 'FWD')
    ]},
    { id:'real-madrid', name:'Real Madrid', country:'ESP', source:'https://editorial.uefa.com/resources/02a2-1ff899900ee8-3db98f23a41f-1000/bookinglist_ucl_before_ko-po_2nd_leg.pdf', players:[
      ...make(`1|Thibaut Courtois
13|Andriy Lunin
26|Fran González
29|Javier Navarro`, 'GK'),
      ...make(`2|Dani Carvajal
3|Éder Militão
4|David Alaba
12|Trent Alexander-Arnold
17|Raúl Asencio
18|Álvaro Carreras
20|Fran García
22|Antonio Rüdiger
23|Ferland Mendy
24|Dean Huijsen
27|Diego Aguado
32|Jesús Fortea
35|David Jiménez
36|Joan Martínez
40|Víctor Valdepeñas`, 'DEF'),
      ...make(`5|Jude Bellingham
6|Eduardo Camavinga
8|Federico Valverde
14|Aurélien Tchouaméni
15|Arda Güler
19|Dani Ceballos
28|Jorge Cestero
33|Pol Fortuny
37|Manuel Ángel
38|César Palacios
39|Cristian Perea
44|Hugo de Llanos
45|Thiago Pitarch`, 'MID'),
      ...make(`7|Vinícius Júnior
9|Endrick
10|Kylian Mbappé
11|Rodrygo
16|Gonzalo García
21|Brahim Díaz
30|Franco Mastantuono
42|Daniel Yáñez`, 'FWD')
    ]},
    { id:'bayern', name:'Bayern Munich', country:'GER', source:'https://datencenter.dfb.de/en/competitions/bundesliga/seasons/2025-2026/teams/bayern-munich', players:[
      ...make(`1|Manuel Neuer
26|Sven Ulreich
40|Jonas Urbig
48|Leon Klanac`, 'GK'),
      ...make(`2|Dayot Upamecano
3|Min-jae Kim
4|Jonathan Tah
19|Alphonso Davies
21|Hiroki Ito
22|Raphaël Guerreiro
23|Sacha Boey
44|Josip Stanišić`, 'DEF'),
      ...make(`6|Joshua Kimmich
8|Leon Goretzka
10|Jamal Musiala
20|Tom Bischof
27|Konrad Laimer
39|Bara Sapoko Ndiaye
42|Lennart Karl
45|Aleksandar Pavlović
47|David Daiber`, 'MID'),
      ...make(`7|Serge Gnabry
9|Harry Kane
11|Nicolas Jackson
14|Luis Díaz
17|Michael Olise
36|Wisdom Mike`, 'FWD')
    ]}
  ]
};

export function getClubSquad2025_26(name) {
  return season2025_26.clubs.find(club => club.name === name) || null;
}

export function getStartingXI2025_26(name) {
  const club = getClubSquad2025_26(name);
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

export function validateSeason2025_26(database = season2025_26) {
  const issues = [];
  const clubIds = new Set();
  const clubNames = new Set();
  for (const club of database.clubs || []) {
    if (!club.id || clubIds.has(club.id)) issues.push(`Duplicate or missing club id: ${club.id}`);
    if (!club.name || clubNames.has(club.name)) issues.push(`Duplicate or missing club name: ${club.name}`);
    clubIds.add(club.id); clubNames.add(club.name);
    if (!club.source || !club.source.startsWith('https://')) issues.push(`${club.name}: missing source`);
    const names = new Set(), numbers = new Set(), counts = { GK:0, DEF:0, MID:0, FWD:0 };
    for (const player of club.players || []) {
      if (!player.name || names.has(player.name)) issues.push(`${club.name}: duplicate or empty player name`);
      names.add(player.name);
      if (player.number !== null && (!Number.isInteger(player.number) || player.number < 1 || player.number > 99)) issues.push(`${club.name}: invalid number for ${player.name}`);
      if (player.number !== null && numbers.has(player.number)) issues.push(`${club.name}: duplicate number ${player.number}`);
      if (player.number !== null) numbers.add(player.number);
      if (!Object.hasOwn(counts, player.group)) issues.push(`${club.name}: invalid group for ${player.name}`);
      else counts[player.group]++;
    }
    for (const [group, min] of Object.entries({GK:1,DEF:4,MID:3,FWD:3})) {
      if (counts[group] < min) issues.push(`${club.name}: too few ${group} players (${counts[group]})`);
    }
  }
  return { valid: issues.length === 0, issues };
}
