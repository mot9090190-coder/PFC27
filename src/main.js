import { season2026_27, getStartingXI, validateSeasonDatabase } from './data/season-2026-27.js';
import { season2016_17, getStartingXI2016_17, validateSeason2016_17 } from './data/season-2016-17.js';
import { leagueCatalog, clubsForSeason } from './data/leagues.js';
import { importedRosters, importedSeasonClubs, importedLeagueNames } from './data/imported-rosters.js';
import { appearanceProfiles } from './data/appearance-profiles.js';
import { createFootballerSprite, applyFootballerAppearance, setAppearanceDatabase, updateFootballerAnimation, triggerFootballerAction, playGoalCelebration, ANIMATION_LIBRARY, playAnimationClip, setFootballerDirection } from './animation.js';
import { FootballMatch } from './engine.js';
import { renderTeamSelect } from './team-select.js';
import { renderTactics } from './tactics.js';
import { openPeer, waitForFriend, joinFriend } from './online.js';
import { startPFC27Trailer } from './trailer.js';
// FC27 snapshot: expose every additional licensed league/club in the season selector.
for (const [id, competition] of Object.entries(importedLeagueNames || {})) {
  const clubs = importedSeasonClubs?.['2026/27']?.[id] || [];
  if (clubs.length && !leagueCatalog.some(item => item.id === id)) {
    leagueCatalog.push({id, name: competition, competition, country: 'INT', clubs});
  }
}
const appearanceCounts=setAppearanceDatabase(importedRosters, appearanceProfiles);
for(const [season,count] of Object.entries(appearanceCounts))if(count<300)console.warn('PFC27 appearance profiles below target:',season,count);
const root=document.querySelector('#screen');
const state={player:{name:'New Player',position:'ST',hair:'Dark',kit:'#bd3038',height:180},home:'Manchester City',away:'Arsenal',score:[0,0],active:0,difficulty:1,matchDuration:360,season:'2026/27',league:'eng',fuzUnlocked:false,onlinePeer:null,lineups:{}};
const squads=Object.fromEntries(season2026_27.clubs.map(club=>[club.name,club.players]));
const clubKits={'Arsenal':'#ef0107','Manchester City':'#6cabdd','Liverpool':'#c8102e','Barcelona':'#a50044','Real Madrid':'#f5f2e9','Bayern Munich':'#dc052d'};
const databaseCheck=validateSeasonDatabase();
const retroCheck=validateSeason2016_17();
if(!databaseCheck.valid)console.warn('PFC27 2026/27 database validation:',databaseCheck.issues);
if(!retroCheck.valid)console.warn('PFC27 2016/17 database validation:',retroCheck.issues);
function home(){root.classList.remove('in-match');root.innerHTML=`<section class="hero"><div class="eyebrow">PIXEL FOOTBALL CAREER 27 · MATCH ENGINE</div><h1>THE BEAUTIFUL<br><span>PIXEL GAME.</span></h1><p class="hero-copy">Сезоны · клубы · составы · матчи. Выходи на поле.</p><div class="stadium-art" aria-hidden="true"><div class="stadium-lights"></div><div class="stadium-pitch"><i class="pitch-half"></i><i class="pitch-circle"></i><i class="pitch-box pitch-box-left"></i><i class="pitch-box pitch-box-right"></i><i class="pitch-player player-a"></i><i class="pitch-player player-b"></i><i class="pitch-player player-c"></i><i class="pitch-ball"></i></div><span class="stadium-caption">MATCHDAY / 2026—27</span></div><div class="menu-grid"><button class="mode-card featured" data-screen="match"><span class="card-index">01 / PLAY</span><strong>МАТЧ</strong><small>Выбор лиги, сезона и стартового состава</small><span class="card-arrow">↗</span></button><button class="mode-card" data-screen="training"><span class="card-index">02 / TRAINING</span><strong>ТРЕНИРОВКА</strong><small>Удары по воротам и реакция вратаря</small><span class="card-arrow">↗</span></button><button class="mode-card" data-screen="editor"><span class="card-index">03 / CREATE</span><strong>РЕДАКТОР</strong><small>Создай своего футболиста</small><span class="card-arrow">↗</span></button><button class="mode-card" data-screen="online"><span class="card-index">04 / ONLINE</span><strong>МАТЧ С ДРУГОМ</strong><small>Создай комнату или введи код друга</small><span class="card-arrow">↗</span></button><button class="mode-card" data-screen="settings"><span class="card-index">05 / OPTIONS</span><strong>НАСТРОЙКИ</strong><small>Промокод FUZ и параметры</small><span class="card-arrow">↗</span></button><button class="mode-card" data-screen="sprite-preview"><span class="card-index">06 / PLAYER ART</span><strong>ПРОСМОТР СПРАЙТА</strong><small>Месси · поворот 360° · анимации</small><span class="card-arrow">↗</span></button><button class="mode-card" data-screen="customizer"><span class="card-index">07 / CREATE PLAYER</span><strong>КАСТОМИЗАЦИЯ</strong><small>Собери внешность футболиста с нуля</small><span class="card-arrow">↗</span></button><div class="mode-card locked"><span class="card-index">07 / CAREER</span><strong>КАРЬЕРА ИГРОКА</strong><small>Отдельный режим ещё в разработке</small><span class="lock">SOON</span></div></div></section><footer class="footer"><span>BUILT FOR THE LOVE OF FOOTBALL</span><span>PFC27 · PRE-ALPHA</span><button type="button" class="trailer-launch" data-screen="trailer">СМОТРЕТЬ ТРЕЙЛЕР</button><a class="sofifa-credit" href="https://github.com/mot9090190-coder/PFC27/blob/main/docs/DATA_SOURCES.md" target="_blank" rel="noopener noreferrer">DATA SOURCES</a></footer>`;root.querySelectorAll('[data-screen]').forEach(b=>b.onclick=()=>{if(b.dataset.screen==='editor')editor();else if(b.dataset.screen==='settings')settings();else if(b.dataset.screen==='online')onlineSetup();else if(b.dataset.screen==='training')training();else if(b.dataset.screen==='sprite-preview')spritePreview();else if(b.dataset.screen==='customizer')customizer();else if(b.dataset.screen==='trailer')startPFC27Trailer({force:true});else setup();});}
function shell(title,body){root.innerHTML=`<section class="subpage"><button class="back" id="back">← MAIN MENU</button><div class="eyebrow">PFC27 / PRE-ALPHA</div><h2 class="page-title">${title}</h2>${body}</section>`;document.querySelector('#back').onclick=home;}

