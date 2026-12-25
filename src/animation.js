// PFC27 animation state controller. Procedural pixel-art body parts are animated in CSS.
const spriteMarkup = '<canvas class="sprite-art" width="64" height="96" aria-hidden="true"></canvas>';
const ACTIONS = new Set(['kick', 'tackle', 'jump', 'pass', 'cross', 'dive', 'header', 'feint', 'fall']);
const ACTIVE_ACTIONS = [...ACTIONS].map(name => 'action-' + name);
const ACTION_CLIP_MAP = { kick:'shoot', tackle:'tackle', jump:'jump', pass:'pass', cross:'cross', dive:'keeper-dive', header:'header', fall:'land' };
const actionSequences = Object.create(null);
/*
 * PFC27 clip library: 120 match actions, 80 skill-move variants and
 * 100 celebrations. Clips are deterministic procedural variants built from
 * the same articulated pixel rig; each has its own timing, direction and
 * intensity metadata and can be addressed by stable ID.
 */
const ACTION_BASES = ['run','sprint','jog','stop','turn','receive','trap','pass','through-pass','long-pass','cross','low-cross','shoot','volley','chip','header','jump','land','tackle','slide-tackle','block','intercept','clearance','shield','dribble','touch','weak-foot','keeper-set','keeper-dive','keeper-catch'];
const FEINT_BASES = ['stepover','double-stepover','body-feint','shoulder-drop','scissors','reverse-scissors','roulette','drag-back','inside-cut','outside-cut','cruyff-turn','heel-to-heel','elastico','reverse-elastico','la-croqueta','rainbow','sombrero','nutmeg','fake-shot','fake-pass'];
const CELEBRATION_BASES = ['arms-wide','knee-slide','fist-pump','point-to-sky','arms-crossed','corner-flag','team-huddle','jump-turn','calm-down','heart-hands','salute','run-to-crowd','backflip-pose','chest-tap','one-knee','both-knees','finger-to-lips','wrist-tap','muscle-flex','group-point'];
const makeClip = (id, category, base, variant) => ({
  id, category, base, variant,
  duration: category === 'celebration' ? 850 + (variant % 5) * 110 : category === 'feint' ? 340 + (variant % 4) * 55 : 260 + (variant % 6) * 35,
  direction: ['left','right','forward','back'][variant % 4],
  intensity: 0.72 + (variant % 7) * 0.08,
  phase: variant % 5
});
export const ANIMATION_LIBRARY = Object.freeze([
  ...ACTION_BASES.flatMap((base, index) => Array.from({length:4}, (_,v) => makeClip('act-'+base+'-'+String(v+1).padStart(2,'0'),'action',base,index*4+v))),
  ...FEINT_BASES.flatMap((base,index) => Array.from({length:4}, (_,v) => makeClip('skill-'+base+'-'+String(v+1).padStart(2,'0'),'feint',base,index*4+v))),
  ...CELEBRATION_BASES.flatMap((base,index) => Array.from({length:5}, (_,v) => makeClip('celebrate-'+base+'-'+String(v+1).padStart(2,'0'),'celebration',base,index*5+v)))
]);
export const FEINT_CLIPS = Object.freeze(ANIMATION_LIBRARY.filter(clip => clip.category === 'feint'));
export const CELEBRATION_CLIPS = Object.freeze(ANIMATION_LIBRARY.filter(clip => clip.category === 'celebration'));
export const MATCH_ACTION_CLIPS = Object.freeze(ANIMATION_LIBRARY.filter(clip => clip.category === 'action'));
export function getAnimationClip(id) { return ANIMATION_LIBRARY.find(clip => clip.id === id) || null; }

let celebrationSequence = 0;
export function playGoalCelebration(el) {
  if (!el) return null;
  const clip = CELEBRATION_CLIPS[celebrationSequence++ % CELEBRATION_CLIPS.length];
  playAnimationClip(el, clip.id);
  return clip;
}
export const ANIMATION_COUNTS = Object.freeze({
  total: ANIMATION_LIBRARY.length,
  actions: MATCH_ACTION_CLIPS.length,
  feints: FEINT_CLIPS.length,
  celebrations: CELEBRATION_CLIPS.length
});

