import { createFootballerSprite, playAnimationClip } from './animation.js';

const scenes = [
 {title:'РЕАЛЬНЫЙ МОМЕНТ. НОВАЯ ИГРА.',tag:'PFC27 CINEMATIC INTRO',left:'RONALDO',right:'JUVENTUS',move:'overhead',line:'Высокий навес. Прыжок. Удар через себя — момент, который помнят.',voice:0},
 {title:'МЯЧ ПРИЛИП К НОГЕ',tag:'ATHLETIC BILBAO · 2015',left:'MESSI',right:'DEFENDERS',move:'dribble',line:'Месси проходит сквозь защиту и завершает сольный проход.',voice:1},
 {title:'ОДНО ДВИЖЕНИЕ — И ЗАЩИТНИК ПОЗАДИ',tag:'MESSI VS BOATENG',left:'MESSI',right:'BOATENG',move:'feint',line:'Ложное движение. Резкая смена направления. Защитник теряет равновесие.',voice:2},
 {title:'ТОЧНО В ДЕВЯТКУ',tag:'NEYMAR · FREE KICK',left:'NEYMAR',right:'WALL',move:'freekick',line:'Неймар закручивает мяч над стенкой — идеальный штрафной.',voice:0},
 {title:'ПОСЛЕДНИЙ РУБЕЖ',tag:'WORLD CUP FINAL · MARTÍNEZ',left:'MARTÍNEZ',right:'MUANI',move:'save',line:'Выход один на один. Мартинес спасает команду в решающий момент.',voice:1},
 {title:'УДАР С ЛЁТА',tag:'WORLD CUP FINAL · MBAPPÉ',left:'MBAPPÉ',right:'MUANI',move:'volley',line:'Пас Муани. Мбаппе встречает мяч с лёта — гол в финале мира.',voice:2},
 {title:'ЭТО ТВОЙ ФУТБОЛ',tag:'PFC27 · PLAY YOUR STORY',left:'YOUR CLUB',right:'YOUR MOMENT',move:'celebrate',line:'Живой стадион. Большие моменты. Твоя история начинается здесь.',voice:0}
];

function makePlayer(name,team,season){
 const player=createFootballerSprite(team,0,{name,season});
 player.classList.add('trailer-player');
 return player;
}
function speak(text,index){
 if(!('speechSynthesis'in window)||!window.pfcTrailerVoice)return;
 window.speechSynthesis.cancel();
 const utterance=new SpeechSynthesisUtterance(text);
 const voices=window.speechSynthesis.getVoices();
 const russian=voices.filter(v=>/^ru/i.test(v.lang));
 if(russian.length)utterance.voice=russian[index%russian.length];
 utterance.lang='ru-RU';utterance.rate=[.91,1.04,.97][index%3];utterance.pitch=[.82,1.12,.96][index%3];utterance.volume=.92;
 window.speechSynthesis.speak(utterance);
}
function crowd(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  const ctx=new Audio(),buffer=ctx.createBuffer(1,ctx.sampleRate*1.8,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.22;
  const noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=420;
  const gain=ctx.createGain();gain.gain.value=.035;
  noise.connect(filter).connect(gain).connect(ctx.destination);noise.start();
  window.pfcCrowdStop=()=>{try{noise.stop();ctx.close();}catch{}};
 }catch{}
}
function renderScene(stage,scene,index){
 stage.innerHTML='';
 const stadium=document.createElement('div');stadium.className='trailer-stadium';
 stadium.innerHTML='<div class="trailer-roof"></div><div class="trailer-crowd"></div><div class="trailer-lights"></div><div class="trailer-pitch"><i class="trailer-line"></i><i class="trailer-circle"></i><i class="trailer-box"></i><i class="trailer-ball"></i></div>';
 const left=makePlayer(scene.left,index%2,'2016/17');left.classList.add('trailer-star','star-'+scene.move);
 const right=makePlayer(scene.right,1-index%2,'2016/17');right.classList.add('trailer-opponent','opp-'+scene.move);
 stadium.append(left,right);
 const ball=stadium.querySelector('.trailer-ball');
 if(scene.move==='overhead')left.dataset.clip='act-shoot-01';
 if(scene.move==='dribble'||scene.move==='feint')left.classList.add('is-running');
 if(scene.move==='save')right.classList.add('keeper-diving');
 if(scene.move==='celebrate')left.classList.add('is-sprinting');
 const caption=document.createElement('div');caption.className='trailer-caption';caption.innerHTML='<small>'+scene.tag+'</small><h2>'+scene.title+'</h2><p>'+scene.line+'</p>';
 const brand=document.createElement('div');brand.className='trailer-brand';brand.innerHTML='<b>PFC<span>27</span></b><small>PIXEL FOOTBALL CAREER</small>';
 stage.append(stadium,caption,brand);
 stadium.dataset.move=scene.move;
 if(scene.move==='overhead'||scene.move==='volley'||scene.move==='freekick')ball.classList.add('ball-flight');
}
export function startPFC27Trailer({force=false}={}){
 if(document.querySelector('.pfc-trailer'))return;
 if(!force&&sessionStorage.getItem('pfc27-trailer-seen'))return;
 sessionStorage.setItem('pfc27-trailer-seen','1');
 const overlay=document.createElement('section');overlay.className='pfc-trailer';overlay.setAttribute('aria-label','PFC27 cinematic intro');
 overlay.innerHTML='<div class="trailer-stage"></div><div class="trailer-progress"><i></i></div><div class="trailer-controls"><button class="trailer-audio">ВКЛЮЧИТЬ ГОЛОС И СТАДИОН</button><button class="trailer-skip">ПРОПУСТИТЬ ×</button></div><div class="trailer-counter">01 / 07</div>';
 document.body.append(overlay);
 const stage=overlay.querySelector('.trailer-stage'),progress=overlay.querySelector('.trailer-progress i'),counter=overlay.querySelector('.trailer-counter');
 let index=0,timer=null,audio=false,closed=false;
 const close=()=>{if(closed)return;closed=true;clearTimeout(timer);window.speechSynthesis?.cancel();window.pfcCrowdStop?.();overlay.classList.add('trailer-out');setTimeout(()=>overlay.remove(),500);};
 const show=()=>{if(closed)return;if(index>=scenes.length){close();return;}const scene=scenes[index];counter.textContent=String(index+1).padStart(2,'0')+' / 07';progress.style.width=((index+1)/scenes.length*100)+'%';renderScene(stage,scene,index);if(audio){if(index===0)crowd();speak(scene.line,scene.voice);}index++;timer=setTimeout(show,3900);};
 overlay.querySelector('.trailer-skip').onclick=close;
 overlay.querySelector('.trailer-audio').onclick=()=>{audio=!audio;window.pfcTrailerVoice=audio;overlay.querySelector('.trailer-audio').textContent=audio?'ГОЛОС И СТАДИОН: ВКЛ':'ВКЛЮЧИТЬ ГОЛОС И СТАДИОН';if(audio){crowd();speak(scenes[Math.max(0,index-1)].line,0);}else{window.speechSynthesis?.cancel();window.pfcCrowdStop?.();}};
 show();
}