function training(){
 shell('ВРАТАРСКАЯ ТРЕНИРОВКА',`<div class="panel training-panel"><div class="training-top"><span>УДАРЫ ПО ВОРОТАМ</span><b id="training-score">0 / 0</b></div><div class="training-goal" id="training-goal"><div class="goal-net"></div><div class="keeper" id="training-keeper"><i></i></div><div class="training-ball" id="training-ball"></div></div><p class="note" id="training-note">Выбери угол удара. Вратарь будет пытаться угадать направление.</p><div class="training-targets"><button class="action" data-shot="left">ЛЕВЫЙ УГОЛ</button><button class="action" data-shot="center">ПО ЦЕНТРУ</button><button class="action" data-shot="right">ПРАВЫЙ УГОЛ</button></div><button class="back" id="training-reset">СБРОСИТЬ СЕРИЮ</button></div>`);
 let goals=0,shots=0,busy=false;
 const keeper=document.querySelector('#training-keeper'),ball=document.querySelector('#training-ball'),note=document.querySelector('#training-note'),score=document.querySelector('#training-score');
 document.querySelectorAll('[data-shot]').forEach(button=>button.onclick=()=>{
  if(busy)return;busy=true;shots++;
  const target=button.dataset.shot,guess=['left','center','right'][Math.floor(Math.random()*3)];
  const x={left:'18%',center:'50%',right:'82%'};
  ball.style.left=x[target];ball.classList.add('shooting');
  keeper.style.left=x[guess];keeper.classList.add('diving');
  const saved=target===guess; if(!saved)goals++;
  note.textContent=saved?'ВРАТАРЬ УГАДАЛ УГОЛ — СЕЙВ!':'ГОЛ! Вратарь не достал мяч.';
  score.textContent=goals+' / '+shots;
  window.setTimeout(()=>{ball.classList.remove('shooting');ball.style.left='50%';keeper.classList.remove('diving');keeper.style.left='50%';busy=false;},900);
 });
 document.querySelector('#training-reset').onclick=()=>{goals=0;shots=0;score.textContent='0 / 0';note.textContent='Серия сброшена. Выбери угол удара.';};
}