export function playAnimationClip(el, id) {
  const clip = getAnimationClip(id);
  if (!el || !clip) return false;
  el.classList.remove('is-running','is-sprinting','is-dribbling');
  el.style.setProperty('--clip-duration', clip.duration + 'ms');
  el.style.setProperty('--clip-intensity', String(clip.intensity));
  el.style.setProperty('--clip-phase', String(clip.phase));
  el.dataset.clip = clip.id;
  el.dataset.clipBase = clip.base;
  el.dataset.clipDirection = clip.direction;
  el.classList.remove('clip-playing');
  void el.offsetWidth;
  el.classList.add('clip-playing','clip-'+clip.category);
  clearTimeout(el._pfcClipTimer);
  el._pfcClipTimer = setTimeout(() => {
    el.classList.remove('clip-playing','clip-'+clip.category);
    delete el.dataset.clip;
    delete el.dataset.clipBase;
  }, clip.duration);
  return true;
}


const APPEARANCE_SEASONS = ['2007/08','2016/17','2026/27'];
const appearanceDatabase = Object.create(null);
const SKIN_TONES=['#efc49b','#c98f6b','#a96f50','#e0ad82','#8f5d43','#d69b76'];
const HAIR_TONES=['#201a18','#35251e','#6b482c','#17191d','#a47b45','#4a3025','#d0b16c','#211b19'];
const NAMED_SEASON_LOOKS = {
 '2007/08': {
  messi:{hair:2,beard:0,skin:1,build:0,style:1}, ronaldo:{hair:4,beard:0,skin:0,build:1,style:2},
  neymar:{hair:2,beard:0,skin:1,build:0,style:3}
 },
 '2016/17': {
  messi:{hair:2,beard:2,skin:1,build:0,style:1}, ronaldo:{hair:1,beard:0,skin:0,build:1,style:0},
  neymar:{hair:6,beard:1,skin:1,build:0,style:4}
 },
 '2026/27': {
  messi:{hair:1,beard:2,skin:1,build:0,style:0}, ronaldo:{hair:1,beard:0,skin:0,build:1,style:0},
  neymar:{hair:6,beard:1,skin:1,build:0,style:4}
 }
};

