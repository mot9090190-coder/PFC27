// PFC27 animation state controller. Match players use pre-rendered, season-specific PNG sprite atlas artwork.
const spriteMarkup = '<span class="identity-ears"></span><span class="identity-hair"></span><span class="identity-brows"></span><span class="identity-eyes"></span><span class="identity-nose"></span><span class="identity-beard"></span><span class="identity-mouth"></span>';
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
const SKIN_TONES=['#efc49b','#c98f6b','#a96f50','#e0ad82','#8f5d43','#d69b76','#858585'];
const HAIR_TONES=['#201a18','#35251e','#6b482c','#17191d','#a47b45','#4a3025','#d0b16c','#211b19','#858585'];
const NAMED_SEASON_LOOKS = {
 '2007/08': {
  messi:{hair:2,beard:0,skin:1,build:0,style:1}, ronaldo:{hair:4,beard:0,skin:0,build:1,style:2},
  neymar:{hair:2,beard:0,skin:1,build:0,style:3},
  ronaldinho:{hair:5,hairTone:0,beard:0,skin:2,build:0,style:4},
  kaka:{hair:3,hairTone:1,beard:0,skin:0,build:1,style:0},
  beckham:{hair:4,hairTone:5,beard:0,skin:0,build:1,style:2},
  rooney:{hair:1,hairTone:0,beard:0,skin:0,build:2,style:0},
  henry:{hair:2,hairTone:0,beard:0,skin:2,build:1,style:1},
  drogba:{hair:7,hairTone:0,beard:0,skin:2,build:2,style:0},
  torres:{hair:4,hairTone:5,beard:0,skin:0,build:1,style:0},
  gerrard:{hair:3,hairTone:1,beard:0,skin:0,build:1,style:0},
  lampard:{hair:3,hairTone:1,beard:0,skin:0,build:2,style:0},
  xavi:{hair:3,hairTone:1,beard:0,skin:0,build:0,style:0},
  iniesta:{hair:1,hairTone:1,beard:0,skin:0,build:0,style:0},
  puyol:{hair:5,hairTone:1,beard:1,skin:0,build:1,style:4},
  zlatan:{hair:5,hairTone:0,beard:1,skin:0,build:2,style:4},
  robben:{hair:1,hairTone:1,beard:0,skin:0,build:1,style:0},
  ribery:{hair:1,hairTone:1,beard:0,skin:0,build:1,style:0},
  buffon:{hair:1,hairTone:0,beard:0,skin:0,build:2,style:0}
 },
 '2016/17': {
  messi:{hair:2,beard:2,skin:1,build:0,style:1}, ronaldo:{hair:1,beard:0,skin:0,build:1,style:0},
  neymar:{hair:6,beard:1,skin:1,build:0,style:4},
  suarez:{hair:3,hairTone:1,beard:0,skin:1,build:2,style:0},
  bale:{hair:5,hairTone:1,beard:1,skin:0,build:1,style:4},
  ramos:{hair:5,hairTone:1,beard:1,skin:0,build:1,style:4},
  iniesta:{hair:1,hairTone:1,beard:0,skin:0,build:0,style:0},
  dybala:{hair:3,hairTone:1,beard:0,skin:0,build:0,style:0},
  pogba:{hair:7,hairTone:0,beard:0,skin:2,build:1,style:3},
  hazard:{hair:3,hairTone:1,beard:0,skin:0,build:0,style:0},
  ozil:{hair:3,hairTone:0,beard:1,skin:1,build:0,style:0},
  alexis:{hair:3,hairTone:0,beard:1,skin:1,build:1,style:0},
  aubameyang:{hair:6,hairTone:0,beard:0,skin:2,build:1,style:3},
  griezmann:{hair:5,hairTone:5,beard:1,skin:0,build:0,style:4}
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

// Canvas-free voxel sprite renderer. Each player gets a real RGBA PNG sheet with
// four separately rasterized views: front, profile, back, opposite profile.
const voxelPngCache=new Map();
const PNG_CRC_TABLE=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}return t;})();
function pngCrc(bytes){let c=0xffffffff;for(const b of bytes)c=PNG_CRC_TABLE[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0;}
function u32(n){return[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];}
function pngChunk(type,data){const t=[...type].map(c=>c.charCodeAt(0)),body=[...t,...data];return[...u32(data.length),...body,...u32(pngCrc(body))];}
function encodeVoxelPng(width,height,rgba){
 const scan=new Uint8Array((width*4+1)*height);
 for(let y=0;y<height;y++)scan.set(rgba.subarray(y*width*4,(y+1)*width*4),y*(width*4+1)+1);
 const z=[0x78,0x01];let p=0;
 while(p<scan.length){const n=Math.min(65535,scan.length-p),last=p+n===scan.length?1:0;z.push(last,n&255,(n>>>8)&255,(~n)&255,((~n)>>>8)&255);for(let i=0;i<n;i++)z.push(scan[p+i]);p+=n;}
 let a=1,b=0;for(const v of scan){a=(a+v)%65521;b=(b+a)%65521;}z.push(...u32(((b<<16)|a)>>>0));
 const ihdr=[...u32(width),...u32(height),8,6,0,0,0];
 const bytes=[137,80,78,71,13,10,26,10,...pngChunk("IHDR",ihdr),...pngChunk("IDAT",z),...pngChunk("IEND",[])];
 let binary="";for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.slice(i,i+0x8000));
 return"data:image/png;base64,"+btoa(binary);
}
function hexRgb(hex){const h=String(hex||"#263c91").replace("#","");return[parseInt(h.slice(0,2),16)||38,parseInt(h.slice(2,4),16)||60,parseInt(h.slice(4,6),16)||145];}
function shade(rgb,f){return rgb.map(v=>Math.max(0,Math.min(255,Math.round(v*f))));}
function renderVoxelSheet(look,shirt,number,surname){
 const key=[look.iconic,look.hair,look.hairTone,look.hairHighlight,look.beard,look.skin,look.build,look.bodyType,look.heightCode,look.face,look.style,look.hairLength,look.headShape,look.sleeves,look.bootColor,shirt,number,surname].join("|");
 if(voxelPngCache.has(key))return voxelPngCache.get(key);
 const W=160,H=72,rgba=new Uint8Array(W*H*4),skin=hexRgb(SKIN_TONES[look.skin%SKIN_TONES.length]),hair=hexRgb(HAIR_TONES[look.hairTone%HAIR_TONES.length]),hairGlow=hexRgb(look.hairHighlight||HAIR_TONES[look.hairTone%HAIR_TONES.length]),kit=hexRgb(shirt);
 const dark=[25,23,25],white=[235,232,220],shorts=shade(kit,.58),sock=shade(kit,.78),boot=hexRgb(look.bootColor||'#22242a'),gold=[244,197,65];
 function rect(view,x,y,w,h,c){if(y>=25&&y<55&&w>=4){const bulk=(Number(look.build)||0)-1;x-=bulk;w=Math.max(2,w+bulk*2);}if(view===3)x=40-x-w;const ox=view*40;for(let yy=Math.max(0,y);yy<Math.min(H,y+h);yy++)for(let xx=Math.max(0,x);xx<Math.min(40,x+w);xx++){const i=((yy*W+ox+xx)*4);rgba[i]=c[0];rgba[i+1]=c[1];rgba[i+2]=c[2];rgba[i+3]=255;}}
 function poly(view,points,color){
  const pts=view===3?points.map(([x,y])=>[40-x,y]).reverse():points;
  const minY=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[1])))),maxY=Math.min(H-1,Math.ceil(Math.max(...pts.map(p=>p[1]))));
  const ox=view*40;
  for(let y=minY;y<=maxY;y++)for(let x=0;x<40;x++){
   let inside=false;
   for(let i=0,j=pts.length-1;i<pts.length;j=i++){
    const [xi,yi]=pts[i],[xj,yj]=pts[j];
    if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;
   }
   if(inside){const k=((y*W+ox+x)*4);rgba[k]=color[0];rgba[k+1]=color[1];rgba[k+2]=color[2];rgba[k+3]=255;}
  }
 }
 function box(v,x,y,w,h,c){rect(v,x,y,w,h,dark);rect(v,x+1,y+1,w-2,h-2,c);rect(v,x+1,y+1,Math.max(1,w>>2),Math.max(1,h-2),shade(c,1.18));}
 function person(v,kind){
  const side=kind===1||kind===3,back=kind===2;
  // ground shadow
  rect(v,8,68,24,1,[48,48,48]);
  // Compact athletic lower body: defined thighs and calves, not oversized blocks.
  const iconicMessi=look.iconic==='messi';
  if(side){box(v,iconicMessi?15:16,55,iconicMessi?9:8,11,skin);box(v,16,64,9,4,boot);rect(v,17,64,5,1,[115,121,130]);}
  else{
   box(v,iconicMessi?10:11,53,iconicMessi?8:7,13,skin);box(v,iconicMessi?22:22,53,iconicMessi?8:7,13,skin);
   rect(v,11,53,7,3,sock);rect(v,22,53,7,3,sock);
   rect(v,11,59,7,2,shade(kit,.92));rect(v,22,59,7,2,shade(kit,.92));
   box(v,9,65,10,4,boot);box(v,21,65,10,4,boot);
   rect(v,11,65,6,1,[155,160,166]);rect(v,23,65,6,1,[155,160,166]);
  }
  // shorts with beveled edges
  if(side)box(v,iconicMessi?14:15,43,iconicMessi?13:11,12,shorts);
  else{box(v,iconicMessi?9:10,42,iconicMessi?22:20,13,shorts);rect(v,19,43,1,10,shade(shorts,.72));}
  // Torso silhouette: compact frame, defined shoulders, tapered waist and arms.
  if(side){
   box(v,iconicMessi?14:15,25,iconicMessi?14:12,20,kit);rect(v,17,27,2,15,shade(kit,1.2));
   box(v,iconicMessi?11:12,28,iconicMessi?6:5,16,skin);box(v,25,29,iconicMessi?5:4,14,shade(skin,.8));
   rect(v,18,25,6,2,shade(kit,1.3));
  }else{
   box(v,iconicMessi?7:8,25,iconicMessi?26:24,19,kit);rect(v,9,26,5,17,shade(kit,1.2));rect(v,26,26,4,17,shade(kit,.72));
   box(v,iconicMessi?4:5,27,iconicMessi?6:5,17,skin);box(v,iconicMessi?30:30,27,iconicMessi?6:5,17,shade(skin,.82));
   rect(v,6,28,3,2,shade(skin,1.15));rect(v,31,29,2,2,shade(skin,1.12));
   // jersey style details and crest
   if(look.style%5===1){rect(v,13,26,3,17,shade(kit,.58));rect(v,23,26,3,17,shade(kit,.58));}
   if(look.style%5===2){rect(v,9,31,22,3,shade(kit,1.35));}
   if(look.style%5===3){rect(v,19,26,3,17,shade(kit,1.35));}
   if(look.style%5===4){for(let q=0;q<12;q++)rect(v,10+q,26+q,2,2,shade(kit,1.35));}
   // fine jersey construction: collar, shoulder seams, sleeve cuffs and side panels
   rect(v,17,25,6,2,shade(kit,.52));rect(v,18,26,4,1,white);
   rect(v,8,40,5,2,shade(kit,.58));rect(v,27,40,5,2,shade(kit,.58));
   rect(v,13,27,1,14,shade(kit,1.28));rect(v,26,27,1,14,shade(kit,.68));
   if(look.style%3===0){rect(v,10,35,20,1,shade(kit,1.25));}
   if(look.style%3===1){rect(v,10,29,2,11,white);rect(v,28,29,2,11,white);}
   if(look.style%3===2){rect(v,15,27,2,15,shade(kit,.72));rect(v,23,27,2,15,shade(kit,1.24));}
   rect(v,11,28,3,3,gold);rect(v,26,28,3,2,white);
   // player-specific chest number and finer club-kit detailing\n   const frontNumber=String(number||'').slice(0,2);if(frontNumber){for(let q=0;q<frontNumber.length;q++){const d=Number(frontNumber[q]);rect(v,17+q*3,33,2,4,d%2?white:gold);}}\n   if(look.style%2===0){rect(v,8,43,24,1,shade(kit,.55));}else{rect(v,8,43,24,1,shade(kit,1.28));}
  }
  // Multi-point anatomical mesh: shoulders, tapered rib cage, waist,
  // pelvis, separate biceps/forearms, thighs and shaped calves. Facets are
  // rasterized into the PNG atlas so the silhouette is not a stack of blocks.
  const build=Number(look.build)||0,body=Number(look.bodyType)||0;
  const shoulder=build===2?1:build===0?-1:0,waist=body===0?-1:body>=3?1:0;
  if(!side){
   const torso=[[8-shoulder,27],[11,25],[15,24],[18,25],[22,25],[26,24],[29,25],[32+shoulder,28],[30,34],[28,39],[26,43],[14,43],[12,39],[10,34]];
   poly(v,torso,kit);
   poly(v,[[9-shoulder,28],[13,26],[16,26],[14,31],[12,38],[10,35]],shade(kit,1.2));
   poly(v,[[27,26],[31+shoulder,28],[30,35],[28,40],[26,42],[25,35]],shade(kit,.68));
   poly(v,[[14,39],[18,41],[22,41],[26,39],[25,44],[15,44]],shade(kit,.82));
   // arm mesh with shoulder cap, elbow bend and tapered wrist
   poly(v,[[7,27],[10,27],[12,31],[11,36],[10,42],[9,47],[7,47],[7,41],[8,36],[6,32]],skin);
   poly(v,[[30,27],[33,27],[34,32],[32,36],[33,42],[32,47],[30,47],[29,41],[29,36],[28,32]],shade(skin,.82));
   poly(v,[[7,28],[10,28],[11,32],[9,35],[7,34]],shade(skin,1.12));
   poly(v,[[30,28],[32,28],[33,32],[31,35],[29,34]],shade(skin,.72));
   // shorts and pelvic transition
   poly(v,[[10,42],[15,43],[19,44],[22,43],[27,42],[29,46],[27,53],[22,54],[20,49],[18,54],[12,53],[9,46]],shorts);
   poly(v,[[11,44],[16,45],[18,49],[16,52],[12,51]],shade(shorts,1.18));
   poly(v,[[23,45],[27,44],[28,49],[25,52],[22,51]],shade(shorts,.72));
   // thigh quadriceps, knees, calves and ankle taper
   poly(v,[[11,51],[18,51],[18,57],[17,60],[15,62],[11,61],[10,57]],skin);
   poly(v,[[22,51],[28,51],[30,57],[29,61],[25,62],[23,60],[22,57]],shade(skin,.86));
   poly(v,[[12,53],[16,53],[17,58],[14,60],[12,58]],shade(skin,1.12));
   poly(v,[[24,53],[27,53],[28,58],[25,60],[24,57]],shade(skin,.72));
   poly(v,[[11,60],[16,60],[16,65],[14,66],[11,65],[10,63]],skin);
   poly(v,[[24,60],[29,60],[30,63],[28,66],[25,65],[24,63]],shade(skin,.82));
   poly(v,[[12,61],[14,61],[14,64],[12,64]],shade(skin,1.16));
   poly(v,[[26,61],[28,61],[28,64],[26,64]],shade(skin,.72));
  }else{
   // Profile: depth-aware chest, glute/hamstring curve, bent arm and calf.
   poly(v,[[15,26],[20,24],[26,25],[29,28],[28,34],[30,39],[27,44],[16,44],[14,39],[16,34]],kit);
   poly(v,[[25,26],[29,29],[28,35],[30,39],[27,43],[23,41],[25,34]],shade(kit,.72));
   poly(v,[[15,28],[18,26],[20,31],[19,39],[17,42],[14,38]],shade(kit,1.16));
   poly(v,[[15,28],[18,28],[17,35],[19,39],[17,44],[14,42],[14,35]],skin);
   poly(v,[[25,29],[28,30],[29,36],[27,41],[25,45],[23,43],[25,37]],shade(skin,.8));
   poly(v,[[15,43],[26,43],[29,47],[27,53],[22,55],[17,52],[14,47]],shorts);
   poly(v,[[17,51],[24,51],[25,57],[23,61],[19,62],[16,58]],skin);
   poly(v,[[19,59],[24,59],[25,64],[22,66],[18,64]],shade(skin,.82));
  }
  // Sleeve length is a real geometry layer, not just a menu setting.
  if(look.sleeves==='long'){
   if(side){
    box(v,iconicMessi?11:12,28,iconicMessi?6:5,17,kit);
    rect(v,iconicMessi?12:13,43,iconicMessi?4:3,1,shade(kit,.72));
   }else{
    poly(v,[[6,27],[10,27],[12,31],[11,36],[10,43],[9,47],[7,47],[7,41],[8,36],[6,32]],kit);
    poly(v,[[29,27],[33,27],[34,32],[32,36],[33,43],[32,47],[30,47],[29,41],[29,36],[28,32]],shade(kit,.78));
    rect(v,7,45,3,2,shade(kit,.72));rect(v,30,45,3,2,shade(kit,.72));
   }
  }
  // Subtle jersey folds, clavicle and abdominal planes add depth without noise.
  if(!back&&!side){
   poly(v,[[13,27],[17,28],[18,32],[16,36],[13,34]],shade(kit,1.12));
   poly(v,[[23,28],[27,27],[27,34],[24,36],[22,32]],shade(kit,.82));
   poly(v,[[17,36],[22,36],[23,41],[19,42],[16,40]],shade(kit,.9));
  }
  // neck and squared head
  if(side){box(v,18,19,7,8,skin);box(v,15,8,14,17,skin);rect(v,26,14,4,4,shade(skin,.78));}
  else{box(v,16,19,8,8,skin);box(v,11,7,18,19,skin);rect(v,10,14,2,6,shade(skin,.8));rect(v,29,14,2,6,shade(skin,.8));}
  // hair cap and signature silhouette
  const hairId=Number(look.hair)||0, hairStyle=Number(look.style)||0;
  if(side){
   rect(v,14,7,16,5,hair);rect(v,14,10,4,9,hair);rect(v,25,8,5,6,shade(hair,.75));
   if(hairId===1){rect(v,15,6,13,3,hair);rect(v,15,9,2,5,shade(hair,.8));}
   if(hairId===4){rect(v,16,5,12,4,hair);rect(v,14,8,5,4,hair);}
   if(hairId===5||hairId===7){rect(v,13,8,4,8,hair);rect(v,26,10,4,9,hair);rect(v,17,5,10,3,hair);}
   if(hairId===6){rect(v,14,5,16,3,shade(hair,1.2));rect(v,15,8,13,2,hair);}
  }else{
   rect(v,10,6,20,7,hair);rect(v,10,10,3,8,hair);rect(v,27,10,3,7,hair);
   if(look.hairLength>=2){rect(v,10,16,3,7,hair);rect(v,27,15,3,8,hair);}
   if(hairId===0){rect(v,12,5,16,3,hair);rect(v,10,8,4,5,hair);rect(v,26,8,4,5,hair);}
   if(hairId===1){rect(v,12,4,16,3,shade(hair,1.12));rect(v,13,7,14,2,hair);rect(v,11,9,3,5,hair);}
   if(hairId===2){for(let q=0;q<7;q++){rect(v,10+q*3,4+(q%2),3,5,shade(hair,q%2?1.18:.92));rect(v,10+q*3,8,2,3,hair);}}
   if(hairId===3){rect(v,12,5,16,3,hair);rect(v,11,8,18,3,hair);rect(v,10,11,3,4,hair);}
   if(hairId===4){rect(v,11,4,18,4,hair);rect(v,13,3,14,2,shade(hair,1.18));rect(v,10,8,4,4,hair);}
   if(hairId===5){for(let q=0;q<6;q++)rect(v,11+q*3,4+(q%2),3,6,shade(hair,q%2?1.16:.9));rect(v,10,10,4,9,hair);rect(v,27,10,4,9,hair);}
   if(hairId===6){rect(v,12,3,16,4,shade(hair,1.22));rect(v,11,7,18,4,hair);rect(v,10,11,3,4,hair);}
   if(hairId===7){rect(v,10,5,20,7,hair);for(let q=0;q<5;q++)rect(v,11+q*4,3+(q%2),3,4,shade(hair,1.18));}
   if(hairStyle===2){rect(v,10,7,20,2,shade(hair,.72));}
   if(hairStyle===3){rect(v,12,4,16,2,shade(hair,1.25));}
   if(hairStyle===4){rect(v,10,11,4,9,hair);rect(v,26,11,4,9,hair);}
   if(look.iconic==='messi'){
    // Short, dark brown Messi cut: low tapered sides, textured top and subtle fringe.
    rect(v,11,6,18,3,hair);rect(v,12,4,15,2,shade(hair,1.18));
    rect(v,10,9,3,4,shade(hair,.82));rect(v,27,9,3,4,shade(hair,.82));
    rect(v,13,9,14,2,hair);rect(v,14,11,3,1,shade(hair,.72));
    rect(v,18,5,3,1,hairGlow);rect(v,23,6,2,1,hairGlow);
   }
  }
  if(!back){
   if(side){rect(v,25,15,2,2,dark);rect(v,29,17,3,2,shade(skin,.72));}
   else{
    rect(v,14,16,3,2,white);rect(v,23,16,3,2,white);rect(v,15,16,2,2,dark);rect(v,24,16,2,2,dark);
    const brow=shade(hair,.82),faceStyle=Number(look.face)||0;
    if(faceStyle===0){rect(v,13,14,5,1,brow);rect(v,22,14,5,1,brow);}
    else if(faceStyle===1){rect(v,14,14,4,1,brow);rect(v,22,13,4,1,brow);}
    else if(faceStyle===2){rect(v,13,14,4,2,brow);rect(v,23,14,4,2,brow);}
    else{rect(v,14,13,4,1,brow);rect(v,22,13,4,1,brow);rect(v,18,20,4,1,shade(skin,.62));}
    rect(v,19+(faceStyle===2?1:0),18,2,4,shade(skin,.72));
    rect(v,17,24,faceStyle===1?5:6,1,shade(skin,.68));
    if(faceStyle===3)rect(v,18,25,4,1,shade(hair,.82));
    // Extra facial structure for the signature Messi preview: compact eyes,
    // asymmetric brows, nose bridge and a softer jaw rather than a blank block.
    if(look.iconic==='messi'){
     rect(v,13,17,4,1,shade(skin,.82));rect(v,23,17,4,1,shade(skin,.82));
     rect(v,18,19,1,3,shade(skin,.66));rect(v,20,21,2,1,shade(skin,.58));
     rect(v,17,24,6,1,shade(skin,.78));
     rect(v,12,20,2,2,shade(skin,.88));rect(v,26,20,2,2,shade(skin,.88));
    }
   }
   if(look.beard>0){
    const beard=shade(hair,.72);
    if(look.beard===1){rect(v,14,23,12,2,beard);rect(v,16,25,8,1,beard);}
    else if(look.beard===2){rect(v,13,22,14,4,beard);rect(v,15,25,10,3,beard);rect(v,17,27,6,1,beard);}
    else{rect(v,14,22,12,3,beard);rect(v,12,24,4,2,beard);rect(v,24,24,4,2,beard);}
    if(look.iconic==='messi'){
     // Dense, trimmed 2016/17 beard with a clean moustache line and cheek contour.
     rect(v,13,22,14,2,beard);rect(v,14,24,12,2,beard);rect(v,16,26,8,1,beard);
     rect(v,14,21,4,1,shade(hair,.86));rect(v,22,21,4,1,shade(hair,.86));
     rect(v,18,27,4,1,shade(beard,.78));
    }
   }
  }else{
   rect(v,13,12,14,12,hair);
   if(surname){for(let q=0;q<Math.min(7,surname.length);q++)rect(v,11+q*2,30,1,1,white);}
   const n=String(number||"");if(n.length){const digits=n.slice(0,2);for(let q=0;q<digits.length;q++){const d=Number(digits[q]);rect(v,17+q*5,34,3,5,d%2?gold:white);}}
  }
  // small block highlights make the figure read as a voxel miniature
  rect(v,9,26,2,3,shade(kit,1.28));rect(v,29,26,2,3,shade(kit,.62));
 }
 for(let v=0;v<4;v++)person(v,v);
 const uri=encodeVoxelPng(W,H,rgba);voxelPngCache.set(key,uri);return uri;
}
// Shared uploaded master sprite. Each direction is extracted into its OWN
// transparent frame, trimmed to the player's silhouette and never rendered
// as a four-column strip (which caused neighboring views to leak into frame).
let basePlayerFrames = [];
function removeBaseBackdrop(imageData){
 const {data,width,height}=imageData,seen=new Uint8Array(width*height),stack=new Uint32Array(width*height);
 let top=0;
 const isBackdrop=i=>{const r=data[i],g=data[i+1],b=data[i+2];return r<155&&r>=g+2&&g>=b&&(r+g+b)<330;};
 const push=p=>{if(p<0||p>=width*height||seen[p])return;const i=p*4;if(!data[i+3]||!isBackdrop(i))return;seen[p]=1;stack[top++]=p;};
 for(let x=0;x<width;x++){push(x);push((height-1)*width+x);}
 for(let y=1;y<height-1;y++){push(y*width);push(y*width+width-1);}
 while(top){const p=stack[--top],i=p*4;data[i+3]=0;const x=p%width,y=(p/width)|0;if(x)push(p-1);if(x+1<width)push(p+1);if(y)push(p-width);if(y+1<height)push(p+width);}
 return imageData;
}
const basePlayerAtlasReady=typeof Image==='undefined'||typeof document==='undefined'?Promise.resolve(false):new Promise(resolve=>{
 const source=new Image();
 source.onload=()=>{
  const cols=4,cw=Math.floor(source.naturalWidth/cols),ch=Math.floor(source.naturalHeight/2);
  basePlayerFrames=[];
  for(let frame=0;frame<4;frame++){
   const work=document.createElement('canvas');work.width=cw;work.height=ch;
   const wc=work.getContext('2d',{willReadFrequently:true});
   wc.drawImage(source,frame*cw,0,cw,ch,0,0,cw,ch);
   wc.putImageData(removeBaseBackdrop(wc.getImageData(0,0,cw,ch)),0,0);
   const rgba=wc.getImageData(0,0,cw,ch),d=rgba.data;let minX=cw,minY=ch,maxX=-1,maxY=-1;
   for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)if(d[(y*cw+x)*4+3]>0){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}
   const frameCanvas=document.createElement('canvas');frameCanvas.width=cw;frameCanvas.height=ch;
   if(maxX>=minX){const pad=3;minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);maxX=Math.min(cw-1,maxX+pad);maxY=Math.min(ch-1,maxY+pad);frameCanvas.getContext('2d').drawImage(work,minX,minY,maxX-minX+1,maxY-minY+1,0,0,cw,ch);}
   basePlayerFrames.push(frameCanvas.toDataURL('image/png'));
  }
  document.querySelectorAll('.footballer').forEach(p=>{p.dataset.voxelSignature='';paintPixelFootballer(p);});
  resolve(true);
 };
 source.onerror=()=>resolve(false);
 source.src=new URL('../assets/base-player-4-views.png',import.meta.url).href;
});
function paintPixelFootballer(el){
 if(!el)return;
 const dir=el.dataset.direction||'north',view=({north:0,east:1,south:2,west:3})[dir]??0;
 const signature=[dir,basePlayerFrames.length?'master-frame-'+view:'loading'].join('|');
 if(el.dataset.voxelSignature===signature)return;
 if(!basePlayerFrames.length){el.style.backgroundImage='none';el.dataset.voxelSignature=signature;return;}
 el.style.backgroundImage='url("'+basePlayerFrames[view]+'")';
 el.style.backgroundRepeat='no-repeat';el.style.backgroundPosition='center center';el.style.backgroundSize='100% 100%';
 el.dataset.voxelSignature=signature;
}
export function setFootballerDirection(el,direction){
 if(!el||!['north','east','south','west'].includes(direction))return false;
 el.dataset.direction=direction;el.dataset.voxelSignature='';paintPixelFootballer(el);return true;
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
  const seasonOffset=APPEARANCE_SEASONS.indexOf(season)*300;
  const curated=new Map((curatedProfiles?.[season]||[]).map((entry,index)=>[normalizedName(entry.name),Object.freeze({...makeAppearance(entry.name,season),...(entry.profile||{}),season,spriteIndex:seasonOffset+index,club:entry.club,number:entry.number,position:entry.position})]));
  appearanceDatabase[season]=new Map([...names].map(name=>[normalizedName(name),curated.get(normalizedName(name))||Object.freeze({...makeAppearance(name,season),spriteIndex:seasonOffset+(stableHash(name)%300)})]));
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
 const look={...resolveAppearance(player),...(player?.appearance||{})};
 el.dataset.spriteIndex=String(look.spriteIndex??0);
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
 el.dataset.club=String(look.club||player?.club||'');
 el.dataset.face=String(look.face);
 el.dataset.kitDetail=['stripe','plain','hoops','center','sash'][look.style];
 el.dataset.sleeves=String(look.sleeves||'short');
 el.dataset.shirtColor=look.shirtColor||'#777777';
 el.dataset.bootColor=look.bootColor||'#22242a';
 el.style.setProperty('--skin',SKIN_TONES[look.skin]);
 el.style.setProperty('--hair',HAIR_TONES[look.hairTone]);
 el.dataset.eyeStyle=String(look.eyeStyle??0);
 el.dataset.eyeColor=String(look.eyeColor||'#252525');
 el.dataset.beardStyle=String(look.beardStyle??look.beard??0);
 el.style.setProperty('--identity-hair',look.hairColor||HAIR_TONES[look.hairTone||0]);
 el.style.setProperty('--identity-eye',look.eyeColor||'#24201e');
 el.dataset.hairStyle=String(look.hairStyle??look.style??0);
 el.dataset.artDirty='1';
 el.dataset.voxelSignature='';
 paintPixelFootballer(el);
 return look;
}
export function createFootballerSprite(team, index = 0, player = null) {
 const el=document.createElement('div');
 el.className='footballer '+(team?'team-away':'team-home')+' is-idle';
 el.innerHTML=spriteMarkup;
 el.dataset.playerIndex=String(index);
 el.dataset.direction=team?'south':'north';
 const name=player?.name||player?.bio?.name||'';
 el.dataset.playerName=name;
 el.dataset.season=player?.season||'2026/27';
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