function onlineSetup(){
 shell('ONLINE FRIEND MATCH',`<div class="panel"><p class="note">Онлайн-матч идёт напрямую между браузерами через WebRTC. Один игрок создаёт комнату и отправляет код второму. Для соединения обоим нужен интернет.</p><div class="form-grid"><button class="action" id="create-room">СОЗДАТЬ КОМНАТУ</button><label class="field">КОД КОМНАТЫ ДРУГА<input id="join-code" placeholder="Вставь код комнаты" autocomplete="off"></label></div><button class="action" id="join-room">ПОДКЛЮЧИТЬСЯ</button><p class="note" id="online-status">После соединения начнётся матч Manchester City против Arsenal. Создатель комнаты играет за City.</p><div class="field" id="room-wrap" hidden>ТВОЙ КОД КОМНАТЫ<input id="room-code" readonly><button class="action" id="copy-room">СКОПИРОВАТЬ КОД</button></div></div>`);
 const status=document.querySelector('#online-status');
 document.querySelector('#create-room').onclick=async()=>{
  status.textContent='Создаю комнату…';
  try{const opened=await openPeer();state.onlinePeer=opened.peer;document.querySelector('#room-wrap').hidden=false;document.querySelector('#room-code').value=opened.id;status.textContent='Комната готова. Отправь код другу и дождись подключения.';const connection=await waitForFriend(opened.peer);state.home='Manchester City';state.away='Arsenal';state.season='2026/27';match({role:'host',connection,peer:opened.peer});}
  catch(error){status.textContent=error.message||'Не удалось создать комнату.';}
 };
 document.querySelector('#copy-room').onclick=async()=>{const code=document.querySelector('#room-code').value;try{await navigator.clipboard.writeText(code);status.textContent='Код скопирован. Отправь его другу.';}catch{status.textContent='Выдели и скопируй код вручную.';}};
 document.querySelector('#join-room').onclick=async()=>{
  const code=document.querySelector('#join-code').value.trim();if(!code){status.textContent='Сначала введи код комнаты.';return;}
  status.textContent='Подключаюсь…';
  try{const opened=await openPeer();state.onlinePeer=opened.peer;const connection=await joinFriend(opened.peer,code);state.home='Manchester City';state.away='Arsenal';state.season='2026/27';match({role:'guest',connection,peer:opened.peer});}
  catch(error){status.textContent=error.message||'Не удалось подключиться.';}
 };
}
function editor(){shell('PLAYER EDITOR',`<div class="panel"><div class="editor-preview"><div class="pixel-player" id="avatar" style="--kit:${state.player.kit}"><i class="head"></i><i class="shirt"></i><i class="shorts"></i><i class="legs"></i></div></div><div class="form-grid"><label class="field">ИМЯ ФУТБОЛИСТА<input id="pname" value="${state.player.name}" maxlength="24"></label><label class="field">ПОЗИЦИЯ<select id="position">${['GK','LB','CB','RB','CDM','CM','CAM','LM','RM','LW','RW','ST'].map(x=>`<option ${x===state.player.position?'selected':''}>${x}</option>`).join('')}</select></label><label class="field">ЦВЕТ ФОРМЫ<select id="kit"><option value="#bd3038">Red</option><option value="#263c91">Blue</option><option value="#e8e5d9">White</option><option value="#20242b">Black</option><option value="#e0c63e">Yellow</option></select></label><label class="field">РОСТ<input id="height" type="number" min="150" max="210" value="${state.player.height}"></label></div><button class="action" id="save">SAVE PLAYER</button><p class="note" id="save-note">Базовый редактор. Модульные лица, причёски, телосложение, рукава, бутсы и расширенные наборы деталей добавляются следующими этапами.</p></div><h3 class="page-title">PLAYER ATTRIBUTES</h3><div class="stat-list">${['Ловкость','Баланс','Реакция','Контроль','Дриблинг','Собранность','Ускорение','Скорость рывка','Атакующая позиция','Завершение','Сила удара','Дальние удары','Удары с лёта','Пенальти','Видение паса','Навесы','Точность штрафного','Короткий пас','Длинный пас','Подкрутка','Прыжки','Сила','Выносливость','Агрессия','Перехваты','Игра головой','Чтение в защите','Отбор','Подкат'].map((s,i)=>`<div class="stat">${s}<b>${[78,75,77,80,76,74,82,80,72,74,77,68,66,70,73,69,65,78,72,71,74,73,80,66,62,70,68,71,69][i]}</b></div>`).join('')}</div>`);const kit=document.querySelector('#kit');kit.value=state.player.kit;kit.onchange=()=>{state.player.kit=kit.value;document.querySelector('#avatar').style.setProperty('--kit',kit.value)};document.querySelector('#save').onclick=()=>{state.player.name=document.querySelector('#pname').value||'New Player';state.player.position=document.querySelector('#position').value;state.player.height=Number(document.querySelector('#height').value)||180;document.querySelector('#save-note').textContent='Игрок сохранён в текущей сессии: '+state.player.name+' · '+state.player.position;};}
function setup(){
 root.classList.remove('in-match');
 root.innerHTML=`<section class="season-select-screen"><div class="season-select-head"><small>PIXEL FOOTBALL CAREER 27</small><h2>ВЫБЕРИ СЕЗОН</h2><p>Сначала выбери эпоху футбола, затем клубы и состав.</p></div><div class="season-options"><button class="season-option" data-season="2026/27"><b>2026 / 27</b><span>СОВРЕМЕННЫЙ ФУТБОЛ</span><small>Актуальные составы и клубы</small></button><button class="season-option" data-season="2016/17"><b>2016 / 17</b><span>ЗОЛОТАЯ ЭПОХА</span><small>Исторические составы</small></button></div><button class="back season-back" id="season-back">← ГЛАВНОЕ МЕНЮ</button></section>`;
 root.querySelector('#season-back').onclick=home;
 root.querySelectorAll('[data-season]').forEach(button=>button.onclick=()=>{
  state.season=button.dataset.season;
  const available=state.season==='2026/27'?[...new Set(Object.values(importedSeasonClubs?.[state.season]||{}).flat())]:Object.keys(importedRosters?.[state.season]||{});
  if(!available.length){state.season='2026/27';const head=root.querySelector('.season-select-head p');if(head)head.textContent='Для этого сезона пока нет загруженных клубов. Выбери другой сезон.';return;}
  state.home=available.includes(state.home)?state.home:available[0];
  state.away=available.find(name=>name!==state.home)||available[1]||available[0];
  renderTeamSelect({state,leagueCatalog,importedSeasonClubs,season:state.season,availableClubs:available,onBack:setup,onStart:()=>openTactics()});
 });
}
function canonicalClubName(club){return club==='FC Barcelona'?'Barcelona':club;}
function fullRosterForClub(club){
 const canonical=canonicalClubName(club);
 if(state.season==='2016/17'){
  const historical=season2016_17.clubs.find(c=>c.name===canonical);
  if(historical?.players?.length)return historical.players;
 }
 const imported=importedRosters[state.season]?.[club]||importedRosters[state.season]?.[canonical];
 if(imported?.length)return imported;
 if(state.season==='2026/27')return season2026_27.clubs.find(c=>c.name===canonical)?.players||[];
 return season2016_17.clubs.find(c=>c.name===canonical)?.players||[];
}
function genericStartingXI(players){
 const group=p=>{const raw=String(p.group||'').toUpperCase(),pos=String(p.position||p.pos||'').toUpperCase().replace(/[ _]/g,'-');if(['GK','G','GOALKEEPER'].includes(raw)||['GK','G','GOALKEEPER'].includes(pos)||pos.includes('GOALKEEPER'))return'GK';if(['DEF','D'].includes(raw)||['LB','LWB','CB','RCB','LCB','RB','RWB','SW'].includes(pos)||/BACK|DEFENDER|STOPPER/.test(pos))return'DEF';if(['FWD','F'].includes(raw)||['ST','CF','LW','RW','SS','FW','FWD'].includes(pos)||/FORWARD|STRIKER|WINGER/.test(pos)||pos.includes('LEFT-WING')||pos.includes('RIGHT-WING'))return'FWD';return'MID';};
 const pool=(Array.isArray(players)?players:[]).filter(p=>p&&p.name),used=new Set(),xi=[];
 const take=g=>{const p=pool.filter(x=>!used.has(x)&&group(x)===g).sort((a,b)=>Number(b.rating||b.overall||b.ovr||0)-Number(a.rating||a.overall||a.ovr||0))[0];if(p){used.add(p);xi.push(p);}};
 for(const g of ['GK','DEF','DEF','DEF','DEF','MID','MID','MID','FWD','FWD','FWD'])take(g);
 for(const p of pool){if(xi.length>=11)break;if(!used.has(p)){used.add(p);xi.push(p);}}
 return xi.slice(0,11);
}
function startingXIForClub(club){
 const canonical=canonicalClubName(club);
 if(state.season==='2016/17'){const xi=getStartingXI2016_17(canonical);if(xi.length===11)return xi;}
 if(state.season==='2026/27'){const xi=getStartingXI(canonical);if(xi.length===11)return xi;}
 return genericStartingXI(fullRosterForClub(club));
}
function rosterForSelectedClub(club){return fullRosterForClub(club);}
function openTactics(){
 const players=state.lineups[state.season+'|'+state.home]||rosterForSelectedClub(state.home);
 renderTactics({state,players,onBack:()=>renderTeamSelect({state,leagueCatalog,importedSeasonClubs,season:state.season,availableClubs:state.season==='2026/27'?[...new Set(Object.values(importedSeasonClubs?.[state.season]||{}).flat())]:Object.keys(importedRosters?.[state.season]||{}),onBack:setup,onStart:()=>openTactics()}),onStart:()=>match()});
}
function spritePreview(){
 const categories=[['all','ВСЕ'],['action','ДЕЙСТВИЯ'],['feint','ФИНТЫ'],['celebration','ПРАЗДНОВАНИЯ']];
 shell('MESSI · SPRITE LAB',`<div class="messi-viewer">
  <div class="messi-stage" id="messi-stage"></div>
  <div class="pfc-art-library">
   <div class="pfc-art-card"><b>900 PLAYER SPRITES · ATLAS</b><img src="../assets/player-sprites-900.png" alt="Атлас из 900 футбольных спрайтов" loading="lazy"></div>
   <div class="pfc-art-card"><b>FOOTBALL LEGENDS · SPRITE SHEET</b><img src="../assets/football-legends-sprites.png" alt="Спрайт-лист футбольных легенд" loading="lazy"></div>
  </div>
  <div class="messi-view-controls"><label>ПОВОРОТ 360° <input id="messi-angle" type="range" min="0" max="360" step="90" value="0"></label><b id="messi-angle-label">0° · СПЕРЕДИ</b></div>
  <div class="messi-animation-panel"><div class="messi-animation-head"><b>АНИМАЦИИ</b><span>${ANIMATION_LIBRARY.length} клипов в текущей сборке</span></div><div class="messi-filter-row">${categories.map(([id,label])=>'<button type="button" data-clip-filter="'+id+'" class="'+(id==='all'?'active':'')+'">'+label+'</button>').join('')}</div><div class="messi-animation-list" id="messi-animation-list"></div></div>
  <p class="note">Это первый тестовый спрайт Месси в форме «Барселоны» сезона 2016/17. Сейчас доступны четыре направления поворота и процедурные клипы из существующей библиотеки; 800 уникальных покадровых анимаций ещё не готовы.</p>
 </div>`);
 const stage=document.querySelector('#messi-stage');
 const player=createFootballerSprite(0,0,{name:'Lionel Messi',number:10,season:'2016/17',club:'Barcelona'});
 player.classList.add('preview-footballer');
 Object.assign(player.dataset,{iconic:'messi',hair:'3',hairTone:'1',hairHighlight:'#493126',beard:'2',look:'1',build:'1',face:'1',hairStyle:'1',hairLength:'0',headShape:'2'});
 player.style.setProperty('--sprite-scale','3.1');
 player.style.setProperty('--shirt','#a50044');
 stage.appendChild(player);
 const directions=['north','east','south','west'],angleNames=['СПЕРЕДИ','ПРОФИЛЬ','СЗАДИ','ПРОФИЛЬ'];
 const angle=document.querySelector('#messi-angle'),angleLabel=document.querySelector('#messi-angle-label');
 const updateAngle=()=>{const step=(Math.round(Number(angle.value)/90)%4);setFootballerDirection(player,directions[step]);angleLabel.textContent=angle.value+'° · '+angleNames[step];};
 angle.oninput=updateAngle;updateAngle();
 const list=document.querySelector('#messi-animation-list');
 let filter='all';
 function renderClips(){
  const clips=ANIMATION_LIBRARY.filter(clip=>filter==='all'||clip.category===filter);
  list.innerHTML=clips.map(clip=>'<button type="button" class="messi-clip-button" data-clip="'+clip.id+'"><span>'+clip.base.replace(/-/g,' ').toUpperCase()+'</span><small>ВАРИАНТ '+(clip.variant+1)+'</small></button>').join('');
  list.querySelectorAll('[data-clip]').forEach(button=>button.onclick=()=>{playAnimationClip(player,button.dataset.clip);list.querySelectorAll('.messi-clip-button').forEach(item=>item.classList.toggle('active',item===button));});
 }
 document.querySelectorAll('[data-clip-filter]').forEach(button=>button.onclick=()=>{filter=button.dataset.clipFilter;document.querySelectorAll('[data-clip-filter]').forEach(item=>item.classList.toggle('active',item===button));renderClips();});
 renderClips();
}
function customizer(){
 const defaults={hair:0,hairTone:8,beard:0,skin:6,build:1,bodyType:1,face:0,style:0,hairLength:1,headShape:1,sleeves:'short',shirtColor:'#777777',bootColor:'#777777'};
 let look={...defaults};
 try{const saved=JSON.parse(localStorage.getItem('pfc27-custom-player')||'null');if(saved&&typeof saved==='object')look={...look,...saved};}catch{}
 const options=(items)=>items.map((item,i)=>'<option value="'+i+'">'+item+'</option>').join('');
 const select=(label,key,items)=>'<label class="field">'+label+'<select data-look="'+key+'">'+items+'</select></label>';
 const body=[
 '<div class="customizer-layout"><div class="customizer-preview-column">',
 '<div class="customizer-stage" id="customizer-stage"></div>',
 '<div class="customizer-angle"><label>ПОВОРОТ МОДЕЛИ<input id="custom-angle" type="range" min="0" max="360" step="90" value="0"></label><b id="custom-angle-label">0° · СПЕРЕДИ</b></div>',
 '<div class="customizer-actions"><button class="action" id="custom-reset">СБРОСИТЬ</button><button class="action" id="custom-save">СОХРАНИТЬ ВНЕШНОСТЬ</button></div>',
 '<p class="note" id="custom-note">Серая базовая модель. Меняй детали — результат сразу отображается слева.</p></div>',
 '<div class="customizer-controls">',
 select('МОДЕЛЬ ПРИЧЁСКИ','hair',options(['Короткая','Текстурная','Кудри','Зачёс','Объёмная','Длинная','Высокая','Афро'])),
 select('ЦВЕТ ВОЛОС','hairTone',options(['Чёрный','Тёмно-коричневый','Коричневый','Чёрно-серый','Светло-коричневый','Каштановый','Блонд','Тёмный каштан','Серый базовый'])),
 select('ДЛИНА ВОЛОС','hairLength','<option value="0">Очень короткие</option><option value="1">Короткие</option><option value="2">Средние</option><option value="3">Длинные</option>'),
 select('БОРОДА','beard','<option value="0">Нет</option><option value="1">Щетина</option><option value="2">Короткая борода</option><option value="3">Полная борода</option>'),
 select('ТОН КОЖИ','skin',options(['Светлый','Средне-светлый','Средний','Оливковый','Тёмный','Загорелый','Серый базовый'])),
 select('ТЕЛОСЛОЖЕНИЕ','build','<option value="0">Стройное</option><option value="1">Атлетичное</option><option value="2">Крепкое</option>'),
 select('ФОРМА РУКАВОВ','sleeves','<option value="short">Короткий рукав</option><option value="long">Длинный рукав</option>'),
 '<label class="field">ЦВЕТ ФОРМЫ<input type="color" data-look="shirtColor"></label>',
 '<label class="field">ЦВЕТ БУТС<input type="color" data-look="bootColor"></label>',
 select('ФОРМА ЛИЦА','face','<option value="0">Обычная</option><option value="1">Узкая</option><option value="2">Широкая</option><option value="3">Выраженная</option>'),
 select('СТИЛЬ ПРИЧЁСКИ','style','<option value="0">Классика</option><option value="1">Боковой пробор</option><option value="2">Фейд</option><option value="3">Текстура</option><option value="4">Длинные виски</option>'),
 '</div></div>'
 ].join('');
 shell('КАСТОМИЗАЦИЯ ФУТБОЛИСТА',body);
 const stage=document.querySelector('#customizer-stage');
 const player=createFootballerSprite(0,0,{name:'Custom Player',season:'2026/27'});
 player.classList.add('preview-footballer','customizer-footballer');
 player.style.setProperty('--sprite-scale','3.1');
 stage.appendChild(player);
 const directions=['north','east','south','west'],angle=document.querySelector('#custom-angle'),angleLabel=document.querySelector('#custom-angle-label');
 const angleNames=['СПЕРЕДИ','ПРОФИЛЬ','СЗАДИ','ПРОФИЛЬ'];
 const updateAngle=()=>{const step=(Math.round(Number(angle.value)/90)%4);setFootballerDirection(player,directions[step]);angleLabel.textContent=angle.value+'° · '+angleNames[step];};
 angle.oninput=updateAngle;updateAngle();
 function redraw(){
  applyFootballerAppearance(player,{name:'Custom Player',season:'2026/27',appearance:{...look,iconic:''}});
  player.style.setProperty('--sprite-scale','3.1');
 }
 document.querySelectorAll('[data-look]').forEach(control=>{
  control.value=String(look[control.dataset.look]);
  control.addEventListener('input',()=>{const key=control.dataset.look;look[key]=['hair','hairTone','beard','skin','build','bodyType','face','style','hairLength','headShape'].includes(key)?Number(control.value):control.value;redraw();});
 });
 document.querySelector('#custom-reset').onclick=()=>{look={...defaults};document.querySelectorAll('[data-look]').forEach(control=>control.value=String(look[control.dataset.look]));redraw();document.querySelector('#custom-note').textContent='Возвращена серая базовая модель.';};
 document.querySelector('#custom-save').onclick=()=>{try{localStorage.setItem('pfc27-custom-player',JSON.stringify(look));document.querySelector('#custom-note').textContent='Внешность сохранена в этом браузере. Можно вернуться и продолжить редактирование.';}catch{document.querySelector('#custom-note').textContent='Браузер не разрешил сохранить настройки.';}};
 redraw();
}
function settings(){
 shell('НАСТРОЙКИ',`<div class="panel"><h3>ПРОМОКОД</h3><p class="note">Введи код, чтобы открыть секретный режим матча.</p><div class="form-grid"><label class="field">PROMO CODE<input id="promo-code" maxlength="20" autocomplete="off" placeholder="Введите код"></label></div><button class="action" id="redeem">АКТИВИРОВАТЬ</button><p class="note" id="promo-note">${state.fuzUnlocked?'FUZ активирован: режим непобедимой команды доступен.':'Секретные коды активируют дополнительные игровые режимы.'}</p></div>`);
 document.querySelector('#redeem').onclick=()=>{
  const code=document.querySelector('#promo-code').value.trim().toUpperCase();
  const note=document.querySelector('#promo-note');
  if(code==='FUZ'){state.fuzUnlocked=true;note.textContent='FUZ АКТИВИРОВАН. В следующем матче включатся элитный ИИ, усиленная защита, почти непробиваемый вратарь и помощь при пасах/ударах.';}
  else note.textContent='Код не найден.';
 };
}
function match(network=null){
root.classList.add('in-match');
const online=Boolean(network),localTeam=network?.role==='guest'?1:0;
const sim=new FootballMatch({duration:state.matchDuration, difficulty:state.difficulty, home:state.home, away:state.away, fuzMode:state.fuzUnlocked&&!online, multiplayer:online, formation:state.formation||'4-3-3'});
const rosterFor=(club)=>{const saved=state.lineups[state.season+'|'+club];const base=Array.isArray(saved)?saved:startingXIForClub(club);const valid=base.filter(p=>p&&p.name);return valid.length===11?valid:genericStartingXI(fullRosterForClub(club));};const homeXI=rosterFor(state.home);const awayXI=rosterFor(state.away);
sim.players.forEach((p,i)=>{const bio=i<11?homeXI[i]:awayXI[i-11];if(bio){p.bio=bio;p.name=bio.name;p.number=bio.number;}});
shell('MATCH DAY','<div class="panel game-panel"><div class="scorebar"><span>'+state.home+'</span><strong id="score">0 — 0</strong><span>'+state.away+'</span><b id="clock">00:00</b></div><div class="pitch" id="pitch"><div class="pitch-center"></div><div class="players" id="players"></div><div class="ball" id="ball"></div></div><div class="control-row"><button class="shoulder shoulder-left" data-act="tackle" aria-label="Отбор">L</button><div class="joystick" id="joystick" aria-label="Движение"><div class="joy-knob" id="joy-knob"></div></div><div class="match-actions"><button data-act="pass" aria-label="Пас">×</button><button data-act="through" aria-label="Пас вразрез">△</button><button data-act="shoot" aria-label="Удар">○</button><button data-act="cross" aria-label="Навес">□</button></div><button class="shoulder shoulder-right" data-act="sprint" aria-label="Рывок">R</button><button class="sub-button" id="sub-open">ЗАМЕНА</button></div><div class="sub-panel" id="sub-panel" hidden><div class="sub-panel-head"><b>ЗАМЕНА ИГРОКА</b><button id="sub-close">✕</button></div><label>Уходит<select id="sub-out"></select></label><label>Выходит<select id="sub-in"></select></label><button class="action" id="sub-confirm">ПОДТВЕРДИТЬ ЗАМЕНУ</button><small id="sub-status">Осталось 5 замен.</small></div><p class="note" id="match-note">Управляй джойстиком. WASD/стрелки тоже работают. Передачи и удары — кнопками.</p><button class="back" id="finish">ЗАВЕРШИТЬ МАТЧ</button></div>');
const field=document.querySelector('#players'),ball=document.querySelector('#ball'),note=document.querySelector('#match-note');
const usedSubs=[0,0];
const subsUsed=[new Set(),new Set()];
function fullRoster(club){return fullRosterForClub(club);}
function benchFor(team){
 const xi=team===0?homeXI:awayXI,club=team===0?state.home:state.away;
 const selected=new Set(xi.map(p=>p?.name));
 return fullRoster(club).filter(p=>!selected.has(p.name));
}
sim.players.forEach(p=>{const el=createFootballerSprite(p.team,p.index,{...(p.bio||{name:p.name,number:p.number}),season:state.season});el.style.setProperty('--shirt',p.team===0?(clubKits[state.home]||'#eee9d9'):(clubKits[state.away]||'#d84940'));el.dataset.artDirty='1';el.dataset.id=p.id;if(p.bio){if(Number.isInteger(p.bio.number))el.dataset.number=p.bio.number;el.title=(Number.isInteger(p.bio.number)?'#'+p.bio.number+' ':'')+p.bio.name;}field.appendChild(el);p.el=el;p._lastX=p.x;p._lastY=p.y;});
let active=localTeam*11+9,joy={x:0,y:0},sprint=false,sprintToggle=false,paused=false,last=performance.now(),frame=0,ended=false,lastInputSend=0,lastSnapshot=0,remoteActive=20;const pendingNetworkEvents=[];const sendNetwork=data=>{if(network?.connection?.open)network.connection.send(data);};
function say(t){note.textContent=t;}
function consumeMatchEvents(){
  const pendingEvents=sim.pendingEvents.splice(0);
  if(network?.role==='host')pendingNetworkEvents.push(...pendingEvents);
  for(const event of pendingEvents){
    if(event.type==='goal'){
      const scoringTeam=Number.isInteger(event.team)?event.team:(event.text.startsWith('ГОЛ')?0:1);
      const celebrating=sim.players.filter(p=>p.team===scoringTeam);
      celebrating.forEach((p,index)=>{setTimeout(()=>playGoalCelebration(p.el),index*55);});
    }else if(event.type==='save'){const keeper=sim.players[event.keeperId];if(keeper?.el)triggerFootballerAction(keeper.el,'dive');}else if(event.type==='header'){const player=sim.players[event.playerId];if(player?.el)triggerFootballerAction(player.el,'header');}else if(event.type==='opponent-feint'){const player=sim.players[event.playerId];if(player?.el)triggerFootballerAction(player.el,'feint');}else if(event.type==='opponent-pass'){
      const passer=sim.players.filter(p=>p.team===1).sort((a,b)=>Math.hypot(a.x-sim.ball.x,a.y-sim.ball.y)-Math.hypot(b.x-sim.ball.x,b.y-sim.ball.y))[0];
      if(passer?.el)triggerFootballerAction(passer.el,'pass');
    }else if(event.type==='substitution'){
      const p=sim.players[event.playerId];if(p){const previous=p.name;p.name=event.name;p.number=event.number;p.stamina=100;p.vx=0;p.vy=0;p.el.title=(event.number?'#'+event.number+' ':'')+event.name;p.el.dataset.number=event.number??'';applyFootballerAppearance(p.el,{name:event.name,number:event.number,season:state.season});if(network?.role==='guest'&&p.team===1){usedSubs[1]++;subsUsed[1].add(previous);subsUsed[1].add(event.name);refreshSubPanelIfOpen();}triggerFootballerAction(p.el,'jump');}
    }
  }
}
function render(dt=1/60){sim.players.forEach(p=>{const dx=p.x-p._lastX,dy=p.y-p._lastY;p.el.style.left=p.x+'%';p.el.style.top=p.y+'%';p.el.classList.toggle('active',p.id===active||(network?.role==='host'&&p.id===remoteActive));p.el.classList.toggle('has-ball',p.id===sim.ball.owner);updateFootballerAnimation(p.el,dx,dy,dt,sprint&&p.id===active,p.id===sim.ball.owner);p._lastX=p.x;p._lastY=p.y;});ball.style.left=sim.ball.x+'%';ball.style.top=sim.ball.y+'%';ball.style.setProperty('--ball-height',String(sim.ball.height||0));document.querySelector('#score').textContent=sim.score[0]+' — '+sim.score[1];const sec=Math.floor(sim.clock);document.querySelector('#clock').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');}
function nearestTeammate(){return sim.players.filter(p=>p.team===localTeam&&p.id!==active).sort((a,b)=>Math.hypot(a.x-sim.players[active].x,a.y-sim.players[active].y)-Math.hypot(b.x-sim.players[active].x,b.y-sim.players[active].y))[0];}
function act(type){
 const owner=sim.owner;
 if(type==='sprint'){sprintToggle=!sprintToggle;say(sprintToggle?'Рывок включён.':'Рывок выключен.');return;}
 if(type==='pause'){paused=!paused;say(paused?'ПАУЗА — нажми START для продолжения.':'Игра продолжается.');return;}
 if(type==='tackle'){triggerFootballerAction(sim.players[active].el,'tackle');if(network?.role==='guest')sendNetwork({type:'action',action:'tackle',playerId:active});else if(!sim.tackle(active))say('Подойди ближе к сопернику для отбора.');return;}
 if(!owner||owner.team!==localTeam){say('Нет владения. Подойди к мячу и верни его.');return;}
 if(type==='shoot'){triggerFootballerAction(sim.players[active].el,'kick');if(network?.role==='guest')sendNetwork({type:'action',action:'shoot',playerId:active});else sim.shoot(active);say('Удар по воротам!');}
 else{const target=nearestTeammate();if(target){triggerFootballerAction(sim.players[active].el,type==='cross'?'cross':'pass');if(network?.role==='guest')sendNetwork({type:'action',action:'pass',playerId:active,targetId:target.id,through:type==='through',lofted:type==='cross'});else sim.pass(active,target.id,type==='through',type==='cross');say(type==='through'?'Пас вразрез!':type==='cross'?'Навес в штрафную!':'Передача выполнена.');}}
}
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act));
const subPanel=document.querySelector('#sub-panel');
function refreshSubPanel(){
 const team=localTeam,teamPlayers=sim.players.filter(p=>p.team===team);
 const out=document.querySelector('#sub-out'),incoming=document.querySelector('#sub-in');
 out.innerHTML=teamPlayers.map(p=>'<option value="'+p.id+'">'+(p.number?'#'+p.number+' ':'')+(p.name||'Игрок '+(p.index+1))+'</option>').join('');
 const bench=benchFor(team).filter(p=>!subsUsed[team].has(p.name));
 incoming.innerHTML=bench.map(p=>'<option value="'+p.name.replace(/"/g,'&quot;')+'">'+(p.number?'#'+p.number+' ':'')+p.name+'</option>').join('');
 document.querySelector('#sub-status').textContent='Осталось замен: '+(5-usedSubs[team])+'.';
 document.querySelector('#sub-confirm').disabled=usedSubs[team]>=5||!bench.length;
}
function refreshSubPanelIfOpen(){if(!subPanel.hidden)refreshSubPanel();}
function applySubstitution(team,playerId,name,notify=true){
 if(usedSubs[team]>=5)return false;
 const out=sim.players[playerId],incoming=benchFor(team).find(p=>p.name===name);
 if(!out||out.team!==team||!incoming)return false;
 const previous=out.name;
 out.name=incoming.name;out.number=incoming.number;out.bio=incoming;out.stamina=100;out.actionCooldown=0;out.vx=0;out.vy=0;
 out.el.title=(incoming.number?'#'+incoming.number+' ':'')+incoming.name;
 out.el.dataset.number=incoming.number??'';
 applyFootballerAppearance(out.el,{name:incoming.name,number:incoming.number,season:state.season});
 out.el.style.setProperty('--shirt',team===0?(clubKits[state.home]||'#eee9d9'):(clubKits[state.away]||'#d84940'));out.el.dataset.artDirty='1';
 subsUsed[team].add(incoming.name);subsUsed[team].add(previous);usedSubs[team]++;
 if(online&&network.role==='host')pendingNetworkEvents.push({type:'substitution',playerId:out.id,name:incoming.name,number:incoming.number});
 triggerFootballerAction(out.el,'jump');
 if(notify)say(incoming.name+' выходит вместо '+previous+'.');
 if(usedSubs[team]>=5&&team===localTeam)document.querySelector('#sub-open').disabled=true;
 return true;
}
document.querySelector('#sub-open').onclick=()=>{refreshSubPanel();subPanel.hidden=false;};
document.querySelector('#sub-close').onclick=()=>subPanel.hidden=true;
document.querySelector('#sub-confirm').onclick=()=>{
 const team=localTeam,playerId=Number(document.querySelector('#sub-out').value),name=document.querySelector('#sub-in').value;
 if(online&&network.role==='guest'){
  if(usedSubs[team]>=5){say('Лимит замен исчерпан.');return;}
  sendNetwork({type:'substitution-request',playerId,name});
  subPanel.hidden=true;say('Запрос на замену отправлен хозяину матча.');return;
 }
 if(!applySubstitution(team,playerId,name)){say('Замена недоступна: проверь игрока и лимит.');return;}
 refreshSubPanel();
};

const pad=document.querySelector('#joystick'),knob=document.querySelector('#joy-knob');if(pad){let down=false;const update=e=>{const r=pad.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),m=r.width*.32,l=Math.hypot(dx,dy)||1,k=Math.min(1,m/l);joy={x:dx*k/m,y:dy*k/m};knob.style.transform='translate('+joy.x*m+'px,'+joy.y*m+'px)';};pad.onpointerdown=e=>{down=true;pad.setPointerCapture(e.pointerId);update(e);};pad.onpointermove=e=>{if(down)update(e);};const reset=()=>{down=false;joy={x:0,y:0};knob.style.transform='translate(0,0)';};pad.onpointerup=reset;pad.onpointercancel=reset;}
const keys={};
window.onkeydown=e=>{keys[e.key.toLowerCase()]=true;};window.onkeyup=e=>{keys[e.key.toLowerCase()]=false;};
function tick(now){if(ended)return;const dt=Math.min((now-last)/1000,.05);last=now;const dx=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=joy.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);sprint=sprintToggle||Math.hypot(dx,dy)>.88;if(paused){render(dt);frame=requestAnimationFrame(tick);return;}if(Math.hypot(dx,dy)>.05){if(network?.role==='guest'){if(now-lastInputSend>45){sendNetwork({type:'move',playerId:active,dx,dy,sprint,dt});lastInputSend=now;}}else sim.movePlayer(active,dx,dy,sprint,dt);}if(network?.role!=='guest')sim.step(dt);consumeMatchEvents();const controlled=sim.owner&&sim.owner.team===localTeam?sim.owner:sim.players.filter(p=>p.team===localTeam).sort((a,b)=>Math.hypot(a.x-sim.ball.x,a.y-sim.ball.y)-Math.hypot(b.x-sim.ball.x,b.y-sim.ball.y))[0];if(controlled)active=controlled.id;if(network?.role==='host'&&(now-lastSnapshot>90||sim.phase==='finished')){sendNetwork({type:'state',players:sim.players.map(p=>({x:p.x,y:p.y,stamina:p.stamina})),ball:{...sim.ball},score:[...sim.score],clock:sim.clock,phase:sim.phase,events:pendingNetworkEvents.splice(0),remoteActive});lastSnapshot=now;}render(dt);if(sim.phase==='finished'){ended=true;say('Финальный свисток. Итоговый счёт: '+sim.score[0]+' — '+sim.score[1]);document.querySelector('#finish').textContent='В МЕНЮ';}else frame=requestAnimationFrame(tick);}
if(network){if(network.role==='host'){network.connection.on('data',msg=>{if(msg.type==='move'){remoteActive=msg.playerId;sim.movePlayerForTeam(msg.playerId,msg.dx,msg.dy,msg.sprint,msg.dt,1);}else if(msg.type==='active')remoteActive=msg.playerId;else if(msg.type==='action'){remoteActive=msg.playerId;if(msg.action==='shoot')sim.shoot(msg.playerId);else if(msg.action==='pass')sim.pass(msg.playerId,msg.targetId,msg.through,msg.lofted);else if(msg.action==='tackle')sim.tackle(msg.playerId);}else if(msg.type==='substitution-request'){if(Number.isInteger(msg.playerId)&&msg.playerId>=11&&msg.playerId<22&&typeof msg.name==='string')applySubstitution(1,msg.playerId,msg.name);}});}else{network.connection.on('data',msg=>{if(msg.type==='state'){msg.players.forEach((p,i)=>{sim.players[i].x=p.x;sim.players[i].y=p.y;sim.players[i].stamina=p.stamina;});Object.assign(sim.ball,msg.ball);sim.score=msg.score;sim.clock=msg.clock;sim.phase=msg.phase;remoteActive=msg.remoteActive;sim.pendingEvents.push(...(msg.events||[]));}});}network.connection.on('close',()=>say('Соединение с другом потеряно.'));network.connection.on('error',()=>say('Ошибка онлайн-соединения.'));}
document.querySelector('#finish').onclick=()=>{ended=true;cancelAnimationFrame(frame);if(network?.peer)network.peer.destroy();state.onlinePeer=null;home();};
render();frame=requestAnimationFrame(tick);
}
home();