const STAR_APPEARANCES = {
 messi:{hair:1,hairTone:0,beard:2,skin:1,build:0,face:1,style:1},
 ronaldo:{hair:3,hairTone:0,beard:0,skin:0,build:1,face:0,style:0},
 neymar:{hair:5,hairTone:4,beard:1,skin:1,build:0,face:2,style:4},
 mbappe:{hair:2,hairTone:0,beard:0,skin:2,build:1,face:1,style:2},
 haaland:{hair:4,hairTone:5,beard:1,skin:0,build:2,face:3,style:0},
 salah:{hair:6,hairTone:0,beard:2,skin:2,build:1,face:2,style:1},
 vinicius:{hair:7,hairTone:0,beard:0,skin:2,build:0,face:1,style:3},
 bellingham:{hair:2,hairTone:0,beard:0,skin:2,build:1,face:0,style:2},
 debruyne:{hair:4,hairTone:5,beard:1,skin:0,build:1,face:2,style:0},
 lewandowski:{hair:3,hairTone:1,beard:0,skin:0,build:1,face:0,style:1},
 modric:{hair:4,hairTone:5,beard:0,skin:0,build:0,face:3,style:0},
 griezmann:{hair:5,hairTone:5,beard:1,skin:0,build:0,face:1,style:4},
 kane:{hair:3,hairTone:5,beard:1,skin:0,build:2,face:2,style:0},
 'van dijk':{hair:7,hairTone:0,beard:2,skin:2,build:2,face:3,style:0}
};
function paintPixelFootballer(el){
 const canvas=el?.querySelector('.sprite-art'); if(!canvas)return;
 if(el.dataset.artSignature && el.dataset.artDirty!=='1')return;
 const c=canvas.getContext('2d'); if(!c)return;
 c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,64,96); c.imageSmoothingEnabled=false; c.scale(2,2);
 const direction=el.dataset.direction||'north';
 if(direction==='east'){c.translate(5,0);c.scale(.72,1);} else if(direction==='west'){c.translate(27,0);c.scale(-.72,1);}
 const d=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const skin=el.style.getPropertyValue('--skin')||'#c68c68';
 const hair=el.style.getPropertyValue('--hair')||'#28221f';
 const shirt=getComputedStyle(el).getPropertyValue('--shirt').trim()||'#eee9d9';
 const away=el.classList.contains('team-away');
 const shorts=away?'#eee9d9':'#27334a';
 const signature=[shirt,skin,hair,shorts,el.dataset.number,el.dataset.hair,el.dataset.beard,el.dataset.build,el.dataset.face,el.dataset.kitDetail,direction].join('|');
 if(el.dataset.artSignature===signature)return;
 const boot='#17191d',sock=away?'#d7d6ce':'#f0eee4';
 const hairStyle=Number(el.dataset.hair)||0, beard=Number(el.dataset.beard)||0;
 const build=Number(el.dataset.build)||0,face=Number(el.dataset.face)||0,kit=el.dataset.kitDetail||'plain';
 // Ground shadow and boots.
 d(7,44,18,2,'#07100b66'); d(7,43,7,3,boot); d(19,43,7,3,boot);
 d(9,37,5,7,sock); d(19,37,5,7,sock);
 d(9,31,5,7,skin); d(19,31,5,7,skin);
 // Shorts and waist.
 d(8,26,16,7,shorts); d(8,26,16,2,'#111923');
 if(build===2){d(7,27,18,6,shorts);}
 // Arms behind torso.
 d(5,16,4,11,skin); d(23,16,4,11,skin);
 d(4,24,5,4,skin); d(23,24,5,4,skin);
 // Jersey silhouette, shoulders and waist.
 const torsoW=build===2?18:16, torsoX=(32-torsoW)/2;
 d(torsoX,13,torsoW,14,shirt); d(torsoX-1,15,2,7,shirt); d(torsoX+torsoW-1,15,2,7,shirt);
 d(torsoX,25,torsoW,2,'#00000024');
 // Collar, seams, sleeve cuffs and kit design.
 d(13,12,6,2,'#e8e5d9'); d(14,13,4,2,shirt);
 if(kit==='stripe'){d(15,15,2,11,'#f1e9d5');}
 if(kit==='center'){d(14,15,4,11,'#f2e8d4');}
 if(kit==='hoops'){d(torsoX,18,torsoW,2,'#f2e8d4');d(torsoX,22,torsoW,2,'#f2e8d4');}
 if(kit==='sash'){d(11,15,3,2,'#f2e8d4');d(13,17,3,2,'#f2e8d4');d(15,19,3,2,'#f2e8d4');d(17,21,3,2,'#f2e8d4');}
 d(6,20,2,3,'#e9e4d8');d(24,20,2,3,'#e9e4d8');
 // Neck, ears and shaped head.
 d(14,10,4,5,skin); d(10,4,12,10,skin); d(9,7,2,4,skin); d(21,7,2,4,skin);
 // Face details are visible only from the front and profile angles.
 if(direction!=='south'){
  d(12,8,2,1,'#332720'); d(18,8,2,1,'#332720');
  d(13,9,1,1,'#171717'); d(18,9,1,1,'#171717');
  d(15,10,2,2,'#9d674d'); d(13,12,6,1,'#754638');
  if(face===1){d(11,6,2,2,'#d99e7b');}
  if(face===2){d(10,9,2,2,'#87583f');d(20,9,2,2,'#87583f');}
  if(beard>0){d(11,11,10,3,hair);d(12,13,8,1,hair);if(beard===2)d(13,14,6,2,hair);}
 }
 // Individual hairstyles.
 if(hairStyle===0){d(10,3,12,3,hair);d(9,5,3,3,hair);d(20,5,3,2,hair);}
 else if(hairStyle===1){d(10,2,12,4,hair);d(9,4,3,5,hair);d(20,4,3,4,hair);d(12,1,8,2,hair);}
 else if(hairStyle===2){d(10,3,12,3,hair);d(9,5,3,2,hair);d(20,5,3,2,hair);d(12,1,8,2,hair);}
 else if(hairStyle===3){d(10,3,12,3,hair);d(9,4,3,4,hair);d(20,4,3,4,hair);d(12,2,8,2,hair);}
 else if(hairStyle===4){d(10,2,12,4,hair);d(9,4,3,5,hair);d(20,4,3,5,hair);d(11,0,10,3,hair);}
 else if(hairStyle===5){d(10,1,12,4,hair);d(9,4,3,4,hair);d(20,4,3,4,hair);d(12,0,8,2,hair);}
 else if(hairStyle===6){d(10,2,12,5,hair);d(9,5,3,3,hair);d(20,5,3,3,hair);d(12,1,8,2,hair);}
 else {d(10,2,12,4,hair);d(9,4,3,5,hair);d(20,4,3,5,hair);d(11,1,10,2,hair);d(12,6,8,2,hair);}
 // Shirt marks and readable rear identity, matching the four-view reference sheets.
 if(el.dataset.number){c.fillStyle=direction==='south'?'#f5df64':(away?'#222':'#f5f1df');c.font='bold 5px Arial';c.textAlign='center';c.fillText(String(el.dataset.number).slice(0,2),16,direction==='south'?36:22);}
 if(direction==='south'){
  d(10,15,12,1,'#ffffff22');
  const surname=(el.dataset.surname||'').toUpperCase().slice(0,9);
  if(surname){c.fillStyle='#f8e66b';c.font='bold 3px Arial';c.textAlign='center';c.fillText(surname,16,19);}
 }
 el.dataset.artSignature=signature;
 el.dataset.artDirty='0';
}

