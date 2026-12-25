// PFC27 animation state controller. Procedural pixel-art body parts are animated in CSS.
const spriteMarkup = '<div class="model-3d" aria-hidden="true"><i class="model-shadow"></i><i class="model-leg leg-left"><i class="model-sock"></i><i class="model-boot"></i></i><i class="model-leg leg-right"><i class="model-sock"></i><i class="model-boot"></i></i><i class="model-shorts"></i><i class="model-torso"><i class="model-shirt-mark"></i><i class="model-number"></i><i class="model-arm arm-left"></i><i class="model-arm arm-right"></i></i><i class="model-neck"></i><i class="model-head"><i class="model-ear ear-left"></i><i class="model-ear ear-right"></i><i class="model-face"><i class="model-eye eye-left"></i><i class="model-eye eye-right"></i><i class="model-nose"></i><i class="model-mouth"></i><i class="model-beard"></i></i><i class="model-hair"></i></i></div>'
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
 const model=el?.querySelector('.model-3d'); if(!model)return;
 const direction=el.dataset.direction||'north';
 const signature=[el.dataset.look,el.dataset.hair,el.dataset.beard,el.dataset.build,el.dataset.face,el.dataset.number,el.dataset.hairStyle,el.dataset.hairTone,el.dataset.bodyType,el.dataset.headShape,el.dataset.hairLength,el.dataset.kitDetail,el.dataset.surname,direction,el.style.getPropertyValue('--shirt')].join('|');
 if(el.dataset.modelSignature===signature)return;
 model.dataset.direction=direction;
 model.dataset.build=el.dataset.build||'0';
 model.dataset.hair=el.dataset.hair||'0';
 model.dataset.hairLength=el.dataset.hairLength||'0';
 model.dataset.beard=el.dataset.beard||'0';
 model.dataset.face=el.dataset.face||'0';
 model.dataset.body=el.dataset.bodyType||'0';
 model.dataset.head=el.dataset.headShape||'0';
 model.dataset.face=el.dataset.face||'0';
 model.dataset.kit=el.dataset.kitDetail||'plain';
 model.dataset.back=direction==='south'?'true':'false';
 const shirt=getComputedStyle(el).getPropertyValue('--shirt').trim()||'#eee9d9';
 const shorts=getComputedStyle(el).getPropertyValue('--shorts').trim()||(el.classList.contains('team-away')?'#eee9d9':'#27334a');
 model.style.setProperty('--shirt-color',shirt);
 model.style.setProperty('--short-color',shorts);
 model.style.setProperty('--skin-color',el.style.getPropertyValue('--skin')||'#c68c68');
 model.style.setProperty('--hair-color',el.style.getPropertyValue('--hair')||'#28221f');
 model.style.setProperty('--hair-highlight',el.dataset.hairHighlight||'#6b5141');
 model.style.setProperty('--boot-color',el.dataset.bootColor||'#17191d');
 model.style.setProperty('--sock-color',el.dataset.sockColor||'#f0eee4');
 model.style.setProperty('--height-scale',String(.94+(Number(el.dataset.heightCode)||2)*.025));
 model.style.setProperty('--shoulder-scale',String(.9+(Number(el.dataset.build)||0)*.11));
 const number=model.querySelector('.model-number');
 if(number)number.textContent=el.dataset.number||'';
 const surname=el.dataset.surname||'';
 model.setAttribute('aria-label',surname?('Footballer '+surname):'Footballer');
 const torso=model.querySelector('.model-torso'); if(torso)torso.dataset.surname=surname.toUpperCase();
 model.dataset.surname=surname;
 el.dataset.modelSignature=signature;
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
 const base={hair:seed%8,beard:(seed>>>4)%4,skin:(seed>>>7)%6,build:(seed>>>11)%3,style:(seed>>>14)%5,face:(seed>>>18)%4,hairTone:(seed>>>21)%8,bodyType:(seed>>>3)%5,headShape:(seed>>>9)%5,hairLength:(seed>>>13)%4,heightCode:(seed>>>17)%5,hairHighlight:HAIR_TONES[(seed>>>23)%8]};
 const legacy=namedLook(name,season)||{}; return Object.freeze({...base,...legacy,...(star||{}),hairTone:(star?.hairTone??legacy.hairTone??base.hairTone)});
}
export function setAppearanceDatabase(rosters, curatedProfiles = {}){
 for(const season of APPEARANCE_SEASONS){
  const players=rosters?.[season]||{};
  const names=new Set();
  for(const squad of Object.values(players))for(const player of squad||[])if(player?.name)names.add(player.name);
  const curated=new Map((curatedProfiles?.[season]||[]).map(entry=>[normalizedName(entry.name),Object.freeze({...makeAppearance(entry.name,season),...(entry.profile||{}),season,club:entry.club,number:entry.number,position:entry.position})]));
  appearanceDatabase[season]=new Map([...names].map(name=>[normalizedName(name),curated.get(normalizedName(name))||makeAppearance(name,season)]));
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
 el.dataset.hairTone=String(look.hairTone);
 el.dataset.bodyType=String(look.bodyType??look.build);
 el.dataset.headShape=String(look.headShape??look.face);
 el.dataset.hairLength=String(look.hairLength??1);
 el.dataset.heightCode=String(look.heightCode??2);
 el.dataset.hairHighlight=look.hairHighlight||HAIR_TONES[(look.hairTone||0)%HAIR_TONES.length];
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
