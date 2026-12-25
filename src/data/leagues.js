// PFC27 league catalogue. Clubs outside the verified roster packs use clearly-labelled generic match squads.
export const leagueCatalog = [
 {id:'eng',name:'Англия',competition:'Premier League',country:'ENG',clubs:['Arsenal','Manchester City','Liverpool','Chelsea','Manchester United','Tottenham Hotspur']},
 {id:'esp',name:'Испания',competition:'La Liga',country:'ESP',clubs:['Barcelona','Real Madrid','Atlético Madrid','Sevilla','Valencia','Villarreal']},
 {id:'ger',name:'Германия',competition:'Bundesliga',country:'GER',clubs:['Bayern Munich','Borussia Dortmund','RB Leipzig','Bayer Leverkusen','Schalke 04','Borussia Mönchengladbach']},
 {id:'ita',name:'Италия',competition:'Serie A',country:'ITA',clubs:['Juventus','Inter','AC Milan','Napoli','Roma','Lazio']},
 {id:'fra',name:'Франция',competition:'Ligue 1',country:'FRA',clubs:['Paris Saint-Germain','Marseille','Lyon','Monaco','Lille','Nice']},
 {id:'tur',name:'Турция',competition:'Süper Lig',country:'TUR',clubs:['Galatasaray','Fenerbahçe','Beşiktaş','Trabzonspor','Başakşehir','Bursaspor']},
 {id:'ned',name:'Нидерланды',competition:'Eredivisie',country:'NED',clubs:['Ajax','PSV','Feyenoord','AZ Alkmaar','Twente','Utrecht']},
 {id:'rus',name:'Россия',competition:'Премьер-лига',country:'RUS',clubs:['Zenit','Spartak Moscow','CSKA Moscow','Lokomotiv Moscow','Krasnodar','Rubin Kazan']},
 {id:'kaz',name:'Казахстан',competition:'Qazaqstan Premier League',country:'KAZ',clubs:['Astana','Kairat','Tobol','Ordabasy','Aktobe','Atyrau']},
 {id:'ukr',name:'Украина',competition:'Премьер-лига',country:'UKR',clubs:['Shakhtar Donetsk','Dynamo Kyiv','Dnipro-1','Zorya Luhansk','Polissya Zhytomyr','Metalist 1925']},
 {id:'chn',name:'Китай',competition:'Chinese Super League',country:'CHN',clubs:['Shanghai Port','Shanghai Shenhua','Shandong Taishan','Beijing Guoan','Guangzhou FC','Wuhan Three Towns']},
 {id:'mls',name:'США / Канада',competition:'MLS',country:'USA',clubs:['Inter Miami','LA Galaxy','Los Angeles FC','New York City FC','Seattle Sounders','Atlanta United']},
 {id:'ksa',name:'Саудовская Аравия',competition:'Saudi Pro League',country:'KSA',clubs:['Al Hilal','Al Nassr','Al Ittihad','Al Ahli','Al Shabab','Al Ettifaq']},
 {id:'bra',name:'Бразилия',competition:'Brasileirão Série A',country:'BRA',clubs:['Flamengo','Palmeiras','São Paulo','Corinthians','Santos','Grêmio']}
];
export const leagueClubNames = leagueCatalog.flatMap(league=>league.clubs);
export const leagueForClub = name => leagueCatalog.find(league=>league.clubs.includes(name)) || null;
