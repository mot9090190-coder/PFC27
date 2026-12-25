// PFC27 historical demo roster pack for the 2016/17 season.
// This first archive covers six clubs; exact shirt numbers are omitted until verified.
const squad=(names,group)=>names.map(name=>({name,number:null,group}));
const club=(id,name,country,players)=>({id,name,country,source:'historical-demo-2016-17',players});
export const season2016_17={season:'2016/17',updated:'2026-12-25',clubs:[
 club('arsenal','Arsenal','ENG',[
 ...squad(['Petr Čech','David Ospina','Emiliano Martínez'],'GK'),
 ...squad(['Héctor Bellerín','Shkodran Mustafi','Laurent Koscielny','Nacho Monreal','Rob Holding','Per Mertesacker','Kieran Gibbs'],'DEF'),
 ...squad(['Granit Xhaka','Aaron Ramsey','Mesut Özil','Santi Cazorla','Francis Coquelin','Alex Oxlade-Chamberlain','Mohamed Elneny'],'MID'),
 ...squad(['Alexis Sánchez','Olivier Giroud','Theo Walcott','Danny Welbeck','Lucas Pérez','Alex Iwobi'],'FWD')]),
 club('man-city','Manchester City','ENG',[
 ...squad(['Claudio Bravo','Willy Caballero','Angus Gunn'],'GK'),
 ...squad(['John Stones','Nicolás Otamendi','Vincent Kompany','Aleksandar Kolarov','Gaël Clichy','Bacary Sagna','Pablo Zabaleta'],'DEF'),
 ...squad(['Fernandinho','Yaya Touré','David Silva','Kevin De Bruyne','İlkay Gündoğan','Fabian Delph','Aleksandar Kolarov'],'MID'),
 ...squad(['Sergio Agüero','Gabriel Jesus','Leroy Sané','Raheem Sterling','Nolito'],'FWD')]),
 club('liverpool','Liverpool','ENG',[
 ...squad(['Simon Mignolet','Loris Karius','Alex Manninger'],'GK'),
 ...squad(['Nathaniel Clyne','Joël Matip','Dejan Lovren','Ragnar Klavan','James Milner','Alberto Moreno','Trent Alexander-Arnold'],'DEF'),
 ...squad(['Jordan Henderson','Georginio Wijnaldum','Emre Can','Adam Lallana','Philippe Coutinho','Lucas Leiva','Marko Grujić'],'MID'),
 ...squad(['Roberto Firmino','Sadio Mané','Mohamed Salah','Divock Origi','Daniel Sturridge'],'FWD')]),
 club('barcelona','Barcelona','ESP',[
 ...squad(['Marc-André ter Stegen','Jasper Cillessen'],'GK'),
 ...squad(['Gerard Piqué','Samuel Umtiti','Javier Mascherano','Jordi Alba','Sergi Roberto','Lucas Digne','Aleix Vidal'],'DEF'),
 ...squad(['Sergio Busquets','Andrés Iniesta','Ivan Rakitić','Denis Suárez','André Gomes','Rafinha','Arda Turan'],'MID'),
 ...squad(['Lionel Messi','Luis Suárez','Neymar','Paco Alcácer'],'FWD')]),
 club('real-madrid','Real Madrid','ESP',[
 ...squad(['Keylor Navas','Kiko Casilla','Rubén Yáñez'],'GK'),
 ...squad(['Sergio Ramos','Raphaël Varane','Pepe','Marcelo','Dani Carvajal','Nacho Fernández','Danilo'],'DEF'),
 ...squad(['Casemiro','Toni Kroos','Luka Modrić','Isco','Mateo Kovačić','James Rodríguez','Marco Asensio'],'MID'),
 ...squad(['Cristiano Ronaldo','Karim Benzema','Gareth Bale','Álvaro Morata','Lucas Vázquez'],'FWD')]),
 club('bayern','Bayern Munich','GER',[
 ...squad(['Manuel Neuer','Sven Ulreich','Tom Starke'],'GK'),
 ...squad(['Philipp Lahm','David Alaba','Mats Hummels','Jérôme Boateng','Javi Martínez','Rafinha','Juan Bernat'],'DEF'),
 ...squad(['Xabi Alonso','Arturo Vidal','Thiago Alcântara','Joshua Kimmich','Renato Sanches','Franck Ribéry','Arjen Robben'],'MID'),
 ...squad(['Robert Lewandowski','Thomas Müller','Kingsley Coman','Douglas Costa'],'FWD')])
]};
export function getStartingXI2016_17(name){const c=season2016_17.clubs.find(x=>x.name===name);if(!c)return[];const order=['GK','DEF','DEF','DEF','DEF','MID','MID','MID','FWD','FWD','FWD'];const used=new Set();return order.map(g=>{const p=c.players.find(x=>x.group===g&&!used.has(x.name));if(p)used.add(p.name);return p;}).filter(Boolean);}
export function validateSeason2016_17(db=season2016_17){const issues=[];for(const c of db.clubs){const names=new Set();for(const p of c.players){if(!p.name||names.has(p.name))issues.push(c.name+': duplicate/empty '+p.name);names.add(p.name);}if(getStartingXI2016_17(c.name).length!==11)issues.push(c.name+': incomplete XI');}return{valid:issues.length===0,issues};}
