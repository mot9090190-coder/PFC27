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
 const key=String(name).toUpperCase();
 const looks={
  MESSI:{hair:'#29201c',skin:'#c88f6c',shirt:'#b9d7ee',shorts:'#263b77',beard:true,style:'messi'},
  RONALDO:{hair:'#211d1a',skin:'#d7a27d',shirt:'#f2f0e8',shorts:'#e8e6df',beard:false,style:'ronaldo'},
  NEYMAR:{hair:'#d6bd73',skin:'#c88f6c',shirt:'#e6c83d',shorts:'#1d2739',beard:true,style:'neymar'},
  MARTÍNEZ:{hair:'#2b211d',skin:'#c88f6c',shirt:'#d9bd3d',shorts:'#263b77',beard:false,style:'keeper'},
  MBAPPÉ:{hair:'#171717',skin:'#8f5d43',shirt:'#263d91',shorts:'#17264e',beard:false,style:'mbappe'},
  MUANI:{hair:'#211a17',skin:'#9a6549',shirt:'#263d91',shorts:'#17264e',beard:false,style:'muani'}
 };
 const look=looks[key]||{hair:'#211b18',skin:'#c88f6c',shirt:team?'#c93c35':'#eeeae0',shorts:'#27334c',beard:false,style:'generic'};
 const el=document.createElement('div');el.className='manual-legend trailer-player '+(team?'away':'home')+' star-'+(look.style||'generic');el.setAttribute('aria-label',name);
 el.innerHTML='<svg viewBox="0 0 48 88" role="img" aria-label="'+name+' pixel footballer" shape-rendering="crispEdges"><ellipse cx="24" cy="84" rx="15" ry="3" fill="#06120c" opacity=".55"/><path d="M17 56h7v19h-7zM25 56h7v19h-7z" fill="'+look.skin+'"/><path d="M14 73h11v5H10v-3zM25 73h10v5H25z" fill="#17191d"/><path d="M12 30h24l4 25-7 4H15l-7-4z" fill="'+look.shirt+'" stroke="#111820" stroke-width="2"/><path d="M19 31h10v24H19z" fill="#ffffff" opacity=".14"/><path d="M12 35 5 51l5 3 8-13M36 35l7 16-5 3-8-13" fill="'+look.skin+'" stroke="#17191d" stroke-width="2"/><path d="M14 57h10v8H14zM25 57h10v8H25z" fill="'+look.shorts+'" stroke="#111820" stroke-width="2"/><path d="M16 7h17v20H16z" fill="'+look.skin+'" stroke="#17191d" stroke-width="2"/><path d="M14 11V6l5-4h13l5 6v7h-5l-2-4-8 1-3 4z" fill="'+look.hair+'"/>'+(look.beard?'<path d="M16 20h3v4h3v2h7v-2h3v-5h2v9l-5 4H21l-5-4z" fill="'+look.hair+'"/>':'')+(look.style==='neymar'?'<path d="M15 8 18 2h13l5 6-4 2H17z" fill="#e3d18e"/>':'')+'<path d="M20 16h2v2h-2zM29 16h2v2h-2z" fill="#171717"/><path d="M22 22h5" stroke="#603d30" stroke-width="1.5"/></svg>';
 return el;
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
 const left=makePlayer(scene.left,index%2,'2016/17');left.classList.add('trailer-star','move-'+scene.move);
 const right=makePlayer(scene.right,1-index%2,'2016/17');right.classList.add('trailer-opponent','opp-'+scene.move);
 stadium.append(left,right);
 const ball=stadium.querySelector('.trailer-ball');
 if(scene.move==='overhead')left.dataset.clip='act-shoot-01';
 if(scene.move==='dribble'||scene.move==='feint')left.classList.add('is-running');
 if(scene.move==='save')left.classList.add('keeper-diving');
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
