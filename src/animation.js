// PFC27 animation state controller. Procedural pixel-art body parts are animated in CSS.
const spriteMarkup = '<i class="sprite-shadow"></i><i class="sprite-leg leg-left"></i><i class="sprite-leg leg-right"></i><i class="sprite-boot boot-left"></i><i class="sprite-boot boot-right"></i><i class="sprite-body"></i><i class="sprite-arm arm-left"></i><i class="sprite-arm arm-right"></i><i class="sprite-neck"></i><i class="sprite-head"></i><i class="sprite-face"></i><i class="sprite-eyebrows"></i><i class="sprite-beard"></i><i class="sprite-hair"></i><i class="sprite-kit-stripe"></i><i class="sprite-sleeve sleeve-left"></i><i class="sprite-sleeve sleeve-right"></i>';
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
 const seed=stableHash(season+'|'+normalizedName(name));
 const base={hair:seed%8,beard:(seed>>>4)%4,skin:(seed>>>7)%6,build:(seed>>>11)%3,style:(seed>>>14)%5,face:(seed>>>18)%4,hairTone:(seed>>>21)%8};
 return Object.freeze({...base,...(namedLook(name,season)||{}),hairTone:(namedLook(name,season)?.hairTone??base.hairTone)});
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
 return look;
}
export function createFootballerSprite(team, index = 0, player = null) {
 const el=document.createElement('div');
 el.className='footballer '+(team?'team-away':'team-home')+' is-idle';
 el.innerHTML=spriteMarkup;
 el.dataset.playerIndex=String(index);
 applyFootballerAppearance(el,player);
 const name=player?.name||player?.bio?.name||'';
 el.dataset.direction=team?'south':'north';
 if(player?.number!=null)el.dataset.number=String(player.number);
 if(name)el.title=(player?.number?'#'+player.number+' ':'')+name;
 return el;
}
export function updateFootballerAnimation(el, dx, dy, dt, sprinting = false, hasBall = false) {
  if (!el) return;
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
    el.dataset.direction = direction;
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
