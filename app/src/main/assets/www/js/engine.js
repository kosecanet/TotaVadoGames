"use strict";
/* ===== Motor común de TotaVado Games ===== */
const $=s=>document.querySelector(s);
const cv=$('#cv'),ctx=cv.getContext('2d');
let W=innerWidth,H=innerHeight,DPR=1;
// Jugador 0 = AZUL (abajo) · Jugador 1 = ROJO (arriba)
const BLUE='#3f8fd2',RED='#ea7a62',COL=[BLUE,RED],NAMES=['AZUL','ROJO'];
const DARK=['#1d3d5c','#5c2a24'],LIGHT=['#9ccbef','#f7b4a5'];const INK='#1c1c24';
const FONT='Lilita,system-ui,Roboto,sans-serif';
let tipT=0,G=null,ended=false,paused=false,cdT=0,last=0,gen=0,wins=[0,0],champ=null;
const persist={};

function load(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
const SET=load('tv_set',{snd:true,vib:true});
let TOT=load('tv_tot',[0,0]);

/* ---------- utilidades ---------- */
const clamp=(v,a,b)=>v<a?a:v>b?b:v, rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const sideOf=y=>y>H/2?0:1;
const local=(p,x,y)=>p==0?{x,y}:{x:W-x,y:H-y};
const inR=(q,x,y,w,h)=>q.x>=x&&q.x<=x+w&&q.y>=y&&q.y<=y+h;
function inHalf(p,fn){ctx.save();if(p==1){ctx.translate(W,H);ctx.rotate(Math.PI);}fn();ctx.restore();}
let _dc=null;
function dotCanvas(){if(_dc)return _dc;const c=document.createElement('canvas');c.width=c.height=36;const g=c.getContext('2d');g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.arc(9,9,3,0,7);g.arc(27,27,3,0,7);g.fill();return _dc=c;}
try{Object.defineProperty(CanvasRenderingContext2D.prototype,'shadowBlur',{get(){return 0},set(v){}});}catch(e){}
const _fr=CanvasRenderingContext2D.prototype.fillRect;
const _bgc=new Map();
function bgGrad(x,y,w,h,c,vig){const rgb=rgbOf(c);if(!rgb){_fr.call(ctx,x,y,w,h);return;}
  const key=c+'|'+w+'|'+h+'|'+(vig?1:0)+'|'+DPR;let cc=_bgc.get(key);
  if(!cc){if(_bgc.size>12)_bgc.clear();cc=document.createElement('canvas');cc.width=Math.max(1,Math.round(w*DPR));cc.height=Math.max(1,Math.round(h*DPR));const g=cc.getContext('2d');g.scale(DPR,DPR);
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,mx(c,1,.1));gr.addColorStop(1,mx(c,0,.14));g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle=g.createPattern(dotCanvas(),'repeat');g.fillRect(0,0,w,h);
    if(vig){const lum=rgb[0]*.3+rgb[1]*.59+rgb[2]*.11,va=lum>170?.1:.3;const v=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${va})`);g.fillStyle=v;g.fillRect(0,0,w,h);}
    _bgc.set(key,cc);}
  ctx.drawImage(cc,x,y,w,h);}
let _inBg=false;
CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){
  if(!_inBg&&typeof this.fillStyle==='string'&&x===0&&y===0&&w>=W-1&&h>=H-1&&this===ctx&&this.globalAlpha===1&&rgbOf(this.fillStyle)){_inBg=true;const c=this.fillStyle;bgGrad(0,0,w,h,c,true);this.fillStyle=c;_inBg=false;return;}
  return _fr.call(this,x,y,w,h);};
function halves(a,b){bgGrad(0,0,W,H/2,b||DARK[1],false);bgGrad(0,H/2,W,H-H/2,a||DARK[0],false);}
function rrect(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);}
const _rc=new Map(),_mc=new Map();
function rgbOf(c){let v=_rc.get(c);if(v!==undefined)return v;v=null;if(typeof c==='string'){let m;if(c[0]==='#'){let h=c.slice(1);if(h.length===3)h=h.split('').map(x=>x+x).join('');if(h.length===6)v=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}else if((m=/^rgb\(\s*(\d+)\D+(\d+)\D+(\d+)\s*\)$/.exec(c)))v=[+m[1],+m[2],+m[3]];}_rc.set(c,v);return v;}
function mx(c,t,k){const key=c+'|'+t+'|'+k;let v=_mc.get(key);if(v)return v;const a=rgbOf(c);if(!a)return c;const b=t?255:0;v=`rgb(${a[0]+(b-a[0])*k|0},${a[1]+(b-a[1])*k|0},${a[2]+(b-a[2])*k|0})`;_mc.set(key,v);return v;}
const _sp=new Map();
function sphere(c,r){const R=Math.round(r),key=c+'|'+R+'|'+DPR;let s=_sp.get(key);if(s)return s;if(_sp.size>300)_sp.clear();
  const pad=Math.ceil(R*.25)+2,sz=(R+pad)*2;s=document.createElement('canvas');s.width=s.height=Math.ceil(sz*DPR);const g=s.getContext('2d');g.scale(DPR,DPR);const o=R+pad;
  if(R<=48){g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(o+R*.05,o+R*.17,R,R*.96,0,0,7);g.fill();}
  const gr=g.createRadialGradient(o-R*.34,o-R*.4,R*.08,o,o,R);gr.addColorStop(0,mx(c,1,.42));gr.addColorStop(.5,c);gr.addColorStop(1,mx(c,0,.3));
  g.beginPath();g.arc(o,o,R,0,7);g.fillStyle=gr;g.fill();
  if(R>=13){g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(o-R*.33,o-R*.44,R*.2,R*.12,-.65,0,7);g.fill();}
  s={cv:s,o:o,sz:sz};_sp.set(key,s);return s;}
function circle(x,y,r,c){r=Math.max(0,r);const rgb=(r>=9&&r<=70)?rgbOf(c):null;
  if(rgb&&(rgb[0]*.3+rgb[1]*.59+rgb[2]*.11)>70){const R=Math.round(r),s=sphere(c,R),k=r/R;ctx.drawImage(s.cv,x-s.o*k,y-s.o*k,s.sz*k,s.sz*k);return;}
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill();}
function ring(x,y,r,c,lw){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=lw||3;ctx.stroke();}
function T(s,x,y,size,color,align){ctx.font=`${size}px ${FONT}`;ctx.fillStyle=color;ctx.textAlign=align||'center';ctx.textBaseline='middle';ctx.fillText(s,x,y);}
function TS(s,x,y,size,color){ctx.font=`${size}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size*.16);ctx.strokeStyle='rgba(20,20,40,.55)';ctx.strokeText(s,x,y+size*.05);ctx.fillStyle=color;ctx.fillText(s,x,y);}
function E(s,x,y,size,rot){ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);ctx.font=`${size}px system-ui,"Noto Color Emoji",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,0,size*.05);ctx.restore();}
function TP(p,s,y,size,color){inHalf(p,()=>TS(s,W/2,y,size,color));}
function btn(x,y,w,h,label,bg,fg,size){const rr=Math.min(18,h/3);ctx.fillStyle='rgba(0,0,0,.3)';rrect(x,y+4,w,h,rr);ctx.fill();ctx.fillStyle=bg;rrect(x,y,w,h,rr);ctx.fill();ctx.fillStyle='rgba(255,255,255,.2)';rrect(x+3,y+3,w-6,h*.42,Math.max(4,rr-3));ctx.fill();T(label,x+w/2,y+h/2+1,size||Math.min(28,h*.45),fg||'#fff');}
function turnLabels(turn,y,on,off){for(let p=0;p<2;p++)TP(p,turn==p?on:(off||'Espera...'),y,turn==p?28:19,turn==p?'#fff':'rgba(255,255,255,.45)');}
let hudScore=null;function scoreSide(sc){hudScore=sc;}
/* Marcador tipo pastilla (izquierda, centro) como en el original */
function drawHud(){let sc=hudScore||(G.score&&G.score())||null;if(G.def.solo)return;if(!sc)sc=wins;const h=96,w=34,y=H/2-h/2;
  ctx.fillStyle='rgba(0,0,0,.25)';rrect(-10,y+4,w+10,h,17);ctx.fill();ctx.fillStyle='#fff';rrect(-10,y,w+10,h,17);ctx.fill();
  ctx.save();ctx.translate(w/2-2,H/2-24);ctx.rotate(Math.PI);T(String(sc[1]),0,0,24,RED);ctx.restore();circle(w/2-2,H/2,3.5,INK);T(String(sc[0]),w/2-2,H/2+24,24,BLUE);}
/* Mascota con bocadillo de ayuda al empezar cada juego */
function mascot(x,y,r){circle(x,y+3,r,'rgba(0,0,0,.25)');circle(x,y,r,'#fff');ring(x,y,r,INK,3);circle(x,y-r*.1,r*.62,'#d7261e');circle(x,y-r*.1,r*.48,'#1f4ea1');ctx.save();ctx.translate(x,y-r*.1);ctx.rotate(-.785);ctx.fillStyle='#d7261e';ctx.fillRect(-r*.07,-r*.48,r*.14,r*.96);ctx.restore();
  circle(x-r*.22,y-r*.15,r*.13,'#fff');circle(x+r*.22,y-r*.15,r*.13,'#fff');circle(x-r*.2,y-r*.13,r*.06,INK);circle(x+r*.24,y-r*.13,r*.06,INK);ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y+r*.55,r*.18,.2,Math.PI-.2);ctx.stroke();}
function wrapText(s,maxW,size){ctx.font=`${size}px ${FONT}`;const words=s.split(' '),lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;}if(cur)lines.push(cur);return lines;}
function bubble(txt,y){const size=19,lines=wrapText(txt,W*.56,size),bh=lines.length*size*1.15+18,bw=W*.64,bx=W*.3,by=y-bh/2;mascot(W*.15,y,28);
  ctx.fillStyle=INK;rrect(bx-3,by-3,bw+6,bh+6,18);ctx.fill();ctx.fillStyle='#fff';rrect(bx,by,bw,bh,16);ctx.fill();ctx.beginPath();ctx.moveTo(bx,y-8);ctx.lineTo(bx-14,y);ctx.lineTo(bx,y+8);ctx.fill();
  lines.forEach((l,i)=>T(l,bx+bw/2,by+9+size*.58+i*size*1.15,size,INK));}
function later(fn,ms){const g=gen;setTimeout(()=>{if(g===gen&&!ended)fn();},ms);}
let AC=null;
function beep(f=440,d=.08,type='square',v=.05){if(!SET.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d+.02);}catch(e){}}
function buzz(ms){if(!SET.vib)return;try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}}

/* Joysticks virtuales: uno por jugador en su mitad */
function Joys(R){R=R||60;const j=[null,null];return{j,
  down(id,x,y){const p=sideOf(y);if(!j[p])j[p]={id,ax:x,ay:y,x,y};},
  move(id,x,y){for(const k of j)if(k&&k.id===id){k.x=x;k.y=y;}},
  up(id){for(let p=0;p<2;p++)if(j[p]&&j[p].id===id)j[p]=null;},
  vec(p){const k=j[p];if(!k)return{x:0,y:0};let dx=k.x-k.ax,dy=k.y-k.ay;const l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l;}return{x:dx/R,y:dy/R};},
  draw(){j.forEach((k,p)=>{if(!k)return;ring(k.ax,k.ay,R,'rgba(255,255,255,.5)',3);const v=this.vec(p);circle(k.ax+v.x*R,k.ay+v.y*R,22,COL[p]);ring(k.ax+v.x*R,k.ay+v.y*R,22,'#fff',2);});}};}

/* Física de discos (billar, chapas, sumo...) */
function collide(a,b,e){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),md=a.r+b.r;if(d>=md||d===0)return false;
  const nx=dx/d,ny=dy/d,ma=a.m||1,mb=b.m||1,ov=md-d;a.x-=nx*ov*mb/(ma+mb);a.y-=ny*ov*mb/(ma+mb);b.x+=nx*ov*ma/(ma+mb);b.y+=ny*ov*ma/(ma+mb);
  const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv>=0)return false;const imp=-(1+e)*rv/(1/ma+1/mb);a.vx-=imp/ma*nx;a.vy-=imp/ma*ny;b.vx+=imp/mb*nx;b.vy+=imp/mb*ny;
  const hv=-rv;if(hv>260)beep(110+Math.min(80,hv/8),.05,'sine',.07);if(hv>160){spark(a.x+nx*a.r,a.y+ny*a.r,'#fff3a0',Math.min(10,3+hv/120|0),hv);if(hv>520)shake(Math.min(5,hv/220));}return Math.abs(rv);}
function moveDiscs(ds,dt,fr){for(const d of ds){if(d.gone)continue;d.x+=d.vx*dt;d.y+=d.vy*dt;const f=Math.pow(fr,dt);d.vx*=f;d.vy*=f;if(d.vx*d.vx+d.vy*d.vy<36){d.vx=0;d.vy=0;}}}
function collideAll(ds,e){let hit=0;for(let i=0;i<ds.length;i++)for(let k=i+1;k<ds.length;k++){if(ds[i].gone||ds[k].gone)continue;const h=collide(ds[i],ds[k],e);if(h)hit=Math.max(hit,h);}return hit;}
function bounceBox(d,x0,y0,x1,y1,e){let h=false;if(d.x<x0+d.r){d.x=x0+d.r;d.vx=Math.abs(d.vx)*e;h=true;}if(d.x>x1-d.r){d.x=x1-d.r;d.vx=-Math.abs(d.vx)*e;h=true;}
  if(d.y<y0+d.r){d.y=y0+d.r;d.vy=Math.abs(d.vy)*e;h=true;}if(d.y>y1-d.r){d.y=y1-d.r;d.vy=-Math.abs(d.vy)*e;h=true;}return h;}
const allStill=ds=>ds.every(d=>d.gone||(d.vx===0&&d.vy===0));

/* ---------- efectos: chispas, confeti, sacudida ---------- */
const fcv=document.getElementById('fxcv'),fctx=fcv.getContext('2d');let FX=[],shk=0,fxDirty=false,goT=0;
function spark(x,y,c,n,sp){for(let i=0;i<n;i++){const a=rnd(0,6.283),v=rnd(.3,1)*(sp||220);FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,r:rnd(2,4.5),c:c||'#fff3a0',l:rnd(.25,.55),t:0,g:380,k:0});}}
function puff(x,y,c,n){for(let i=0;i<(n||6);i++){const a=rnd(0,6.283),v=rnd(20,90);FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:rnd(5,11),c:c||'rgba(255,255,255,.6)',l:rnd(.35,.7),t:0,g:0,k:1});}}
function confetti(w){const cols=w==0?[BLUE,'#9ccbef','#fff','#ffd54a','#7CFC9A']:w==1?[RED,'#f7b4a5','#fff','#ffd54a','#7CFC9A']:['#ffd54a','#fff','#7CFC9A','#ff7aa8','#6fc3ff'];
  for(let i=0;i<110;i++)FX.push({x:rnd(0,W),y:rnd(-H*.5,-10),vx:rnd(-40,40),vy:rnd(120,300),r:rnd(4,8),c:pick(cols),l:rnd(2.2,3.6),t:0,g:20,k:2,rot:rnd(0,6),vr:rnd(-8,8)});}
function ripple(x,y){FX.push({x,y,vx:0,vy:0,r:10,c:'#fff',l:.35,t:0,g:0,k:3});}
function shake(n){shk=Math.max(shk,n);}
function fxStep(dt){if(!FX.length){if(fxDirty){fctx.clearRect(0,0,W,H);fxDirty=false;}return;}
  if(fcv.width!==cv.width||fcv.height!==cv.height){fcv.width=cv.width;fcv.height=cv.height;}
  fctx.setTransform(DPR,0,0,DPR,0,0);fctx.clearRect(0,0,W,H);fxDirty=true;
  for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t>=f.l||f.y>H+30){FX.splice(i,1);continue;}f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;const a=1-f.t/f.l;
    if(f.k==2){f.rot+=f.vr*dt;f.vx+=Math.sin(f.t*5+f.x)*30*dt;fctx.save();fctx.translate(f.x,f.y);fctx.rotate(f.rot);fctx.globalAlpha=Math.min(1,a*2);fctx.fillStyle=f.c;fctx.fillRect(-f.r,-f.r*.5,f.r*2,f.r);fctx.restore();}
    else if(f.k==3){fctx.globalAlpha=a*.6;fctx.strokeStyle=f.c;fctx.lineWidth=3;fctx.beginPath();fctx.arc(f.x,f.y,f.r+(1-a)*34,0,7);fctx.stroke();}
    else if(f.k==1){fctx.globalAlpha=a*.7;fctx.fillStyle=f.c;fctx.beginPath();fctx.arc(f.x,f.y,f.r*(1+(1-a)),0,7);fctx.fill();}
    else{fctx.globalAlpha=a;fctx.fillStyle=f.c;fctx.beginPath();fctx.arc(f.x,f.y,f.r*a+.5,0,7);fctx.fill();}}
  fctx.globalAlpha=1;if(FX.length>400)FX.splice(0,FX.length-400);}

/* ---------- registro de juegos ---------- */
const GAMES=[];
// def(id, nombre, emoji, color, fábrica, opciones{cd:false para juegos por turnos})
function redef(id,make,opts){const g=GAMES.find(x=>x.id==id);Object.assign(g,{make},opts||{});}
function def(id,name,emoji,color,make,opts){GAMES.push(Object.assign({id,name,emoji,color,make,cd:true},opts||{}));}

/* ---------- bucle principal ---------- */
function resize(){DPR=window.devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);if(G&&G.resize)G.resize();}
addEventListener('resize',resize);

function start(id){
  const d=GAMES.find(g=>g.id==id);gen++;
  $('#menu').style.display='none';$('#over').style.display='none';$('#conf').style.display='none';$('#game').style.display='block';
  resize();G=d.make();G.def=d;ended=false;paused=false;cdT=d.cd?3:0;tipT=d.cd?3.2:3.5;ptrs.clear();G.init&&G.init();
}
function toMenu(){gen++;G=null;champ=null;FX.length=0;fctx.clearRect(0,0,fcv.width,fcv.height);fxDirty=false;$('#game').style.display='none';$('#over').style.display='none';$('#conf').style.display='none';$('#menu').style.display='flex';refreshScores();}

function loop(t){
  requestAnimationFrame(loop);const dt=Math.min(.033,Math.max(0,(t-last)/1000));last=t;if(!G)return;
  if(!paused&&!ended){if(cdT>0){const b=Math.ceil(cdT);cdT-=dt;if(cdT<=0)beep(990,.18,'square',.06);else if(Math.ceil(cdT)<b)beep(520,.08,'square',.05);}else G.update&&G.update(dt);}
  hudScore=null;ctx.save();if(shk>0.2){ctx.translate(rnd(-shk,shk),rnd(-shk,shk));shk=Math.max(0,shk-dt*30);}else shk=0;G.draw();ctx.restore();ctx.save();drawHud();ctx.restore();if(!paused&&!ended)tipT-=dt;
  if(cdT>0&&!ended){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(0,0,W,H);const n=String(Math.ceil(cdT)),np=G.def.solo?1:2,fr=cdT-Math.floor(cdT),sz=70+fr*60;goT=.7;for(let p=0;p<np;p++)inHalf(p,()=>{ctx.globalAlpha=.35+fr*.65;TS(n,W/2,H*.62,sz,'#fff');ctx.globalAlpha=1;});}
  else if(goT>0&&!ended&&!paused){goT-=dt;const np=G.def.solo?1:2,k=goT/.7;if(G.def.cd)for(let p=0;p<np;p++)inHalf(p,()=>{ctx.globalAlpha=Math.min(1,k*2);TS('¡YA!',W/2,H*.62,70+(1-k)*40,'#7CFC9A');ctx.globalAlpha=1;});}
  fxStep(dt);
  if(tipT>0&&G.def.help&&!ended){const np=G.def.solo?1:2;ctx.save();ctx.globalAlpha=Math.min(1,tipT*2);for(let p=0;p<np;p++)inHalf(p,()=>bubble(G.def.help,G.def.solo?H*.5:H*.8));ctx.restore();}
}
requestAnimationFrame(loop);

const ptrs=new Set(),pinfo=new Map();
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(G&&!ended)ripple(e.clientX,e.clientY);try{cv.setPointerCapture(e.pointerId);}catch(_){}ptrs.add(e.pointerId);pinfo.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now()});if(G&&!paused&&!ended&&G.down)G.down(e.pointerId,e.clientX,e.clientY,cdT<=0);});
cv.addEventListener('pointermove',e=>{if(G&&!paused&&!ended&&G.move&&ptrs.has(e.pointerId))G.move(e.pointerId,e.clientX,e.clientY);});
const upH=e=>{ptrs.delete(e.pointerId);const i=pinfo.get(e.pointerId)||{x:e.clientX,y:e.clientY,t:performance.now()};pinfo.delete(e.pointerId);
  if(G&&G.up&&!paused&&!ended)G.up(e.pointerId,e.clientX,e.clientY,{sx:i.x,sy:i.y,dx:e.clientX-i.x,dy:e.clientY-i.y,ms:performance.now()-i.t});};
cv.addEventListener('pointerup',upH);cv.addEventListener('pointercancel',upH);
document.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- final de partida y torneo ---------- */
let ovActions=[];
function halfHTML(title,color,sub,sc,btns){return `<div class="res" style="color:${color}">${title}</div>${sub?`<div class="msg">${sub}</div>`:''}<div class="sc">${sc}</div><div class="btns">${btns.map((b,i)=>`<button data-a="${i}" class="${i?'alt':''}">${b.t}</button>`).join('')}</div>`;}
function showOver(w,msg,sc,btns,titles){
  ovActions=btns;
  const t=p=>titles?titles[p]:(w<0?'¡Empate!':w==p?'¡HAS GANADO!':'Has perdido');
  const c=w<0?'#fff':COL[w];
  $('#ovBot').innerHTML=halfHTML(t(0),c,msg,sc,btns);$('#ovTop').innerHTML=halfHTML(t(1),c,msg,sc,btns);
  $('#over').style.display='flex';
}
$('#over').addEventListener('click',e=>{const b=e.target.closest('button');if(b)ovActions[+b.dataset.a].fn();});

function endRound(w,msg){
  if(ended||!G)return;ended=true;if(w>=0)confetti(w);shake(5);buzz([60,40,60]);beep(w<0?400:784,.3,'triangle',.08);
  if(w>=0){TOT[w]++;save('tv_tot',TOT);}
  if(champ){if(w>=0)champ.pts[w]++;const lastOne=champ.idx>=champ.list.length-1;
    const sc=`Torneo: Azul ${champ.pts[0]} – ${champ.pts[1]} Rojo · ${champ.idx+1}/${champ.list.length}`;
    setTimeout(()=>showOver(w,msg,sc,[{t:lastOne?'🏆 Ver campeón':'Siguiente ▶',fn:lastOne?champEnd:()=>{champ.idx++;start(champ.list[champ.idx]);}},{t:'Menú',fn:toMenu}]),500);
  }else{if(w>=0)wins[w]++;
    setTimeout(()=>showOver(w,msg,`Azul ${wins[0]} – ${wins[1]} Rojo`,[{t:'Revancha',fn:()=>start(G.def.id)},{t:'Menú',fn:toMenu}]),500);}
}
function champStart(){const ids=shuffle(GAMES.filter(g=>!g.solo&&(!window.ageOK||ageOK(g))).map(g=>g.id)).slice(0,5);champ={list:ids,idx:0,pts:[0,0]};start(ids[0]);}
function champEnd(){const p=champ.pts,w=p[0]==p[1]?-1:p[0]>p[1]?0:1;
  const titles=w<0?['🤝 ¡Empate!','🤝 ¡Empate!']:[w==0?'🏆 ¡CAMPEÓN!':'Rojo es el campeón',w==1?'🏆 ¡CAMPEÓN!':'Azul es el campeón'];
  showOver(w,'Final del torneo',`Azul ${p[0]} – ${p[1]} Rojo`,[{t:'Otro torneo',fn:champStart},{t:'Menú',fn:toMenu}],titles);}
function refreshScores(){$('#scB').textContent=TOT[0];$('#scR').textContent=TOT[1];}

/* Juegos de 1 jugador */
function endSolo(ok,msg){if(ended||!G)return;ended=true;if(ok)confetti(0);beep(ok?784:200,.3,'triangle',.08);buzz(ok?[40,40,40]:120);
  setTimeout(()=>{ovActions=[{t:ok?'Siguiente':'Otra vez',fn:()=>start(G.def.id)},{t:'Menú',fn:toMenu}];$('#ovTop').innerHTML='';
    $('#ovBot').innerHTML=halfHTML(ok?'¡Conseguido!':'¡Fin de la partida!',ok?'#7CFC9A':'#fff',msg,'',ovActions);$('#over').style.display='flex';},500);}
/* Utilidades geométricas y aleatorio con semilla (para que las dos mitades vean lo mismo) */
function segPt(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,l2=vx*vx+vy*vy||1;let t=((px-ax)*vx+(py-ay)*vy)/l2;t=clamp(t,0,1);const cx=ax+vx*t,cy=ay+vy*t;return{d:Math.hypot(px-cx,py-cy),x:cx,y:cy,t};}
function seeded(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function swipeDir(i){if(Math.hypot(i.dx,i.dy)<25)return null;return Math.abs(i.dx)>Math.abs(i.dy)?(i.dx>0?'R':'L'):(i.dy>0?'D':'U');}
function carTop(x,y,a,col,s){s=s||1;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);
  ctx.fillStyle='rgba(0,0,0,.28)';rrect(-26,-13,58,36,12);ctx.fill();
  ctx.fillStyle='#15151a';rrect(-21,-22,13,9,3);ctx.fill();rrect(-21,13,13,9,3);ctx.fill();rrect(11,-22,13,9,3);ctx.fill();rrect(11,13,13,9,3);ctx.fill();
  const g=ctx.createLinearGradient(0,-18,0,18);g.addColorStop(0,mx(col,1,.32));g.addColorStop(.5,col);g.addColorStop(1,mx(col,0,.3));ctx.fillStyle=g;rrect(-28,-17,56,34,11);ctx.fill();
  ctx.fillStyle='rgba(20,30,50,.78)';rrect(-8,-12,22,24,6);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';rrect(-5,-10,8,9,3);ctx.fill();
  ctx.fillStyle='#ffe98a';ctx.fillRect(24,-14,4,7);ctx.fillRect(24,7,4,7);ctx.fillStyle='#ff4d4d';ctx.fillRect(-28,-14,3,7);ctx.fillRect(-28,7,3,7);ctx.restore();}
function bar(x,y,w,h,f,c){ctx.fillStyle='rgba(0,0,0,.35)';rrect(x,y,w,h,h/2);ctx.fill();ctx.fillStyle=c;rrect(x,y,Math.max(h,w*clamp(f,0,1)),h,h/2);ctx.fill();}
function hearts(n,x,y,s){for(let i=0;i<n;i++)E('❤️',x+i*s*1.1,y,s);}
