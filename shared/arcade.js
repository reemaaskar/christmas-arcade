// Shared code for every game: settings bar, saved best scores, sound and music, falling snow
// and the end-of-game card.
(function(){
'use strict';

// ---------- saved data ----------
const LS={
  get(k,d){try{const v=localStorage.getItem('xa:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('xa:'+k,JSON.stringify(v))}catch(e){}}
};
const GAMES={
  'sleigh-dash':'Sleigh Dash',
  'reindeer-run':'Reindeer Run',
  'penguin-crossing':'Penguin Crossing',
  'tinsel-turbo':'Tinsel Turbo'
};
const DIFFS={easy:'Easy',normal:'Normal',hard:'Hard'};
const best=(game,diff)=>LS.get('best:'+game+':'+diff,0);
function recordBest(game,diff,score){
  const b=best(game,diff);
  if(score>b){LS.set('best:'+game+':'+diff,score);return true}
  return false;
}

// ---------- sound ----------
const A={ctx:null,master:null,noise:null,muted:LS.get('muted',false)};
function unlock(){
  if(!A.ctx){
    try{
      A.ctx=new(window.AudioContext||window.webkitAudioContext)();
      A.master=A.ctx.createGain();A.master.gain.value=.85;A.master.connect(A.ctx.destination);
      A.noise=A.ctx.createBuffer(1,A.ctx.sampleRate*.3,A.ctx.sampleRate);
      const d=A.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }catch(e){A.ctx=null}
  }
  if(A.ctx&&A.ctx.state!='running')A.ctx.resume().catch(()=>{});
}
for(const ev of['click','pointerup','touchend','keydown'])addEventListener(ev,unlock,true);
const live=()=>A.ctx&&A.ctx.state=='running';
const on=()=>live()&&!A.muted;
const now=()=>A.ctx?A.ctx.currentTime:0;
function tone(f,d,type,v,f2,at){
  if(!on()||!f)return;
  const t=at||A.ctx.currentTime,o=A.ctx.createOscillator(),g=A.ctx.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);
  if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(A.master);o.start(t);o.stop(t+d+.02);
}
function noise(v,d,hp,at){
  if(!on())return;
  const t=at||A.ctx.currentTime,s=A.ctx.createBufferSource(),f=A.ctx.createBiquadFilter(),g=A.ctx.createGain();
  s.buffer=A.noise;f.type='highpass';f.frequency.value=hp||7000;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+(d||.09));
  s.connect(f).connect(g).connect(A.master);s.start(t);s.stop(t+(d||.09)+.02);
}
const seq=(notes,gap,type,v)=>notes.forEach((f,i)=>tone(f,gap*1.3,type,v,0,now()+i*gap));

// A held tone whose pitch and volume can change, for engines.
function hum(type){
  if(!A.ctx)return{set(){},stop(){}};
  const o=A.ctx.createOscillator(),g=A.ctx.createGain(),f=A.ctx.createBiquadFilter();
  o.type=type||'sawtooth';f.type='lowpass';f.frequency.value=900;g.gain.value=0;
  o.connect(f).connect(g).connect(A.master);o.start();
  return{
    set(freq,vol){const t=A.ctx.currentTime;o.frequency.setTargetAtTime(freq,t,.05);g.gain.setTargetAtTime(A.muted?0:vol,t,.05)},
    stop(){try{g.gain.setTargetAtTime(0,A.ctx.currentTime,.05);o.stop(A.ctx.currentTime+.3)}catch(e){}}
  };
}

// ---------- music: traditional public-domain carols as chiptunes ----------
const SEMI={C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2};
function freq(n){
  const m=/^([A-G])([#b]?)(\d)$/.exec(n);if(!m)return 0;
  return 440*2**((SEMI[m[1]]+(m[2]=='#'?1:m[2]=='b'?-1:0)+(m[3]-4)*12)/12);
}
function parse(s){
  let b=0;const ev=[];
  for(const tok of s.trim().split(/\s+/)){const[n,d]=tok.split(':');const dur=+d||1;if(n!='R')ev.push({b,f:freq(n),d:dur});b+=dur}
  return{ev,len:b};
}
const SONGS={
  jingle:{tempo:.24,
    melody:'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4',
    bass:'C3:2 G2:2 C3:2 G2:2 C3:2 G2:2 C3:2 G2:2 F3:2 C3:2 C3:2 G2:2 D3:2 A2:2 G2:2 D3:2 C3:2 G2:2 C3:2 G2:2 C3:2 G2:2 C3:2 G2:2 F3:2 C3:2 C3:2 G2:2 G2:2 D3:2 C3:4'},
  wish:{tempo:.22,
    melody:'D5:1 G5:1 G5:.5 A5:.5 G5:.5 F#5:.5 E5:1 E5:1 E5:1 A5:1 A5:.5 B5:.5 A5:.5 G5:.5 F#5:1 D5:1 D5:1 B5:1 B5:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:2 R:1',
    bass:'R:1 G2:3 C3:3 A2:3 D3:3 B2:3 E3:3 C3:1.5 D3:1.5 G2:3'},
  deck:{tempo:.19,
    melody:'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 D5:1.5 E5:.5 F5:1 D5:1 E5:1.5 F5:.5 G5:1 D5:1 E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2 G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5:1 D5:1 C5:2',
    bass:'C3:2 G2:2 C3:2 G2:2 G2:2 C3:2 G2:2 C3:2 C3:2 G2:2 C3:2 G2:2 G2:2 C3:2 G2:2 C3:2 G2:2 D3:2 C3:2 G2:2 D3:2 A2:2 G2:2 D3:2 C3:2 G2:2 C3:2 G2:2 F3:2 C3:2 G2:2 C3:2'},
  godrest:{tempo:.2,
    melody:'E5:1 E5:1 B5:1 B5:1 A5:1 G5:1 F#5:1 E5:1 D5:1 E5:1 F#5:1 G5:1 A5:1 B5:3 E5:1 E5:1 B5:1 B5:1 A5:1 G5:1 F#5:1 E5:1 D5:1 E5:1 F#5:1 G5:1 A5:1 B5:3 B5:1 C6:1 A5:1 B5:1 C6:1 D6:1 E6:1 B5:1 A5:1 G5:1 E5:1 F#5:1 G5:2 A5:1 B5:1 A5:1 G5:1 F#5:1 E5:1 D5:1 E5:4',
    bass:'E3:4 E3:4 D3:4 E3:2 B2:2 E3:4 E3:4 D3:4 E3:2 B2:2 G2:4 C3:4 A2:2 B2:2 E3:4 C3:4 B2:4 E3:4 E3:4'}
};
function song(name,opts){
  const def=SONGS[name],o=opts||{};
  const tempo=o.tempo||def.tempo,m=parse(def.melody),bs=parse(def.bass||''),len=m.len;
  const ev=[...m.ev.map(e=>({...e,k:'m'})),...bs.ev.filter(e=>e.b<len).map(e=>({...e,k:'b'}))];
  if(o.bells!==false)for(let b=0;b<len;b++)ev.push({b,k:'j',v:b%2?.01:.022});
  ev.sort((a,b)=>a.b-b.b);
  let i=0,loop=0,t0=0,running=false,wob=false,speed=1;
  return{
    reset(){i=0;loop=0;running=false},
    wobble(v){wob=!!v},
    tick(playing){
      if(!live()||!playing){running=false;return}
      const T=tempo/speed;
      if(!running){running=true;t0=A.ctx.currentTime+.05-(ev[i].b+loop*len)*T}
      for(let n=0;n<64;n++){
        const e=ev[i],t=t0+(e.b+loop*len)*T;
        if(t>A.ctx.currentTime+.15)break;
        if(t>=A.ctx.currentTime-.05&&!A.muted){
          if(e.k=='m'){if(wob)tone(e.f/2,e.d*T*.9,'square',.022,e.f*.7,t);else tone(e.f,e.d*T*.85,'square',.028,0,t)}
          else if(e.k=='b')tone(e.f,e.d*T*.9,'triangle',.075,0,t);
          else noise(e.v,.09,7000,t);
        }
        if(++i>=ev.length){i=0;loop++}
      }
    }
  };
}

// ---------- falling snow behind the page ----------
function snow(){
  const c=document.createElement('canvas');c.id='xa-snow';c.setAttribute('aria-hidden','true');
  document.body.prepend(c);
  const g=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr=Math.min(2,devicePixelRatio||1);let fl=[],last=performance.now(),t=0;
  function size(){
    c.width=innerWidth*dpr;c.height=innerHeight*dpr;g.setTransform(dpr,0,0,dpr,0,0);
    fl=Array.from({length:Math.round(innerWidth/7)},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2.2+.6,s:Math.random()*25+15,w:Math.random()*6}));
  }
  function frame(ts){
    const dt=Math.min(.05,(ts-last)/1000);last=ts;t+=dt;
    g.clearRect(0,0,innerWidth,innerHeight);g.fillStyle='rgba(255,255,255,.75)';
    for(const f of fl){
      if(!still){f.y+=f.s*dt;f.x+=Math.sin(t+f.w)*.3;if(f.y>innerHeight+4){f.y=-4;f.x=Math.random()*innerWidth}}
      g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill();
    }
    requestAnimationFrame(frame);
  }
  addEventListener('resize',size);size();requestAnimationFrame(frame);
}

// ---------- strings of fairy lights ----------
// Draws a wire in gentle swags across `el` with chunky bulbs hanging off it. Redraws when resized.
const BULBS=['#ff4f6d','#ffcf4a','#5fe0a2','#5fbcff','#ff9a3c','#c98bff'];
function lights(el,o){
  o=o||{};
  const sag=o.sag||22,gapPx=o.spacing||58,top=8;
  function draw(){
    const w=el.clientWidth;if(!w)return;
    const swags=o.swags||Math.max(1,Math.round(w/(o.swagWidth||300))),sw=w/swags,h=top+sag+36;
    let d='M'+(-4)+' '+top;
    for(let i=0;i<swags;i++)d+=' Q'+(sw*i+sw/2)+' '+(top+sag*2)+' '+(sw*(i+1)+4)+' '+top;
    const n=Math.max(2,Math.round(w/gapPx));let b='';
    for(let k=0;k<n;k++){
      const x=(k+.5)*w/n,i=Math.min(swags-1,Math.floor(x/sw)),t=(x-i*sw)/sw;
      const y=top+4*sag*t*(1-t),slope=Math.atan(4*sag*(1-2*t)/sw)*57.3;
      const c=BULBS[(k+(o.offset||0))%BULBS.length];
      b+='<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+(slope*.6+(k%2?6:-6)).toFixed(1)+')">'+
        '<rect x="-3.5" y="-2" width="7" height="8" rx="1.5" fill="#24473a"/>'+
        '<path class="xa-bulb" style="color:'+c+';animation-delay:-'+(Math.random()*3).toFixed(2)+'s" d="M0 5C-8 9-9 21 0 28C9 21 8 9 0 5Z" fill="currentColor"/>'+
        '<ellipse cx="-2.5" cy="13" rx="1.6" ry="3.5" fill="#fff" opacity=".6"/></g>';
    }
    el.innerHTML='<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true" style="display:block;overflow:visible"><path d="'+d+'" fill="none" stroke="#173b2c" stroke-width="2.5"/>'+b+'</svg>';
  }
  new ResizeObserver(draw).observe(el);draw();
}

// ---------- fit the game to any screen ----------
// Touch buttons appear on every touch screen (phones, foldables, tablets), not only narrow ones.
// The board is sized so the board and its buttons fit on screen together. On wide or landscape
// touch screens, such as an unfolded foldable, the buttons sit beside the board.
const root=document.documentElement;
const isTouch=()=>navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches;
if(isTouch())root.classList.add('touch');
function fitStage(){
  const board=document.querySelector('.board');if(!board)return;
  const pad=document.querySelector('.pad');
  let stage=board.parentElement;
  if(!stage.classList.contains('stage')){stage=document.createElement('div');stage.className='stage';board.before(stage);stage.append(board);if(pad)stage.append(pad)}
  const cv=board.querySelector('canvas'),ar=cv.width/cv.height||1;
  const touch=root.classList.contains('touch');
  const vh=(window.visualViewport?visualViewport.height:innerHeight),vw=document.documentElement.clientWidth;
  const side=touch&&!!pad&&vw>vh*1.15;
  stage.classList.toggle('side',side);
  const padH=touch&&!side&&pad?pad.offsetHeight+18:0;
  const padW=side?pad.offsetWidth+18:0;
  const availH=vh-padH-(touch?20:130);
  const availW=Math.min(stage.parentElement.clientWidth,vw-24)-padW;
  board.style.width=Math.max(240,Math.min(availW,availH*ar+24))+'px';
  return stage;
}
function fitUI(){
  let t=0;const go=()=>{cancelAnimationFrame(t);t=requestAnimationFrame(fitStage)};
  addEventListener('resize',go);addEventListener('orientationchange',go);
  if(window.visualViewport)visualViewport.addEventListener('resize',go);
  addEventListener('touchstart',()=>{if(!root.classList.contains('touch')){root.classList.add('touch');go()}},{passive:true});
  fitStage();
  // On touch screens, starting a game scrolls so the whole board and its buttons are in view.
  const board=document.querySelector('.board');
  if(board)board.addEventListener('pointerdown',()=>{if(root.classList.contains('touch')){const st=board.parentElement;const r=st.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)st.scrollIntoView({block:'center',behavior:'smooth'})}});
}

// ---------- settings bar ----------
let GAME=null;
const settings={difficulty:'normal',players:1};
function setup(o){
  GAME=o;
  const saved=LS.get('settings:'+o.id,{});
  settings.difficulty=DIFFS[saved.difficulty]?saved.difficulty:'normal';
  settings.players=o.twoPlayer&&saved.players==2?2:1;
  const bar=document.createElement('nav');bar.className='xa-top';
  bar.innerHTML='<a class="back" href="../../">Back to the arcade</a><h1></h1><div class="xa-ctrl">'+
    '<select id="xa-diff" aria-label="Difficulty"><option value="easy">Easy</option><option value="normal">Normal</option><option value="hard">Hard</option></select>'+
    (o.twoPlayer?'<select id="xa-players" aria-label="Players"><option value="1">1 player</option><option value="2"></option></select>':'')+
    '<button id="xa-sound" aria-pressed="false"></button></div>';
  bar.querySelector('h1').textContent=o.title;
  if(o.twoPlayer)bar.querySelector('#xa-players option[value="2"]').textContent=o.twoPlayer;
  document.body.prepend(bar);
  const strand=document.createElement('div');strand.className='xa-lights';document.body.prepend(strand);lights(strand,{sag:16,spacing:54,swagWidth:240});
  snow();
  fitUI();
  const d=bar.querySelector('#xa-diff'),p=bar.querySelector('#xa-players'),s=bar.querySelector('#xa-sound');
  d.value=settings.difficulty;if(p)p.value=settings.players;
  const save=()=>LS.set('settings:'+o.id,{difficulty:settings.difficulty,players:settings.players});
  d.addEventListener('change',()=>{settings.difficulty=d.value;save();d.blur();o.onChange&&o.onChange()});
  if(p)p.addEventListener('change',()=>{settings.players=+p.value;save();p.blur();o.onChange&&o.onChange()});
  const paint=()=>{s.textContent=A.muted?'Sound off':'Sound on';s.setAttribute('aria-pressed',A.muted)};
  s.addEventListener('click',()=>{A.muted=!A.muted;LS.set('muted',A.muted);paint();s.blur()});
  paint();
  return settings;
}

// ---------- end-of-game card ----------
let modal=null;
function closeModal(){if(modal){modal.remove();modal=null}}
// results: [{label, score}]
function gameOver(o){
  closeModal();
  const diff=settings.difficulty,game=GAME.id;
  const topScore=Math.max(...o.results.map(r=>r.score));
  const prevBest=best(game,diff),isNew=recordBest(game,diff,topScore);
  modal=document.createElement('div');modal.className='xa-modal';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
  const card=document.createElement('div');card.className='xa-card';modal.append(card);
  const h=document.createElement('h2');h.textContent=o.heading||'Game over';card.append(h);
  if(o.text){const p=document.createElement('p');p.className='xa-note';p.textContent=o.text;card.append(p)}
  for(const r of o.results){
    const row=document.createElement('div');row.className='xa-row';
    const who=document.createElement('span');who.textContent=r.label;
    const sc=document.createElement('b');sc.textContent=r.score;
    row.append(who,sc);card.append(row);
  }
  const bp=document.createElement('p');bp.className='xa-note';
  if(isNew){const s=document.createElement('span');s.className='xa-new';s.textContent='New best score on '+DIFFS[diff]+'!';bp.append(s)}
  else bp.textContent='Best score on '+DIFFS[diff]+' on this device: '+prevBest;
  card.append(bp);
  const act=document.createElement('div');act.className='xa-actions';
  const again=document.createElement('button');again.className='primary';again.textContent=o.againLabel||'Play again';
  const back=document.createElement('a');back.className='btn';back.href='../../';back.textContent='Back to the arcade';
  act.append(again,back);card.append(act);
  again.addEventListener('click',()=>{closeModal();o.onAgain&&o.onAgain()});
  document.body.append(modal);
  setTimeout(()=>again.focus(),50);
}

window.Arcade={LS,GAMES,DIFFS,best,recordBest,settings,setup,gameOver,closeModal,
  get modalOpen(){return!!modal},
  sound:{unlock,tone,noise,seq,hum,now,get on(){return on()},get live(){return live()},get muted(){return A.muted}},
  song,snow,lights};
})();
