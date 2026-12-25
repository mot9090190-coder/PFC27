import { createFootballerSprite } from './animation.js';

const SHAPES={
 '4-3-3':[[9,50],[25,16],[25,39],[25,61],[25,84],[47,28],[47,50],[47,72],[70,16],[70,50],[70,84]],
 '4-4-2':[[9,50],[25,14],[25,38],[25,62],[25,86],[49,14],[49,38],[49,62],[49,86],[73,36],[73,64]],
 '3-5-2':[[9,50],[25,20],[25,50],[25,80],[48,10],[48,30],[48,50],[48,70],[48,90],[73,38],[73,62]],
 '4-2-3-1':[[9,50],[25,14],[25,38],[25,62],[25,86],[43,36],[43,64],[62,18],[64,50],[62,82],[80,50]],
 '4-1-2-1-2':[[9,50],[25,14],[25,38],[25,62],[25,86],[42,50],[57,30],[57,70],[72,50],[84,37],[84,63]],
 '5-3-2':[[9,50],[23,10],[23,30],[23,50],[23,70],[23,90],[49,28],[49,50],[49,72],[75,38],[75,62]]
};
const ASSIGNMENTS=[['captain','Капитан'],['penalty','Пенальти'],['freeKick','Штрафные'],['longFreeKick','Дальний штрафной'],['leftCorner','Угловой слева'],['rightCorner','Угловой справа']];
const ROLE_OPTIONS={
 GK:['Вратарь','Вратарь-либеро'],
 CB:['Центральный защитник','Стоппер','Защитник с пасом'],
 LB:['Крайний защитник','Фулбек','Вингбек'],RB:['Крайний защитник','Фулбек','Вингбек'],
 CDM:['Опорник','Разрушитель','Глубинный плеймейкер'],CM:['Центральный полузащитник','Бокс-ту-бокс','Плеймейкер'],
 CAM:['Атакующий полузащитник','Свободная роль','Второй нападающий'],
 LM:['Широкий полузащитник','Вингер'],RM:['Широкий полузащитник','Вингер'],
 LW:['Инсайд-форвард','Вингер','Созидатель'],RW:['Инсайд-форвард','Вингер','Созидатель'],
 ST:['Центрфорвард','Ложная девятка','Таранный форвард']
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rating=p=>Math.max(50,Math.min(99,Number(p.rating||p.overall||p.ovr||p.attributes?.overall)||Math.round((Number(p.pace||70)+Number(p.shooting||70)+Number(p.passing||70)+Number(p.dribbling||70)+Number(p.defending||60)+Number(p.physical||70))/6)));
function positionOf(p){
 const raw=String(p?.position||p?.pos||p?.role||p?.group||'').trim().toUpperCase().replace(/[ _]/g,'-');
 if(['GK','G','GOALKEEPER','KEEPER'].includes(raw)||raw.includes('GOALKEEPER'))return'GK';
 if(raw.includes('LEFT')&&/BACK|WINGBACK/.test(raw))return'LB';if(raw.includes('RIGHT')&&/BACK|WINGBACK/.test(raw))return'RB';
 if(raw.includes('LEFT')&&raw.includes('WING'))return'LW';if(raw.includes('RIGHT')&&raw.includes('WING'))return'RW';
 if(/DEFENSIVE.*MIDFIELD/.test(raw))return'CDM';if(/ATTACKING.*MIDFIELD/.test(raw))return'CAM';if(/CENTRAL.*MIDFIELD/.test(raw))return'CM';if(/LEFT.*MIDFIELD/.test(raw))return'LM';if(/RIGHT.*MIDFIELD/.test(raw))return'RM';
 if(['LB','LWB','CB','RCB','LCB','RB','RWB','SW','DEF','DF'].includes(raw)||/DEFENDER|BACK|STOPPER/.test(raw))return raw==='LB'||raw==='LWB'||raw==='RB'||raw==='RWB'?raw:'CB';
 if(['CDM','DM','CM','CAM','AM','LM','RM','MF','MID'].includes(raw)||/MIDFIELD|PLAYMAKER/.test(raw))return raw==='DM'?'CDM':raw==='AM'?'CAM':raw==='MF'||raw==='MID'?'CM':raw;
 if(['ST','CF','LW','RW','SS','FW','FWD'].includes(raw)||/FORWARD|STRIKER|WINGER/.test(raw))return raw==='CF'||raw==='FW'||raw==='FWD'||/FORWARD|STRIKER/.test(raw)?'ST':raw;
 return 'CM';
}
function groupOf(p){
 const raw=String(p?.group||'').toUpperCase();
 if(['GK','G','GOALKEEPER'].includes(raw))return'GK';
 const pos=positionOf(p);
 if(pos==='GK')return'GK';
 if(['LB','LWB','CB','RB','RWB','SW'].includes(pos)||['DEF','D'].includes(raw))return'DEF';
 if(['ST','CF','LW','RW','SS'].includes(pos)||['FWD','F'].includes(raw))return'FWD';
 return'MID';
}
export function chooseStartingXI(players){
 const pool=(Array.isArray(players)?players:[]).filter(p=>p&&p.name);
 const used=new Set(),xi=[];
 const take=group=>{const p=pool.filter(x=>!used.has(x)&&groupOf(x)===group).sort((a,b)=>rating(b)-rating(a))[0];if(p){used.add(p);xi.push({...p,position:positionOf(p)});}};
 for(const group of ['GK','DEF','DEF','DEF','DEF','MID','MID','MID','FWD','FWD','FWD'])take(group);
 for(const p of pool.slice().sort((a,b)=>rating(b)-rating(a))){if(xi.length>=11)break;if(!used.has(p)){used.add(p);xi.push({...p,position:positionOf(p)});}}
 return xi.slice(0,11);
}
export function renderTactics({state,players,onStart,onBack}){
 const root=document.querySelector('#screen'),key=state.season+'|'+state.home;
 const savedLineup=state.lineups[key];
 let lineup=(savedLineup?.length?savedLineup.slice(0,11).map(p=>({...p,position:positionOf(p)})):chooseStartingXI(players));
 while(lineup.length<11)lineup.push({name:'Игрок '+(lineup.length+1),number:lineup.length+1,position:'CM',group:'MID'});
 state.formation=state.formation||'4-3-3';
 state.assignments=state.assignments||{};
 state.playerRoles=state.playerRoles||{};
 const assigned=state.assignments[key]||{},roles=state.playerRoles[key]||{};
 let selected=-1,swapMode=false;
 const roleFor=p=>roles[p.name]||{role:(ROLE_OPTIONS[positionOf(p)]||['Универсал'])[0],focus:'Сбалансированно'};
 root.classList.remove('in-match');
 root.innerHTML=`<section class="tactics-screen">
 <header class="tactics-head"><button type="button" class="tactics-back" id="tactics-back">← КОМАНДЫ</button><div><small>PFC27 / TEAM MANAGEMENT</small><h2>СОСТАВ И ТАКТИКА</h2></div><button type="button" class="tactics-start" id="tactics-start">СОХРАНИТЬ И ИГРАТЬ →</button></header>
 <div class="tactics-main"><section class="tactics-board-wrap">
 <div class="tactics-toolbar"><label>СХЕМА <select id="tactic-formation">${Object.keys(SHAPES).map(f=>`<option value="${f}" ${state.formation===f?'selected':''}>${f}</option>`).join('')}</select></label><span id="swap-hint">Выбери карточку, затем вторую — игроки поменяются местами.</span></div>
 <div class="tactics-pitch" id="tactics-pitch"><i class="tactic-half"></i><i class="tactic-circle"></i><i class="tactic-box left"></i><i class="tactic-box right"></i><div id="tactic-slots"></div></div>
 <div class="tactics-bench"><b>СТАРТОВЫЙ СОСТАВ · 11</b><span>Нажми карточку игрока для настройки роли или перестановки.</span></div>
 <div class="tactics-team-settings"><label>РОЗЫГРЫШ МЯЧА<select id="build-style"><option>Сбалансированный</option><option>Короткий пас</option><option>Быстрые атаки</option></select></label><label>ОБОРОНА<select id="defence-style"><option>Сбалансированная</option><option>Высокий прессинг</option><option>Низкий блок</option><option>Контрпрессинг</option></select></label><label>ЛИНИЯ ОБОРОНЫ <b id="line-value">55</b><input id="line-height" type="range" min="1" max="100" value="55"></label></div>
 </section><aside class="tactics-roles"><h3>НАЗНАЧЕНИЯ</h3><p>Капитан и исполнители стандартов. Одному игроку можно назначить несколько обязанностей.</p><div id="role-list">${ASSIGNMENTS.map(([id,label])=>`<label class="role-row"><span>${label}</span><select data-role="${id}"></select></label>`).join('')}</div><div class="tactic-player-info" id="tactic-player-info">Выбери карточку игрока на поле.</div><div class="tactic-role-editor" id="tactic-role-editor" hidden><b id="role-player-name">РОЛЬ ИГРОКА</b><label>РОЛЬ<select id="player-role"></select></label><label>ФОКУС<select id="player-focus"><option>Сбалансированно</option><option>Атака</option><option>Оборона</option><option>Свобода действий</option></select></label></div></aside></div></section>`;
 const slots=root.querySelector('#tactic-slots');
 const build=root.querySelector('#build-style'),defence=root.querySelector('#defence-style'),line=root.querySelector('#line-height');
 build.value=state.buildStyle||'Сбалансированный';defence.value=state.defenceStyle||'Сбалансированная';line.value=state.lineHeight??55;
 root.querySelector('#line-value').textContent=line.value;
 line.oninput=()=>root.querySelector('#line-value').textContent=line.value;
 build.onchange=()=>state.buildStyle=build.value;defence.onchange=()=>state.defenceStyle=defence.value;line.onchange=()=>state.lineHeight=Number(line.value);
 function fillAssignments(){
  root.querySelectorAll('[data-role]').forEach(select=>{
   const role=select.dataset.role;
   const preferred=role==='penalty'?['ST','LW','RW','CAM']:role==='freeKick'?['CAM','CM','LM','RM','ST']:role==='longFreeKick'?['CM','CDM','CB','ST']:role==='leftCorner'?['LW','LM','LB']:role==='rightCorner'?['RW','RM','RB']:['CM','CB','ST','CAM','CDM'];
   const candidates=lineup.filter(p=>positionOf(p)!=='GK'&&preferred.includes(positionOf(p)));
   const fallback=lineup.filter(p=>positionOf(p)!=='GK');
   const defaultPlayer=(candidates.length?candidates:fallback).slice().sort((a,b)=>rating(b)-rating(a))[0]||lineup[0];
   const value=assigned[role]||(defaultPlayer?.name);
   if(!assigned[role]&&value)assigned[role]=value;
   select.innerHTML=lineup.map(p=>`<option value="${esc(p.name)}" ${p.name===value?'selected':''}>${esc(p.name)}</option>`).join('');
   select.onchange=()=>{assigned[role]=select.value;state.assignments[key]={...assigned};};
  });
 }
 function showPlayerEditor(i){
  selected=i;const p=lineup[i],data=roleFor(p),editor=root.querySelector('#tactic-role-editor');
  root.querySelector('#tactic-player-info').textContent=`#${p.number??i+1} · ${p.name} · ${p.position||p.group||'Игрок'} · ${rating(p)} OVR`;
  editor.hidden=false;root.querySelector('#role-player-name').textContent=p.name;
  const options=ROLE_OPTIONS[positionOf(p)]||['Универсал','Свободная роль'];
  root.querySelector('#player-role').innerHTML=options.map(x=>`<option ${x===data.role?'selected':''}>${esc(x)}</option>`).join('');
  root.querySelector('#player-focus').value=data.focus||'Сбалансированно';
  root.querySelector('#player-role').onchange=e=>{roles[p.name]={...roleFor(p),role:e.target.value};state.playerRoles[key]={...roles};render();showPlayerEditor(i);};
  root.querySelector('#player-focus').onchange=e=>{roles[p.name]={...roleFor(p),focus:e.target.value};state.playerRoles[key]={...roles};};
 }
 function swap(i){
  if(selected<0){showPlayerEditor(i);root.querySelector('#swap-hint').textContent='Теперь выбери второго игрока для перестановки.';return;}
  if(selected===i){selected=-1;render();return;}
  [lineup[selected],lineup[i]]=[lineup[i],lineup[selected]];
  selected=-1;root.querySelector('#tactic-role-editor').hidden=true;root.querySelector('#swap-hint').textContent='Игроки поменялись местами.';render();
 }
 function render(){
  const coords=SHAPES[state.formation]||SHAPES['4-3-3'];
  slots.innerHTML=lineup.map((p,i)=>{const role=roleFor(p);return `<button type="button" class="tactic-player-card ${selected===i?'is-selected':''}" data-index="${i}" draggable="false" style="left:${coords[i][0]}%;top:${coords[i][1]}%">
   <span class="tactic-card-rating">${rating(p)}</span><span class="tactic-card-portrait" data-face="${i}"></span><span class="tactic-card-number">#${p.number??i+1}</span><b>${esc(p.name)}</b><small>${esc(p.position||p.group||'CM')}</small><em>${esc(role.role)}</em></button>`;}).join('');
  lineup.forEach((p,i)=>{const face=slots.querySelector('[data-face="'+i+'"]');const sprite=createFootballerSprite(0,i,{...p,season:state.season});sprite.classList.add('tactic-portrait');face.append(sprite);});
  slots.querySelectorAll('[data-index]').forEach(card=>{
   const i=Number(card.dataset.index);
   card.onclick=()=>swap(i);
   card.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',String(i));});
   card.addEventListener('dragover',e=>e.preventDefault());
   card.addEventListener('drop',e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(from)&&from!==i){[lineup[from],lineup[i]]=[lineup[i],lineup[from]];selected=-1;render();}});
  });
  fillAssignments();
 }
 root.querySelector('#tactic-formation').onchange=e=>{state.formation=e.target.value;render();};
 root.querySelector('#tactics-back').onclick=onBack;
 root.querySelector('#tactics-start').onclick=()=>{state.lineups[key]=lineup.slice();state.assignments[key]={...assigned};state.playerRoles[key]={...roles};state.buildStyle=build.value;state.defenceStyle=defence.value;state.lineHeight=Number(line.value);onStart();};
 render();
}