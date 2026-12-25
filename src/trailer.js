import { createFootballerSprite, playAnimationClip } from './animation.js';

const scenes = [
  {tag:'RONALDO · REAL MADRID',a:'Cristiano Ronaldo',b:'Juventus Defender',kind:'header',clip:'act-jump-01'},
  {tag:'MESSI · BARCELONA',a:'Lionel Messi',b:'Athletic Defender',kind:'dribble',clip:'skill-stepover-02'},
  {tag:'MESSI VS BOATENG',a:'Lionel Messi',b:'Jerome Boateng',kind:'feint',clip:'skill-body-feint-03'},
  {tag:'NEYMAR · FREE KICK',a:'Neymar Jr',b:'Defensive Wall',kind:'freekick',clip:'act-shoot-02'},
  {tag:'MARTÍNEZ · WORLD CUP FINAL',a:'Emiliano Martinez',b:'Kolo Muani',kind:'save',clip:'act-keeper-dive-02'},
  {tag:'MBAPPÉ · WORLD CUP FINAL',a:'Kylian Mbappe',b:'Kolo Muani',kind:'volley',clip:'act-volley-03'},
  {tag:'PFC27 · YOUR STORY',a:'Your Player',b:'Opponent',kind:'celebrate',clip:'celebrate-arms-wide-02'}
];

function player(name,away,index){
  const el=createFootballerSprite(away,index,{name,season:'2026/27',number:index+7});
  el.classList.add('cinema-player',away?'cinema-away':'cinema-home');
  return el;
}
function renderScene(stage,scene,index){
  stage.innerHTML='';
  const stadium=document.createElement('div');
  stadium.className='cinema-stadium';
  stadium.innerHTML='<div class="cinema-roof"></div><div class="cinema-crowd"></div><div class="cinema-lamps"></div><div class="cinema-field"><i class="cinema-half"></i><i class="cinema-circle"></i><i class="cinema-box cinema-box-left"></i><i class="cinema-box cinema-box-right"></i><i class="cinema-goal"></i><i class="cinema-ball"></i></div>';
  const attacker=player(scene.a,false,index);
  const defender=player(scene.b,true,index+1);
  attacker.classList.add('cinema-attacker','scene-'+scene.kind);
  defender.classList.add('cinema-defender','defender-'+scene.kind);
  stadium.append(attacker,defender);
  stage.append(stadium);
  const ball=stadium.querySelector('.cinema-ball');
  if(scene.kind==='header'){
    playAnimationClip(attacker,'act-jump-01');
    ball.classList.add('ball-cross');
  }else if(scene.kind==='dribble'){
    attacker.classList.add('has-cinema-ball');
    playAnimationClip(attacker,'act-run-02');
    ball.classList.add('ball-dribble');
  }else if(scene.kind==='feint'){
    playAnimationClip(attacker,scene.clip);
    ball.classList.add('ball-feint');
  }else if(scene.kind==='freekick'){
    playAnimationClip(attacker,'act-shoot-02');
    ball.classList.add('ball-shot');
  }else if(scene.kind==='save'){
    playAnimationClip(defender,'act-keeper-dive-02');
    ball.classList.add('ball-save');
  }else if(scene.kind==='volley'){
    playAnimationClip(attacker,'act-volley-03');
    ball.classList.add('ball-volley');
  }else{
    playAnimationClip(attacker,'celebrate-arms-wide-02');
    defender.classList.add('cinema-fade-back');
    ball.classList.add('ball-roll-away');
  }
  stadium.dataset.scene=scene.kind;
  const tag=document.createElement('div');
  tag.className='cinema-tag';
  tag.textContent=scene.tag;
  stage.append(tag);
}
export function startPFC27Trailer({force=false}={}){
  if(document.querySelector('.pfc-trailer'))return;
  if(!force&&sessionStorage.getItem('pfc27-trailer-seen-v3'))return;
  sessionStorage.setItem('pfc27-trailer-seen-v3','1');
  const overlay=document.createElement('section');
  overlay.className='pfc-trailer pfc-cinema';
  overlay.setAttribute('aria-label','PFC27 football cinematic');
  overlay.innerHTML='<div class="trailer-stage"></div><div class="cinema-brand">PFC<span>27</span></div><div class="trailer-progress"><i></i></div><button class="trailer-skip">ПРОПУСТИТЬ ×</button><div class="trailer-counter">01 / 07</div>';
  document.body.append(overlay);
  const stage=overlay.querySelector('.trailer-stage');
  const progress=overlay.querySelector('.trailer-progress i');
  const counter=overlay.querySelector('.trailer-counter');
  let index=0,timer=null,closed=false;
  const close=()=>{if(closed)return;closed=true;clearTimeout(timer);overlay.classList.add('trailer-out');setTimeout(()=>overlay.remove(),450);};
  const show=()=>{
    if(closed)return;
    if(index>=scenes.length){close();return;}
    counter.textContent=String(index+1).padStart(2,'0')+' / 07';
    progress.style.width=((index+1)/scenes.length*100)+'%';
    renderScene(stage,scenes[index],index);
    index++;
    timer=setTimeout(show,3600);
  };
  overlay.querySelector('.trailer-skip').onclick=close;
  show();
}