function stableHash(value) {
 let hash=2166136261;
 for(const char of String(value||'')){hash^=char.charCodeAt(0);hash=Math.imul(hash,16777619);}
 return hash>>>0;
}
function normalizedName(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/gi,'').toLowerCase();}
function namedLook(name,season){
 const n=normalizedName(name),catalog=NAMED_SEASON_LOOKS[season]||{};
 for(const [key,look] of Object.entries(catalog))if(n.includes(key))return look;
 if(n.includes('cristiano')||n==='ronaldo')return catalog.ronaldo||null;
 return null;
}
function makeAppearance(name,season){
 const n=normalizedName(name);
 const star=Object.entries(STAR_APPEARANCES).find(([key])=>n.includes(normalizedName(key)))?.[1];
 const seed=stableHash(season+'|'+normalizedName(name));
 const base={hair:seed%8,beard:(seed>>>4)%4,skin:(seed>>>7)%6,build:(seed>>>11)%3,style:(seed>>>14)%5,face:(seed>>>18)%4,hairTone:(seed>>>21)%8};
 const legacy=namedLook(name,season)||{}; return Object.freeze({...base,...legacy,...(star||{}),hairTone:(star?.hairTone??legacy.hairTone??base.hairTone)});
}
export function setAppearanceDatabase(rosters){
 for(const season of APPEARANCE_SEASONS){
  const players=rosters?.[season]||{};
  const names=new Set();
  for(const squad of Object.values(players))for(const player of squad||[])if(player?.name)names.add(player.name);
  appearanceDatabase[season]=new Map([...names].map(name=>[normalizedName(name),makeAppearance(name,season)]));
 }
 return getAppearanceProfileCounts();
}
export function getAppearanceProfileCounts(){
 return Object.freeze(Object.fromEntries(APPEARANCE_SEASONS.map(season=>[season,appearanceDatabase[season]?.size||0])));
}
function resolveAppearance(player){
 const season=APPEARANCE_SEASONS.includes(player?.season)?player.season:'2026/27';
 const name=player?.name||player?.bio?.name||'';
 const profile=appearanceDatabase[season]?.get(normalizedName(name));
 return profile||makeAppearance(name||'unnamed-player',season);
}
export function applyFootballerAppearance(el, player = null) {
 if(!el)return null;
 const look=resolveAppearance(player);
 el.dataset.look=String(look.skin);
 el.dataset.hair=String(look.hair);
 el.dataset.beard=String(look.beard);
 el.dataset.build=String(look.build);
 el.dataset.hairStyle=String(look.style);
 el.dataset.face=String(look.face);
 el.dataset.kitDetail=['stripe','plain','hoops','center','sash'][look.style];
 el.style.setProperty('--skin',SKIN_TONES[look.skin]);
 el.style.setProperty('--hair',HAIR_TONES[look.hairTone]);
 el.dataset.artDirty='1';
 return look;
}
export function createFootballerSprite(team, index = 0, player = null) {
 const el=document.createElement('div');
 el.className='footballer '+(team?'team-away':'team-home')+' is-idle';
 el.innerHTML=spriteMarkup;
 el.dataset.playerIndex=String(index);
 el.dataset.direction=team?'south':'north';
 const name=player?.name||player?.bio?.name||'';
 if(player?.number!=null)el.dataset.number=String(player.number);
 if(name){el.dataset.surname=name.trim().split(/\s+/).slice(-1)[0].replace(/[^a-zа-яё-]/gi,'').slice(0,9);el.title=(player?.number?'#'+player.number+' ':'')+name;}
 applyFootballerAppearance(el,player);
 paintPixelFootballer(el);
 return el;
}
export function updateFootballerAnimation(el, dx, dy, dt, sprinting = false, hasBall = false) {
  if (!el) return;
  paintPixelFootballer(el);
  const safeDt = Math.max(dt || 0, 0.001);
  const speed = Math.hypot(dx, dy) / safeDt;
  const state = speed < 1.8 ? 'idle' : sprinting || speed > 18 ? 'sprint' : 'run';
  el.classList.toggle('is-running', state === 'run');
  el.classList.toggle('is-sprinting', state === 'sprint');
  el.classList.toggle('is-idle', state === 'idle');

  const acting = el.classList.contains('clip-playing') || ACTIVE_ACTIONS.some(name => el.classList.contains(name));
  el.classList.toggle('is-dribbling', Boolean(hasBall) && state !== 'idle' && !acting);

  if (Math.abs(dx) + Math.abs(dy) > 0.001) {
    const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    const direction = Math.abs(dx) > Math.abs(dy) ? (dx >= 0 ? 'east' : 'west') : (dy >= 0 ? 'south' : 'north');
    if(el.dataset.direction!==direction){el.dataset.direction=direction;el.dataset.artDirty='1';}
    el.style.removeProperty('--facing');
    el.style.removeProperty('--lean');
  }
}

let feintSequence = 0;
export function triggerFootballerAction(el, action = 'kick') {
  if (!el || !ACTIONS.has(action)) return;
  if (action === 'feint') {
    const clip = FEINT_CLIPS[feintSequence++ % FEINT_CLIPS.length];
    playAnimationClip(el, clip.id);
    return;
  }
  const base = ACTION_CLIP_MAP[action];
  if (base) {
    const clips = MATCH_ACTION_CLIPS.filter(clip => clip.base === base);
    const sequence = actionSequences[base] || 0;
    actionSequences[base] = sequence + 1;
    if (clips.length) { playAnimationClip(el, clips[sequence % clips.length].id); return; }
  }
  // Clear every previous action so two clips cannot fight over the same limbs.
  el.classList.remove(...ACTIVE_ACTIONS);
  void el.offsetWidth;
  const className = 'action-' + action;
  el.classList.add(className);
  const onActionEnd = event => {
    // Ignore limb animation events; wait for the root action clip to finish.
    if (event.target !== el) return;
    el.classList.remove(className);
    el.removeEventListener('animationend', onActionEnd);
  };
  el.addEventListener('animationend', onActionEnd);
}
