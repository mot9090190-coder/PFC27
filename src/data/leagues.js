// PFC27 selectable league catalogue. Verified player roster packs take priority;
// clubs without a roster pack are playable with the engine's generic XI until imported.
export const leagueCatalog = [
 {id:'eng',name:'Англия',competition:'Premier League',country:'ENG',clubs:['Arsenal','Aston Villa','Bournemouth','Brentford','Brighton & Hove Albion','Burnley','Chelsea','Crystal Palace','Everton','Fulham','Leeds United','Liverpool','Manchester City','Manchester United','Newcastle United','Nottingham Forest','Sunderland','Tottenham Hotspur','West Ham United','Wolverhampton Wanderers']},
 {id:'esp',name:'Испания',competition:'La Liga',country:'ESP',clubs:['Alavés','Athletic Club','Atlético de Madrid','Barcelona','Celta Vigo','Elche','Espanyol','Getafe','Girona','Levante','Mallorca','Osasuna','Rayo Vallecano','Real Betis','Real Madrid','Real Oviedo','Real Sociedad','Sevilla','Valencia','Villarreal']},
 {id:'ger',name:'Германия',competition:'Bundesliga',country:'GER',clubs:['Bayern Munich','Borussia Dortmund','RB Leipzig','Bayer Leverkusen','Schalke 04','Borussia Mönchengladbach','Eintracht Frankfurt','SC Freiburg','VfB Stuttgart','Hoffenheim','Werder Bremen','Wolfsburg','Mainz 05','Augsburg','Union Berlin','Hamburger SV','Heidenheim','St. Pauli']},
 {id:'ita',name:'Италия',competition:'Serie A',country:'ITA',clubs:['Juventus','Inter','AC Milan','Napoli','Roma','Lazio','Atalanta','Fiorentina','Bologna','Torino','Udinese','Genoa','Cagliari','Parma','Como','Lecce','Sassuolo','Pisa','Cremonese','Verona']},
 {id:'fra',name:'Франция',competition:'Ligue 1',country:'FRA',clubs:['Paris Saint-Germain','Marseille','Lyon','Monaco','Lille','Nice','Lens','Rennes','Strasbourg','Toulouse','Nantes','Montpellier','Brest','Lorient','Angers','Auxerre','Le Havre','Metz']},
 {id:'tur',name:'Турция',competition:'Süper Lig',country:'TUR',clubs:['Galatasaray','Fenerbahçe','Beşiktaş','Trabzonspor','Başakşehir','Bursaspor','Samsunspor','Antalyaspor','Kasımpaşa','Konyaspor','Kayserispor','Alanyaspor','Rizespor','Gaziantep FK','Sivasspor','Göztepe','Eyüpspor','Hatayspor']},
 {id:'ned',name:'Нидерланды',competition:'Eredivisie',country:'NED',clubs:['Ajax','PSV','Feyenoord','AZ Alkmaar','Twente','Utrecht','Go Ahead Eagles','Heerenveen','NEC','Sparta Rotterdam','Fortuna Sittard','PEC Zwolle','Heracles Almelo','Willem II','NAC Breda','Groningen','RKC Waalwijk','Almere City']},
 {id:'rus',name:'Россия',competition:'Премьер-лига',country:'RUS',clubs:['Zenit','Spartak Moscow','CSKA Moscow','Lokomotiv Moscow','Krasnodar','Rubin Kazan','Dynamo Moscow','Rostov','Krylia Sovetov','Akhmat Grozny','Ural','Orenburg','Fakel Voronezh','Baltika','Pari NN','Sochi']},
 {id:'kaz',name:'Казахстан',competition:'Премьер-лига',country:'KAZ',clubs:['Astana','Kairat','Tobol','Ordabasy','Aktobe','Atyrau','Kyzylzhar','Zhetysu','Shakhter Karagandy','Kaisar','Zhenis','Elimai','Turan','Ulytau']},
 {id:'ukr',name:'Украина',competition:'Премьер-лига',country:'UKR',clubs:['Shakhtar Donetsk','Dynamo Kyiv','Dnipro-1','Zorya Luhansk','Kryvbas','Polissya Zhytomyr','Rukh Lviv','Vorskla Poltava','Kolos Kovalivka','Oleksandriya','Karpaty Lviv','Obolon Kyiv','Chornomorets Odesa','Veres Rivne','Inhulets','LNZ Cherkasy']},
 {id:'chn',name:'Китай',competition:'Chinese Super League',country:'CHN',clubs:['Shanghai Port','Shanghai Shenhua','Shandong Taishan','Beijing Guoan','Chengdu Rongcheng','Zhejiang','Wuhan Three Towns','Tianjin Jinmen Tiger','Henan','Qingdao West Coast','Qingdao Hainiu','Meizhou Hakka','Changchun Yatai','Cangzhou Mighty Lions','Nantong Zhiyun','Shenzhen Peng City']},
 {id:'mls',name:'США / Канада',competition:'MLS',country:'USA',clubs:['Inter Miami','LA Galaxy','Los Angeles FC','New York City FC','New York Red Bulls','Seattle Sounders','Portland Timbers','Atlanta United','Orlando City','Columbus Crew','Philadelphia Union','FC Cincinnati','Austin FC','Houston Dynamo','FC Dallas','Toronto FC','Vancouver Whitecaps','San Diego FC','Chicago Fire','New England Revolution']},
 {id:'ksa',name:'Саудовская Аравия',competition:'Saudi Pro League',country:'KSA',clubs:['Al-Hilal','Al-Nassr','Al-Ittihad','Al-Ahli','Al-Shabab','Al-Ettifaq','Al-Taawoun','Al-Fateh','Al-Fayha','Damac','Al-Khaleej','Al-Raed','Al-Wehda','Al-Riyadh','Al-Okhdood','Al-Qadsiah']},
 {id:'bra',name:'Бразилия',competition:'Brasileirão Série A',country:'BRA',clubs:['Flamengo','Palmeiras','São Paulo','Corinthians','Santos','Grêmio','Internacional','Atlético Mineiro','Cruzeiro','Fluminense','Botafogo','Vasco da Gama','Bahia','Fortaleza','Athletico Paranaense','Red Bull Bragantino','Ceará','Sport Recife','Vitória','Mirassol']}
];
export const historical2016_17Clubs = {
 eng:['Arsenal','Bournemouth','Burnley','Chelsea','Crystal Palace','Everton','Hull City','Leicester City','Liverpool','Manchester City','Manchester United','Middlesbrough','Southampton','Stoke City','Sunderland','Swansea City','Tottenham Hotspur','Watford','West Bromwich Albion','West Ham United'],
 esp:['Alavés','Athletic Club','Atlético de Madrid','Barcelona','Celta Vigo','Deportivo La Coruña','Eibar','Espanyol','Granada','Las Palmas','Leganés','Málaga','Osasuna','Real Betis','Real Madrid','Real Sociedad','Sevilla','Sporting Gijón','Valencia','Villarreal'],
 ger:['Bayern Munich','Borussia Dortmund','Borussia Mönchengladbach','SC Freiburg','Hamburger SV','1. FC Köln','Bayer Leverkusen','Schalke 04','Werder Bremen','Hertha BSC','Mainz 05','Wolfsburg','Eintracht Frankfurt','Hoffenheim','Augsburg','Darmstadt 98','Ingolstadt 04','RB Leipzig'],
 ita:['Atalanta','Bologna','Cagliari','Chievo Verona','Crotone','Empoli','Fiorentina','Genoa','Inter','Juventus','Lazio','Milan','Napoli','Palermo','Pescara','Roma','Sampdoria','Sassuolo','Torino','Udinese'],
 fra:['Angers','Bastia','Bordeaux','Caen','Dijon','Guingamp','Lille','Lorient','Lyon','Marseille','Metz','Monaco','Montpellier','Nancy','Nantes','Nice','Paris Saint-Germain','Rennes','Saint-Étienne','Toulouse'],
 tur:['Beşiktaş','Fenerbahçe','Galatasaray','Trabzonspor','Başakşehir','Antalyaspor','Konyaspor','Gençlerbirliği','Bursaspor','Kasımpaşa','Osmanlıspor','Alanyaspor','Karabükspor','Akhisar Belediyespor','Gaziantepspor','Adanaspor','Kayserispor','Rizespor'],
 ned:['Ajax','Feyenoord','PSV','ADO Den Haag','Roda JC','Utrecht','AZ','Willem II','Twente','Vitesse','NEC','Heerenveen','PEC Zwolle','Groningen','Excelsior','Go Ahead Eagles','Heracles Almelo','Sparta Rotterdam'],
 rus:['Spartak Moscow','CSKA Moscow','Zenit','Krasnodar','Terek Grozny','Rostov','Lokomotiv Moscow','Rubin Kazan','Amkar Perm','Ufa','Ural','Anzhi Makhachkala','Krylia Sovetov','Arsenal Tula','Orenburg','Tom Tomsk'],
 kaz:['Astana','Kairat','Aktobe','Tobol','Ordabasy','Irtysh Pavlodar','Kaisar','Atyrau','Shakhter Karagandy','Taraz','Zhetysu','Okzhetpes'],
 ukr:['Shakhtar Donetsk','Dynamo Kyiv','Zorya Luhansk','Olimpik Donetsk','Oleksandriya','Vorskla Poltava','Chornomorets Odesa','Zirka Kropyvnytskyi','Karpaty Lviv','Volyn Lutsk','Dnipro','Stal Kamianske'],
 chn:['Guangzhou Evergrande','Shanghai SIPG','Shanghai Shenhua','Beijing Guoan','Hebei China Fortune','Guangzhou R&F','Shandong Luneng','Tianjin Quanjian','Jiangsu Suning','Chongqing Lifan','Yanbian Funde','Henan Jianye','Changchun Yatai','Liaoning Whowin','Tianjin Teda','Hangzhou Greentown'],
 mls:['Chicago Fire','Colorado Rapids','Columbus Crew','D.C. United','FC Dallas','Houston Dynamo','LA Galaxy','Montreal Impact','New England Revolution','New York City FC','New York Red Bulls','Orlando City','Philadelphia Union','Portland Timbers','Real Salt Lake','San Jose Earthquakes','Seattle Sounders','Sporting Kansas City','Toronto FC','Vancouver Whitecaps'],
 ksa:['Al-Hilal','Al-Nassr','Al-Ittihad','Al-Ahli','Al-Shabab','Al-Ettifaq','Al-Taawoun','Al-Fateh','Al-Faisaly','Al-Wehda','Al-Raed','Al-Khaleej','Al-Qadsiah','Al-Batin'],
 bra:['Palmeiras','Botafogo','Fluminense','Cruzeiro','São Paulo','Atlético Mineiro','Athletico Paranaense','Internacional','Santos','Grêmio','Vitória','Ponte Preta','Coritiba','Figueirense','Sport Recife','Santa Cruz','América Mineiro','Chapecoense']
};
// Historical club membership for 2007/08 (calendar-year competitions use 2007).
// Club membership is based on the published season tables; squad data is separate.
export const historical2007_08Clubs = {
 tur:['Galatasaray','Fenerbahçe','Beşiktaş','Sivasspor','Kayserispor','Trabzonspor','Denizlispor','Ankaragücü','Gaziantepspor','Ankaraspor','Gençlerbirliği OFTAŞ','İstanbul BB','Bursaspor','Konyaspor','Gençlerbirliği','Manisaspor','Çaykur Rizespor','Kasımpaşa'],
 kaz:['Aktobe','Tobol','Shakhter Karagandy','Irtysh Pavlodar','Zhetysu','Alma-Ata','Vostok','Astana','Ordabasy','Kaisar','Esil Bogatyr','Ekibastuzets','Kairat','Atyrau','Okzhetpes','Taraz'],
 ukr:['Shakhtar Donetsk','Dynamo Kyiv','Metalist Kharkiv','Dnipro','Tavriya Simferopol','Arsenal Kyiv','Chornomorets Odesa','Vorskla Poltava','Metalurh Zaporizhzhia','Karpaty Lviv','Zorya Luhansk','Metalurh Donetsk','Kryvbas','FC Kharkiv','Naftovyk-Ukrnafta Okhtyrka','Zakarpattia Uzhhorod'],
 chn:['Changchun Yatai','Beijing Guoan','Shandong Luneng','Shanghai Shenhua','Dalian Shide','Tianjin TEDA','Wuhan Guanggu','Qingdao Zhongneng','Liaoning FC','Changsha Ginde','Zhejiang Lucheng','Henan Jianye','Shaanxi Baorong','Shenzhen Shangqingyin','Xiamen Lanshi'],
 mls:['D.C. United','New England Revolution','New York Red Bulls','Kansas City Wizards','Chicago Fire','Columbus Crew','Toronto FC','Chivas USA','Houston Dynamo','FC Dallas','Colorado Rapids','LA Galaxy','Real Salt Lake'],
 ksa:['Al-Hilal','Al-Ittihad','Al-Shabab','Al-Ettifaq','Al-Nassr','Al-Wehda','Al-Hazem','Al-Ahli','Al-Watani','Najran','Al-Tai','Al-Qadsiah'],
 bra:['São Paulo','Santos','Flamengo','Fluminense','Cruzeiro','Grêmio','Palmeiras','Atlético Mineiro','Botafogo','Vasco da Gama','Internacional','Athletico Paranaense','Figueirense','Sport Recife','Náutico','Goiás','Corinthians','Juventude','Paraná','América-RN']
};
export const leagueClubNames = leagueCatalog.flatMap(league=>league.clubs);
export const leagueForClub = name => leagueCatalog.find(league=>league.clubs.includes(name)) || null;
export function clubsForSeason(leagueId, season='2026/27') {
 const league=leagueCatalog.find(item=>item.id===leagueId);
 if(!league)return [];
 return season==='2016/17' ? (historical2016_17Clubs[leagueId]||[]) : season==='2007/08' ? (historical2007_08Clubs[leagueId]||league.clubs) : league.clubs;
}
