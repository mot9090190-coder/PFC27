import { createFootballerSprite } from './animation.js';

const SHAPES={
 '4-3-3':[[9,50],[25,16],[25,39],[25,61],[25,84],[47,28],[47,50],[47,72],[70,16],[70,50],[70,84]],
 '4-4-2':[[9,50],[25,14],[25,38],[25,62],[25,86],[49,14],[49,38],[49,62],[49,86],[73,36],[73,64]],
 '3-5-2':[[9,50],[25,20],[25,50],[25,80],[48,10],[48,30],[48,50],[48,70],[48,90],[73,38],[73,62]],
 '4-2-3-1':[[9,50],[25,14],[25,38],[25,62],[25,86],[43,36],[43,64],[62,18],[64,50],[62,82],[80,50]]
};
const ROLES=[['captain','Капитан'],['penalty','Пенальти'],['freeKick','Штрафные'],['leftCorner','Угловой слева'],['rightCorner','Угловой справа']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderTactics({state,players,onStart,onBack}){
 const root=document.querySelector('#screen');
 const key=state.season+'|'+state.home;
 let lineup=(state.lineups[key]||players||[]).slice(0,11);
 while(lineup.length<11)lineup.push({name:'Игрок '+(lineup.length+1),number:lineup.length+1,position:'CM'});
 state.formation=state.formation||'4-3-3';
 state.assignments=state.assignments||{};
 const assigned=state.assignments[key]||{};
 let selected=-1;
 root.classList.remove('in-match');
 root.innerHTML=`<section class="tactics-screen">
 <header class="tactics-head"><button class="tactics-back" id="tactics-back">← КОМАНДЫ</button><div><small>PFC27 / TEAM MANAGEMENT</small><h2>ТАКТИКА И СОСТАВ</h2></div><button class="tactics-start" id="tactics-start">НАЧАТЬ МАТЧ →</button></header>
 <div class="tactics-main"><section class="tactics-board-wrap"><div class="tactics-toolbar"><label>СХЕМА <select id="tactic-formation">${Object.keys(SHAPES).map(f=>`<option value="${f}" ${state.formation===f?'selected':''}>${f}</option>`).join('')}</select></label><span id="swap-hint">Нажми на игрока, затем на другого — позиции поменяются. Можно перетаскивать.</span></div><div class="tactics-pitch" id="tactics-pitch"><i class="tactic-half"></i><i class="tactic-circle"></i><i class="tactic-box left"></i><i class="tactic-box right"></i><div id="tactic-slots"></div></div>
 <div class="tactics-bench"><b>СТАРТОВЫЙ СОСТАВ · 11</b><span>Выбери футболиста на поле, чтобы поменять его позицию.</span></div></section>
 <aside class="tactics-roles"><h3>НАЗНАЧЕНИЯ</h3><p>Назначь капитана и исполнителей стандартов. Один игрок может выполнять несколько ролей.</p><div id="role-list">${ROLES.map(([id,label])=>`<label class="role-row"><span>${label}</span><select data-role="${id}"></select></label>`).join('')}</div><div class="tactic-player-info" id="tactic-player-info">Выбери игрока на поле.</div></aside></div>
 </section>`;
 const slots=root.querySelector('#tactic-slots');
 function render(){
  const coords=SHAPES[state.formation]||SHAPES['4-3-3'];
  slots.innerHTML=lineup.map((p,i)=>`<button class="tactic-player ${selected===i?'is-selected':''}" data-index="${i}" draggable="true" style="left:${coords[i][0]}%;top:${coords[i][1]}%"><span class="tactic-face" data-face="${i}"></span><b>${esc(p.name)}</b><small>${esc(p.position||p.group||'')}</small><em>${p.number??i+1}</em></button>`).join('');
  lineup.forEach((p,i)=>{const face=slots.querySelector('[data-face="'+i+'"]');const sprite=createFootballerSprite(0,i,{...p,season:state.season});sprite.classList.add('tactic-portrait');face.append(sprite);});
  slots.querySelectorAll('.tactic-player').forEach(card=>{
   const i=Number(card.dataset.index);
   card.onclick=()=>{if(selected<0){selected=i;root.querySelector('#tactic-player-info').textContent=lineup[i].name+' · '+(lineup[i].position||lineup[i].group||'Игрок');render();return;}if(selected===i){selected=-1;render();return;}[lineup[selected],lineup[i]]=[lineup[i],lineup[selected]];selected=-1;render();};
   card.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move';};
   card.ondragover=e=>{e.preventDefault();};
   card.ondrop=e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(from)&&from!==i){[lineup[from],lineup[i]]=[lineup[i],lineup[from]];selected=-1;render();}};
  });
  root.querySelectorAll('[data-role]').forEach(select=>{
   const value=assigned[select.dataset.role]||lineup[0]?.name;
   select.innerHTML=lineup.map(p=>`<option value="${esc(p.name)}" ${p.name===value?'selected':''}>${esc(p.name)}</option>`).join('');
   select.onchange=()=>{assigned[select.dataset.role]=select.value;state.assignments[key]={...assigned};};
  });
 }
 root.querySelector('#tactic-formation').onchange=e=>{state.formation=e.target.value;render();};
 root.querySelector('#tactics-back').onclick=onBack;
 root.querySelector('#tactics-start').onclick=()=>{state.lineups[key]=lineup.slice();state.assignments[key]={...assigned};onStart();};
 render();
}
