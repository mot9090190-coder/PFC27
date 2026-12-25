import { clubLogoUrl } from './data/club-logos.js';
const COUNTRY_NAMES={ENG:'Англия',ESP:'Испания',GER:'Германия',ITA:'Италия',FRA:'Франция',TUR:'Турция',NED:'Нидерланды',RUS:'Россия',KAZ:'Казахстан',UKR:'Украина',CHN:'Китай',USA:'США / Канада',KSA:'Саудовская Аравия',BRA:'Бразилия',POR:'Португалия',BEL:'Бельгия',SCO:'Шотландия',INT:'Другие страны'};
const FLAGS={ENG:'🇬🇧',ESP:'🇪🇸',GER:'🇩🇪',ITA:'🇮🇹',FRA:'🇫🇷',TUR:'🇹🇷',NED:'🇳🇱',RUS:'🇷🇺',KAZ:'🇰🇿',UKR:'🇺🇦',CHN:'🇨🇳',USA:'🇺🇸',KSA:'🇸🇦',BRA:'🇧🇷',POR:'🇵🇹',BEL:'🇧🇪',SCO:'🏴',INT:'🌍'};
function strength(name){const n=name.toLowerCase();const elite=['real madrid','manchester city','bayern','liverpool','arsenal','barcelona','paris saint-germain','inter','milan','juventus','chelsea'];if(elite.some(x=>n.includes(x)))return 5;const strong=['manchester united','atlético','napoli','dortmund','tottenham','newcastle','leverkusen','psv','ajax','benfica','porto','al-hilal','al-nassr','flamengo','palmeiras','galatasaray','fenerbahçe','zenit','shakhtar','inter miami'];if(strong.some(x=>n.includes(x)))return 4;const mid=['roma','lazio','atalanta','monaco','marseille','lyon','sevilla','villarreal','real sociedad','eintracht','rb leipzig','sporting','kairat','astana','krasnodar','cska','sparta','feyenoord'];if(mid.some(x=>n.includes(x)))return 3;return 2;}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function renderTeamSelect({state,leagueCatalog,importedSeasonClubs,onStart,onBack=()=>{},season='2026/27',availableClubs=null}){
 const root=document.querySelector('#screen'),countryByCode={...COUNTRY_NAMES};
 const leagues=leagueCatalog.filter(l=>!l.id.startsWith('fc27-'));
 const pool=[...new Set((availableClubs||Object.values(importedSeasonClubs?.[season]||{}).flat()).filter(Boolean))];
 const countries=[...new Set([...leagues.map(l=>l.country&&l.country!=='INT'?l.country:'INT'),'INT'])].sort((a,b)=>(countryByCode[a]||a).localeCompare(countryByCode[b]||b,'ru'));
 const picks={home:state.home||pool[0],away:state.away||pool.find(n=>n!==state.home)||pool[1]};
 const filters={home:'ENG',away:'ENG'};
 let notice='';
 root.innerHTML=`<section class="team-select-screen">
 <header class="team-select-head"><button type="button" class="team-select-back" id="teams-back">← СЕЗОНЫ</button><div><small>PFC27 · ${escapeHTML(season)}</small><b>ВЫБЕРИ КОМАНДЫ</b></div><button type="button" class="team-select-start" id="teams-start">ДАЛЕЕ →</button></header>
 <div class="team-select-side" data-side="home"><div class="team-side-label">ДОМА · ИГРОК 1</div><select class="country-filter" aria-label="Страна первой команды"></select><div class="club-carousel"></div></div>
 <div class="team-select-side" data-side="away"><div class="team-side-label">ГОСТИ · ИГРОК 2</div><select class="country-filter" aria-label="Страна второй команды"></select><div class="club-carousel"></div></div>
 <p class="team-select-notice" id="team-select-notice">Выбери домашнюю и гостевую команды, затем нажми «Далее».</p></section>`;
 root.querySelector('#teams-back').onclick=onBack;
 const noticeEl=root.querySelector('#team-select-notice');
 function clubItems(code){
  const out=[];
  for(const name of pool){
   const league=leagues.find(l=>(importedSeasonClubs?.[season]?.[l.id]||l.clubs||[]).includes(name));
   const country=league?.country&&league.country!=='INT'?league.country:'INT';
   if(country!==code||out.some(x=>x.name===name))continue;
   out.push({name,league:league?.competition||league?.name||('СЕЗОН '+season),country});
  }
  return out;
 }
 function crest(name,country){
  const src=clubLogoUrl(name,country);
  return src?'<img class="club-crest-image" src="'+src+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">':'<span class="club-crest-missing" aria-hidden="true"></span>';
 }
 function renderSide(side){
  const box=root.querySelector('[data-side="'+side+'"]'),select=box.querySelector('.country-filter');
  select.innerHTML=countries.map(code=>'<option value="'+code+'">'+(FLAGS[code]||'🌍')+' '+escapeHTML(countryByCode[code]||code)+'</option>').join('');
  select.value=filters[side];
  select.onchange=()=>{filters[side]=select.value;renderSide(side);};
  const clubs=clubItems(filters[side]);
  box.querySelector('.club-carousel').innerHTML=clubs.length?clubs.map(item=>{
   const active=picks[side]===item.name;
   return '<button type="button" class="club-team-card '+(active?'selected':'')+'" data-club="'+escapeHTML(item.name)+'"><span class="club-card-country">'+(FLAGS[item.country]||'🌍')+' '+escapeHTML(countryByCode[item.country]||item.country)+'</span>'+crest(item.name,item.country)+'<span class="club-card-name">'+escapeHTML(item.name)+'</span><span class="club-card-stars" aria-label="Сила команды '+strength(item.name)+' из 5">'+Array.from({length:5},(_,i)=>'<i class="'+(i<strength(item.name)?'lit':'')+'">★</i>').join('')+'</span><span class="club-card-league">'+escapeHTML(item.league)+'</span></button>';
  }).join(''):'<div class="team-empty">В этом сезоне нет клубов для выбранной страны.</div>';
  box.querySelectorAll('[data-club]').forEach(card=>card.onclick=()=>{
   picks[side]=card.dataset.club;state[side]=picks[side];renderSide(side);
   noticeEl.textContent=picks.home===picks.away?'Нужны две разные команды. Выбери другой клуб.':'Выбрано: '+picks.home+' — '+picks.away+'. Нажми «Далее», когда будешь готов.';
  });
 }
 for(const side of ['home','away']){
  const league=leagues.find(l=>(importedSeasonClubs?.[season]?.[l.id]||l.clubs||[]).includes(picks[side]));
  filters[side]=league?.country&&league.country!=='INT'?league.country:'INT';
 }
 renderSide('home');renderSide('away');
 root.querySelector('#teams-start').onclick=()=>{
  if(!picks.home||!picks.away){noticeEl.textContent='Сначала выбери обе команды.';return;}
  if(picks.home===picks.away){noticeEl.textContent='Выбери два разных клуба.';return;}
  state.home=picks.home;state.away=picks.away;onStart();
 };
}