import { clubLogoUrl } from './data/club-logos.js';
const COUNTRY_NAMES={ENG:'Англия',ESP:'Испания',GER:'Германия',ITA:'Италия',FRA:'Франция',TUR:'Турция',NED:'Нидерланды',RUS:'Россия',KAZ:'Казахстан',UKR:'Украина',CHN:'Китай',USA:'США / Канада',KSA:'Саудовская Аравия',BRA:'Бразилия',POR:'Португалия',BEL:'Бельгия',SCO:'Шотландия',INT:'Другие страны'};
const FLAGS={ENG:'🇬🇧',ESP:'🇪🇸',GER:'🇩🇪',ITA:'🇮🇹',FRA:'🇫🇷',TUR:'🇹🇷',NED:'🇳🇱',RUS:'🇷🇺',KAZ:'🇰🇿',UKR:'🇺🇦',CHN:'🇨🇳',USA:'🇺🇸',KSA:'🇸🇦',BRA:'🇧🇷',POR:'🇵🇹',BEL:'🇧🇪',SCO:'🏴',INT:'🌍'};
const CREST_COLORS={'Arsenal':['#ef0107','#fff'],'Manchester City':['#6cabdd','#fff'],'Manchester United':['#da291c','#fbe122'],'Liverpool':['#c8102e','#f6ebd3'],'Chelsea':['#034694','#fff'],'Tottenham Hotspur':['#fff','#132257'],'Barcelona':['#a50044','#004d98'],'Real Madrid':['#fff','#febe10'],'Atlético de Madrid':['#cb3524','#fff'],'Bayern Munich':['#dc052d','#fff'],'Borussia Dortmund':['#fbe122','#111'],'Juventus':['#111','#fff'],'Milan':['#fb090b','#111'],'Inter':['#00529f','#111'],'Paris Saint-Germain':['#004170','#ed1c24'],'Ajax':['#d2122e','#fff'],'Galatasaray':['#a32638','#fdb912'],'Fenerbahçe':['#002d62','#f7d417'],'Zenit':['#0095d9','#fff'],'Spartak Moscow':['#e31e24','#fff'],'Astana':['#00a3e0','#f4d21f'],'Kairat':['#ffdf00','#111'],'Al-Hilal':['#0057b8','#fff'],'Al-Nassr':['#f7d116','#123b75'],'Flamengo':['#d71920','#111'],'Inter Miami':['#f7a8c4','#111']};
function strength(name){const n=name.toLowerCase();const elite=['real madrid','manchester city','bayern','liverpool','arsenal','barcelona','paris saint-germain','inter','milan','juventus','chelsea'];if(elite.some(x=>n.includes(x)))return 5;const strong=['manchester united','atlético','napoli','dortmund','tottenham','newcastle','leverkusen','psv','ajax','benfica','porto','al-hilal','al-nassr','flamengo','palmeiras','galatasaray','fenerbahçe','zenit','shakhtar','inter miami'];if(strong.some(x=>n.includes(x)))return 4;const mid=['roma','lazio','atalanta','monaco','marseille','lyon','sevilla','villarreal','real sociedad','eintracht','rb leipzig','sporting','kairat','astana','krasnodar','cska','sparta','feyenoord'];if(mid.some(x=>n.includes(x)))return 3;return 2;}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function renderTeamSelect({state,leagueCatalog,importedSeasonClubs,onStart,season='2026/27',availableClubs=null}){
 const root=document.querySelector('#screen');
 const countryByCode={...COUNTRY_NAMES};
 const leagues=leagueCatalog.filter(l=>!l.id.startsWith('fc27-'));
 const seasonClubList=[...new Set((availableClubs||Object.values(importedSeasonClubs?.[season]||{}).flat()).filter(Boolean))];
 const countries=[...new Set([...leagues.map(l=>l.country&&l.country!=='INT'?l.country:'INT'),'INT'])].sort((a,b)=>(countryByCode[a]||a).localeCompare(countryByCode[b]||b,'ru'));
 const picks={home:state.home||'Manchester City',away:state.away||'Arsenal'};
 const filters={home:'ENG',away:'ENG'};
 let started=false;const userPicked=new Set();
 root.innerHTML='<section class="team-select-screen"><div class="team-select-side" data-side="home"><select class="country-filter" aria-label="Страна"></select><div class="club-carousel"></div></div><div class="team-select-side" data-side="away"><select class="country-filter" aria-label="Страна"></select><div class="club-carousel"></div></div></section>';
 function countryLeagues(code){return leagues.filter(l=>(l.country&&l.country!=='INT'?l.country:'INT')===code);}
 function clubItems(code){
  const out=[];
  const pool=seasonClubList.length?seasonClubList:Object.values(importedSeasonClubs?.[season]||{}).flat();
  for(const name of pool){
   const league=leagues.find(l=>(importedSeasonClubs?.[season]?.[l.id]||l.clubs||[]).includes(name));
   const country=league?.country&&league.country!=='INT'?league.country:'INT';
   if(country!==code)continue;
   if(!out.some(x=>x.name===name))out.push({name,league:league?.competition||league?.name||('СЕЗОН '+season),country});
  }
  return out;
 }
 function crest(name,country){
  const src=clubLogoUrl(name,country);
  return src?'<img class="club-crest-image" src="'+src+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">':'<span class="club-crest-missing" aria-hidden="true"></span>';
 }
 function renderSide(side){
  const box=root.querySelector('[data-side="'+side+'"]');
  const select=box.querySelector('.country-filter');
  select.innerHTML=countries.map(code=>'<option value="'+code+'">'+(FLAGS[code]||'🌍')+' '+escapeHTML(countryByCode[code]||code)+'</option>').join('');
  select.value=filters[side];
  select.onchange=()=>{filters[side]=select.value;renderSide(side);};
  const clubs=clubItems(filters[side]);
  box.querySelector('.club-carousel').innerHTML=clubs.map(item=>{
   const active=picks[side]===item.name;
   return '<button type="button" class="club-team-card '+(active?'selected':'')+'" data-club="'+escapeHTML(item.name)+'"><span class="club-card-country">'+(FLAGS[item.country]||'🌍')+' '+escapeHTML(countryByCode[item.country]||item.country)+'</span>'+crest(item.name,item.country)+'<span class="club-card-name">'+escapeHTML(item.name)+'</span><span class="club-card-stars" aria-label="Сила команды '+strength(item.name)+' из 5">'+Array.from({length:5},(_,i)=>'<i class="'+(i<strength(item.name)?'lit':'')+'">★</i>').join('')+'</span><span class="club-card-league">'+escapeHTML(item.league)+'</span></button>';
  }).join('');
  box.querySelectorAll('[data-club]').forEach(card=>card.onclick=()=>{
   picks[side]=card.dataset.club;
   userPicked.add(side);
   state[side]=picks[side];
   renderSide(side);
   if(userPicked.has('home')&&userPicked.has('away')&&picks.home&&picks.away&&picks.home!==picks.away){
    if(started)return;
    started=true;
    state.home=picks.home;state.away=picks.away;
    onStart();
   }
  });
  const selected=clubs.find(x=>x.name===picks[side]);
  if(!selected&&clubs.length){picks[side]=clubs[0].name;state[side]=picks[side];}
 }
 // Keep the initial teams visible in their respective country carousels.
 for(const side of ['home','away']){
  const league=leagues.find(l=>(importedSeasonClubs?.[season]?.[l.id]||l.clubs||[]).includes(picks[side]));
  if(league)filters[side]=league.country&&league.country!=='INT'?league.country:'INT'; else filters[side]='INT';
 }
 renderSide('home');renderSide('away');
}
