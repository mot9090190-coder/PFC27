// Historical 2016/17 starter roster pack for six clubs.
// Ratings are original PFC27 estimates for prototype balancing, not copied FIFA/SoFIFA data.
// Shirt numbers are null until checked against a season-specific source.
const parse=(text,group)=>text.trim().split('\n').filter(Boolean).map(line=>{
 const [name,rating]=line.split('|');
 return {name,number:null,group,rating:Number(rating)};
});
const club=(id,name,country,blocks)=>({id,name,country,source:'PFC27 historical roster reconstruction; club membership cross-checked against EA FIFA 17 league list',players:[
 ...parse(blocks.GK,'GK'),...parse(blocks.DEF,'DEF'),...parse(blocks.MID,'MID'),...parse(blocks.FWD,'FWD')
]});
export const season2016_17={season:'2016/17',updated:'2026-12-25',clubs:[
 club('arsenal','Arsenal','ENG',{
 GK:`Petr Čech|88
David Ospina|80
Emiliano Martínez|66`,
 DEF:`Héctor Bellerín|80
Shkodran Mustafi|83
Laurent Koscielny|85
Gabriel Paulista|79
Rob Holding|74
Nacho Monreal|82
Kieran Gibbs|76
Per Mertesacker|79`,
 MID:`Mesut Özil|89
Santi Cazorla|84
Granit Xhaka|82
Aaron Ramsey|82
Francis Coquelin|79
Mohamed Elneny|77
Alex Oxlade-Chamberlain|81
Alex Iwobi|78`,
 FWD:`Alexis Sánchez|89
Olivier Giroud|84
Theo Walcott|81
Danny Welbeck|79
Lucas Pérez|80`
 }),
 club('man-city','Manchester City','ENG',{
 GK:`Claudio Bravo|85
Willy Caballero|79
Angus Gunn|64`,
 DEF:`Pablo Zabaleta|82
Bacary Sagna|81
Nicolás Otamendi|84
John Stones|81
Vincent Kompany|86
Aleksandar Kolarov|82
Gaël Clichy|81`,
 MID:`Fernandinho|84
David Silva|87
Kevin De Bruyne|88
İlkay Gündoğan|84
Fabian Delph|78
Fernando|80
Yaya Touré|85
Aleksandar Kolarov|82`,
 FWD:`Sergio Agüero|89
Nolito|82
Kelechi Iheanacho|78
Gabriel Jesus|81
Leroy Sané|82
Raheem Sterling|83`
 }),
 club('liverpool','Liverpool','ENG',{
 GK:`Loris Karius|79
Simon Mignolet|80
Alex Manninger|70`,
 DEF:`Nathaniel Clyne|82
Dejan Lovren|81
Joël Matip|82
Ragnar Klavan|77
James Milner|81
Alberto Moreno|78
Trent Alexander-Arnold|65`,
 MID:`Jordan Henderson|82
Georginio Wijnaldum|82
Adam Lallana|84
Philippe Coutinho|86
Emre Can|82
Lucas Leiva|79
Marko Grujić|72
Sadio Mané|83`,
 FWD:`Roberto Firmino|83
Divock Origi|78
Daniel Sturridge|82
Danny Ings|77
`
 }),
 club('barcelona','Barcelona','ESP',{
 GK:`Marc-André ter Stegen|85
Jasper Cillessen|80
Jordi Masip|73`,
 DEF:`Jordi Alba|86
Gerard Piqué|87
Samuel Umtiti|82
Javier Mascherano|86
Jérémy Mathieu|80
Lucas Digne|78
Sergi Roberto|82
Aleix Vidal|79`,
 MID:`Sergio Busquets|87
Andrés Iniesta|88
Ivan Rakitić|86
André Gomes|83
Rafinha|80
Denis Suárez|79
Arda Turan|83`,
 FWD:`Lionel Messi|93
Luis Suárez|92
Neymar|92
Paco Alcácer|81`
 }),
 club('real-madrid','Real Madrid','ESP',{
 GK:`Keylor Navas|85
Kiko Casilla|79
Rubén Yáñez|65`,
 DEF:`Dani Carvajal|84
Sergio Ramos|89
Raphaël Varane|84
Nacho Fernández|80
Pepe|88
Marcelo|87
Danilo|80
Fábio Coentrão|79`,
 MID:`Casemiro|84
Toni Kroos|89
Luka Modrić|89
Isco|86
Marco Asensio|83
Mateo Kovačić|82
James Rodríguez|87`,
 FWD:`Cristiano Ronaldo|94
Karim Benzema|87
Gareth Bale|90
Álvaro Morata|84
Lucas Vázquez|81
Mariano Díaz|73`
 }),
 club('bayern','Bayern Munich','GER',{
 GK:`Manuel Neuer|92
Sven Ulreich|77
Tom Starke|74`,
 DEF:`Philipp Lahm|88
David Alaba|86
Jérôme Boateng|90
Mats Hummels|89
Javi Martínez|85
Juan Bernat|80
Rafinha|80
Joshua Kimmich|80`,
 MID:`Xabi Alonso|85
Arturo Vidal|87
Thiago Alcântara|86
Renato Sanches|78
Franck Ribéry|86
Arjen Robben|87
Thomas Müller|87`,
 FWD:`Robert Lewandowski|91
Kingsley Coman|80
Douglas Costa|84
`
 })
]};
export function getClubSquad2016_17(name){return season2016_17.clubs.find(team=>team.name===name)||null;}
export function getStartingXI2016_17(name){
 const team=getClubSquad2016_17(name);if(!team)return[];
 const order=['GK','DEF','DEF','DEF','DEF','MID','MID','MID','FWD','FWD','FWD'];const used=new Set();
 return order.map(group=>{const p=team.players.filter(x=>x.group===group&&!used.has(x.name)).sort((a,b)=>b.rating-a.rating)[0];if(p)used.add(p.name);return p||null;}).filter(Boolean);
}
export function validateSeason2016_17(database=season2016_17){
 const issues=[];const ids=new Set(),names=new Set();
 for(const team of database.clubs){
  if(ids.has(team.id)||names.has(team.name))issues.push('Duplicate club '+team.name);ids.add(team.id);names.add(team.name);
  const players=new Set();const counts={GK:0,DEF:0,MID:0,FWD:0};
  for(const p of team.players){if(!p.name||players.has(p.name))issues.push(team.name+': duplicate player '+p.name);players.add(p.name);if(!Number.isInteger(p.rating)||p.rating<1||p.rating>99)issues.push(team.name+': invalid rating '+p.name);if(counts[p.group]===undefined)issues.push(team.name+': invalid position group');else counts[p.group]++;}
  if(counts.GK<1||counts.DEF<4||counts.MID<3||counts.FWD<3)issues.push(team.name+': incomplete squad groups');
  if(getStartingXI2016_17(team.name).length!==11)issues.push(team.name+': incomplete starting XI');
 }
 return{valid:issues.length===0,issues};
}
