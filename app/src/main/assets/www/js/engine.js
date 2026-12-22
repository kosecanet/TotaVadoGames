"use strict";
/* ===== Motor común de TotaVado Games ===== */
const $=s=>document.querySelector(s);
const cv=$('#cv'),mctx=cv.getContext('2d',{alpha:false});let ctx=mctx;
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
/* ---------- dibujos en caché: todo lo que no cambia se pinta una sola vez ---------- */
const SPR=new Map();let sprPx=0;const SPRMAX=15e6;
function sprClear(){SPR.clear();sprPx=0;}
function spr(key,w,h,fn){let s=SPR.get(key);if(s)return s;
  const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*DPR));c.height=Math.max(1,Math.ceil(h*DPR));const px=c.width*c.height;
  if(sprPx+px>SPRMAX)for(const[k,o]of SPR){if(sprPx+px<=SPRMAX*.6)break;SPR.delete(k);sprPx-=o.px;}
  const g=c.getContext('2d');g.scale(DPR,DPR);const old=ctx;ctx=g;try{fn();}finally{ctx=old;}
  s={cv:c,w:c.width/DPR,h:c.height/DPR,px};SPR.set(key,s);sprPx+=px;return s;}
// Escenario fijo a pantalla completa (se pinta una vez por partida)
function still(key,fn){const s=spr('L'+(G?G.def.id:'')+key+W+'x'+H+'@'+DPR,W,H,fn);ctx.drawImage(s.cv,0,0,s.w,s.h);}
// Resplandor barato
function glow(x,y,r,c,a){const s=spr('g'+c,96,96,()=>{const v=rgbOf(c)||[255,255,255],g=ctx.createRadialGradient(48,48,2,48,48,48),q=`rgba(${v[0]},${v[1]},${v[2]},`;g.addColorStop(0,q+'.85)');g.addColorStop(.4,q+'.35)');g.addColorStop(1,q+'0)');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);});
  const o=ctx.globalAlpha;ctx.globalAlpha=o*(a==null?1:a);ctx.drawImage(s.cv,x-r,y-r,r*2,r*2);ctx.globalAlpha=o;}
let _dc=null;
function dotCanvas(){if(_dc)return _dc;const c=document.createElement('canvas');c.width=c.height=44;const g=c.getContext('2d');g.fillStyle='rgba(255,255,255,.045)';g.beginPath();g.arc(11,11,4,0,7);g.arc(33,33,4,0,7);g.fill();return _dc=c;}
const _fr=CanvasRenderingContext2D.prototype.fillRect;
function paintBg(w,h,c,vig){const rgb=rgbOf(c);const gr=ctx.createLinearGradient(0,0,0,h);gr.addColorStop(0,mx(c,1,.12));gr.addColorStop(1,mx(c,0,.14));ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);ctx.fillStyle=ctx.createPattern(dotCanvas(),'repeat');ctx.fillRect(0,0,w,h);
  if(vig){const lum=rgb[0]*.3+rgb[1]*.59+rgb[2]*.11,va=lum>170?.08:.26;const v=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${va})`);ctx.fillStyle=v;ctx.fillRect(0,0,w,h);}}
function bgGrad(x,y,w,h,c,vig){if(!rgbOf(c)){ctx.fillStyle=c;_fr.call(ctx,x,y,w,h);return;}
  const s=spr('b'+c+w+'x'+h+(vig?1:0),w,h,()=>paintBg(w,h,c,vig));ctx.drawImage(s.cv,x,y,s.w,s.h);}
// Sólo en el lienzo principal: un fondo liso a pantalla completa pasa a degradado en caché, y sin sombras difuminadas (muy caras en el móvil)
mctx.fillRect=function(x,y,w,h){if(x===0&&y===0&&w>=W-1&&h>=H-1&&this.globalAlpha===1){const c=this.fillStyle;if(typeof c==='string'&&rgbOf(c)){bgGrad(0,0,W,H,c,true);return;}}_fr.call(this,x,y,w,h);};
Object.defineProperty(mctx,'shadowBlur',{get(){return 0},set(v){}});
function rrect(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);}
const _rc=new Map(),_mc=new Map();
function rgbOf(c){let v=_rc.get(c);if(v!==undefined)return v;v=null;if(typeof c==='string'){let m;if(c[0]==='#'){let h=c.slice(1);if(h.length===3)h=h.split('').map(x=>x+x).join('');if(h.length===6)v=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}else if((m=/^rgb\(\s*(\d+)\D+(\d+)\D+(\d+)\s*\)$/.exec(c)))v=[+m[1],+m[2],+m[3]];}_rc.set(c,v);return v;}
function mx(c,t,k){const key=c+'|'+t+'|'+k;let v=_mc.get(key);if(v)return v;const a=rgbOf(c);if(!a)return c;const b=t?255:0;v=`rgb(${a[0]+(b-a[0])*k|0},${a[1]+(b-a[1])*k|0},${a[2]+(b-a[2])*k|0})`;_mc.set(key,v);return v;}
function sphere(c,R){const pad=Math.ceil(R*.25)+2,o=R+pad;const s=spr('o'+c+R,o*2,o*2,()=>{const g=ctx;
  g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(o+R*.05,o+R*.17,R,R*.96,0,0,7);g.fill();
  const gr=g.createRadialGradient(o-R*.34,o-R*.4,R*.08,o,o,R);gr.addColorStop(0,mx(c,1,.42));gr.addColorStop(.5,c);gr.addColorStop(1,mx(c,0,.3));
  g.beginPath();g.arc(o,o,R,0,7);g.fillStyle=gr;g.fill();
  if(R>=11){g.fillStyle='rgba(255,255,255,.42)';g.beginPath();g.ellipse(o-R*.33,o-R*.44,R*.22,R*.13,-.65,0,7);g.fill();}});s.o=o;return s;}
function circle(x,y,r,c){if(r<=0)return;const rgb=(r>=7&&r<=70)?rgbOf(c):null;
  if(rgb&&(rgb[0]*.3+rgb[1]*.59+rgb[2]*.11)>70){const R=Math.round(r),s=sphere(c,R),k=r/R;ctx.drawImage(s.cv,x-s.o*k,y-s.o*k,s.w*k,s.h*k);return;}
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill();}
// Círculo plano, sin volumen (marcas, casillas, zonas)
function disc(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill();}
function ring(x,y,r,c,lw){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=lw||3;ctx.stroke();}
const _mc2=document.createElement('canvas').getContext('2d');
function txt(s,x,y,size,color,al,ol){s=String(s);if(!s||size<=0)return;const q=size<=36?Math.max(6,Math.round(size)):Math.ceil(size/10)*10,k=size/q,key='t'+q+(ol?'o':'n')+color+'|'+s;let c=SPR.get(key);
  if(!c){_mc2.font=`${q}px ${FONT}`;const w=_mc2.measureText(s).width,pd=Math.ceil(q*.2)+2;c=spr(key,w+pd*2,q*1.5+4,()=>{ctx.font=`${q}px ${FONT}`;ctx.textAlign='left';ctx.textBaseline='middle';const y0=(q*1.5+4)/2;
      if(ol){ctx.lineJoin='round';ctx.lineWidth=Math.max(3,q*.18);const v=rgbOf(color);ctx.strokeStyle=v&&v[0]*.3+v[1]*.59+v[2]*.11<95?'rgba(255,255,255,.85)':'rgba(20,20,40,.6)';ctx.strokeText(s,pd,y0+q*.05);}ctx.fillStyle=color;ctx.fillText(s,pd,y0);});c.tw=w;c.pd=pd;}
  const w=c.tw*k,ox=(al==='left'||al==='start')?0:(al==='right'||al==='end')?w:w/2;ctx.drawImage(c.cv,x-ox-c.pd*k,y-(q*1.5+4)/2*k,c.w*k,c.h*k);}
function T(s,x,y,size,color,align){txt(s,x,y,size,color,align,0);}
function TS(s,x,y,size,color){txt(s,x,y,size,color,'center',color[0]=='r'?0:1);}
function E(s,x,y,size,rot){if(size<=0)return;const q=size<=24?Math.ceil(size/6)*6:Math.ceil(size/12)*12,k=size/q,b=q*1.6;
  const c=spr('e'+q+s,b,b,()=>{ctx.font=`${q}px system-ui,"Noto Color Emoji",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';if(q>=18){ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=q*.12*DPR;ctx.shadowOffsetY=q*.07*DPR;}ctx.fillText(s,b/2,b/2+q*.05);});
  const w=c.w*k,h=c.h*k;if(!rot){ctx.drawImage(c.cv,x-b*k/2,y-b*k/2,w,h);return;}ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.drawImage(c.cv,-b*k/2,-b*k/2,w,h);ctx.restore();}
function TP(p,s,y,size,color){inHalf(p,()=>TS(s,W/2,y,size,color));}
function btn(x,y,w,h,label,bg,fg,size){const fs=size||Math.min(28,h*.45);w=Math.round(w);h=Math.round(h);
  const c=spr('B'+w+'x'+h+label+bg+fg+fs,w+4,h+8,()=>{const rr=Math.min(20,h/3),d=rgbOf(bg);ctx.fillStyle=d?mx(bg,0,.35):'rgba(0,0,0,.3)';rrect(2,7,w,h-1,rr);ctx.fill();
    if(d){const g=ctx.createLinearGradient(0,2,0,h);g.addColorStop(0,mx(bg,1,.22));g.addColorStop(1,bg);ctx.fillStyle=g;}else ctx.fillStyle=bg;rrect(2,2,w,h-1,rr);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.16)';rrect(6,5,w-8,Math.min(20,h*.36),Math.max(4,Math.min(10,rr-4)));ctx.fill();
    ctx.font=`${fs}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';if(!fg||fg==='#fff'){ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillText(label,2+w/2,h/2+4.5);}ctx.fillStyle=fg||'#fff';ctx.fillText(label,2+w/2,h/2+2.5);});
  ctx.drawImage(c.cv,x-2,y-2,c.w,c.h);}
function turnLabels(turn,y,on,off){for(let p=0;p<2;p++)inHalf(p,()=>{if(turn==p){const pu=1+Math.sin(performance.now()/220)*.03;TS(on,W/2,y,Math.min(28,W*1.75/on.length)*pu,'#fff');}else T(off||'Espera...',W/2,y,19,'rgba(255,255,255,.55)');});}
let hudScore=null;function scoreSide(sc){hudScore=sc;}
/* Marcador tipo pastilla (izquierda, centro) como en el original */
function drawHud(){let sc=hudScore||(G.score&&G.score())||null;if(G.def.solo)return;if(!sc)sc=wins;const h=96,w=34,cy=H*hy,y=cy-h/2;
  ctx.fillStyle='rgba(0,0,0,.25)';rrect(-10,y+4,w+10,h,17);ctx.fill();ctx.fillStyle='#fff';rrect(-10,y,w+10,h,17);ctx.fill();
  ctx.save();ctx.translate(w/2-2,cy-24);ctx.rotate(Math.PI);T(String(sc[1]),0,0,24,RED);ctx.restore();disc(w/2-2,cy,3.5,INK);T(String(sc[0]),w/2-2,cy+24,24,BLUE);}
/* Mascota con bocadillo de ayuda al empezar cada juego */
function mascot(x,y,r){circle(x,y+3,r,'rgba(0,0,0,.25)');circle(x,y,r,'#fff');ring(x,y,r,INK,3);circle(x,y-r*.1,r*.62,'#d7261e');circle(x,y-r*.1,r*.48,'#1f4ea1');ctx.save();ctx.translate(x,y-r*.1);ctx.rotate(-.785);ctx.fillStyle='#d7261e';ctx.fillRect(-r*.07,-r*.48,r*.14,r*.96);ctx.restore();
  circle(x-r*.22,y-r*.15,r*.13,'#fff');circle(x+r*.22,y-r*.15,r*.13,'#fff');circle(x-r*.2,y-r*.13,r*.06,INK);circle(x+r*.24,y-r*.13,r*.06,INK);ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y+r*.55,r*.18,.2,Math.PI-.2);ctx.stroke();}
function wrapText(s,maxW,size){ctx.font=`${size}px ${FONT}`;const words=s.split(' '),lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;}if(cur)lines.push(cur);return lines;}
function bubble(txt,y){const size=19,lines=wrapText(txt,W*.56,size),bh=lines.length*size*1.15+18,bw=W*.64,bx=W*.3,by=y-bh/2;mascot(W*.15,y,28);
  ctx.fillStyle=INK;rrect(bx-3,by-3,bw+6,bh+6,18);ctx.fill();ctx.fillStyle='#fff';rrect(bx,by,bw,bh,16);ctx.fill();ctx.beginPath();ctx.moveTo(bx,y-8);ctx.lineTo(bx-14,y);ctx.lineTo(bx,y+8);ctx.fill();
  lines.forEach((l,i)=>T(l,bx+bw/2,by+9+size*.58+i*size*1.15,size,INK));}
let LQ=[];// avisos con tiempo de juego: se paran si pausas
function later(fn,ms){LQ.push({t:ms/1000,fn,g:gen});}
function runLater(dt){if(!LQ.length)return;for(const q of LQ)q.t-=dt;const r=LQ.filter(q=>q.t<=0);if(!r.length)return;LQ=LQ.filter(q=>q.t>0);for(const q of r)if(q.g===gen&&!ended)q.fn();}
let AC=null;
let _bt=0;
function beep(f=440,d=.08,type='square',v=.05){if(!SET.snd)return;const nw=performance.now();if(nw-_bt<28&&d<.1)return;_bt=nw;if(type==='square'){type='triangle';v*=1.7;}try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d+.02);}catch(e){}}
function buzz(ms){if(!SET.vib)return;try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}}

/* Joysticks virtuales: uno por jugador en su mitad */
function Joys(R){R=R||60;const j=[null,null];return{j,
  down(id,x,y){const p=sideOf(y);if(!j[p])j[p]={id,ax:x,ay:y,x,y};},
  move(id,x,y){for(const k of j)if(k&&k.id===id){k.x=x;k.y=y;const dx=x-k.ax,dy=y-k.ay,l=Math.hypot(dx,dy);if(l>R*1.15){const q=(l-R*1.15)/l;k.ax+=dx*q;k.ay+=dy*q;}}},
  up(id){for(let p=0;p<2;p++)if(j[p]&&j[p].id===id)j[p]=null;},
  vec(p){const k=j[p];if(!k)return{x:0,y:0};let dx=k.x-k.ax,dy=k.y-k.ay;const l=Math.hypot(dx,dy);if(l<R*.08)return{x:0,y:0};const m=Math.min(1,l/(R*.8))/l;return{x:dx*m,y:dy*m};},
  draw(){j.forEach((k,p)=>{if(!k)return;ring(k.ax,k.ay,R,'rgba(255,255,255,.5)',3);const v=this.vec(p);circle(k.ax+v.x*R,k.ay+v.y*R,22,COL[p]);ring(k.ax+v.x*R,k.ay+v.y*R,22,'#fff',2);});}};}

/* Física de discos (billar, chapas, sumo...) */
function collide(a,b,e){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),md=a.r+b.r;if(d>=md||d===0)return false;
  const nx=dx/d,ny=dy/d,ma=a.m||1,mb=b.m||1,ov=md-d;a.x-=nx*ov*mb/(ma+mb);a.y-=ny*ov*mb/(ma+mb);b.x+=nx*ov*ma/(ma+mb);b.y+=ny*ov*ma/(ma+mb);
  const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv>=0)return false;const imp=-(1+e)*rv/(1/ma+1/mb);a.vx-=imp/ma*nx;a.vy-=imp/ma*ny;b.vx+=imp/mb*nx;b.vy+=imp/mb*ny;
  const hv=-rv;if(hv>260)beep(110+Math.min(80,hv/8),.05,'sine',.07);if(hv>160){spark(a.x+nx*a.r,a.y+ny*a.r,'#fff3a0',Math.min(10,3+hv/120|0),hv);}return Math.abs(rv);}
function moveDiscs(ds,dt,fr){for(const d of ds){if(d.gone)continue;d.x+=d.vx*dt;d.y+=d.vy*dt;const f=Math.pow(fr,dt);d.vx*=f;d.vy*=f;if(d.vx*d.vx+d.vy*d.vy<36){d.vx=0;d.vy=0;}}}
function collideAll(ds,e){let hit=0;for(let i=0;i<ds.length;i++)for(let k=i+1;k<ds.length;k++){if(ds[i].gone||ds[k].gone)continue;const h=collide(ds[i],ds[k],e);if(h)hit=Math.max(hit,h);}return hit;}
function bounceBox(d,x0,y0,x1,y1,e){let h=false;if(d.x<x0+d.r){d.x=x0+d.r;d.vx=Math.abs(d.vx)*e;h=true;}if(d.x>x1-d.r){d.x=x1-d.r;d.vx=-Math.abs(d.vx)*e;h=true;}
  if(d.y<y0+d.r){d.y=y0+d.r;d.vy=Math.abs(d.vy)*e;h=true;}if(d.y>y1-d.r){d.y=y1-d.r;d.vy=-Math.abs(d.vy)*e;h=true;}return h;}
const allStill=ds=>ds.every(d=>d.gone||(d.vx===0&&d.vy===0));

/* ---------- efectos: chispas, confeti, sacudida ---------- */
let FX=[],shk=0,goT=0;
function spark(x,y,c,n,sp){for(let i=0;i<n;i++){const a=rnd(0,6.283),v=rnd(.3,1)*(sp||220);FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,r:rnd(2,4.5),c:c||'#fff3a0',l:rnd(.25,.55),t:0,g:380,k:0});}}
function puff(x,y,c,n){for(let i=0;i<(n||6);i++){const a=rnd(0,6.283),v=rnd(20,90);FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:rnd(5,11),c:c||'rgba(255,255,255,.6)',l:rnd(.35,.7),t:0,g:0,k:1});}}
function confetti(w){const cols=w==0?[BLUE,'#9ccbef','#fff','#ffd54a','#7CFC9A']:w==1?[RED,'#f7b4a5','#fff','#ffd54a','#7CFC9A']:['#ffd54a','#fff','#7CFC9A','#ff7aa8','#6fc3ff'];
  for(let i=0;i<80;i++)FX.push({x:rnd(0,W),y:rnd(-H*.5,-10),vx:rnd(-40,40),vy:rnd(120,300),r:rnd(4,8),c:pick(cols),l:rnd(2.2,3.6),t:0,g:20,k:2,rot:rnd(0,6),vr:rnd(-8,8)});}
function confetti2(y,c){for(let i=0;i<34;i++)FX.push({x:W/2+rnd(-60,60),y,vx:rnd(-200,200),vy:(y>H/2?-1:1)*rnd(120,460),r:rnd(4,7),c:pick([c,'#fff','#ffd54a']),l:rnd(.7,1.3),t:0,g:260,k:2,rot:rnd(0,6),vr:rnd(-9,9)});}
function ripple(x,y){FX.push({x,y,vx:0,vy:0,r:10,c:'#fff',l:.35,t:0,g:0,k:3});}
function shake(n){shk=Math.max(shk,Math.min(3,n));}
function fxStep(dt){if(!FX.length)return;const fctx=ctx;ctx.save();
  for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t>=f.l||f.y>H+30){FX.splice(i,1);continue;}f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;const a=1-f.t/f.l;
    if(f.k==2){f.rot+=f.vr*dt;f.vx+=Math.sin(f.t*5+f.x)*30*dt;fctx.save();fctx.translate(f.x,f.y);fctx.rotate(f.rot);fctx.globalAlpha=Math.min(1,a*2);fctx.fillStyle=f.c;fctx.fillRect(-f.r,-f.r*.5,f.r*2,f.r);fctx.restore();}
    else if(f.k==3){fctx.globalAlpha=a*.6;fctx.strokeStyle=f.c;fctx.lineWidth=3;fctx.beginPath();fctx.arc(f.x,f.y,f.r+(1-a)*34,0,7);fctx.stroke();}
    else if(f.k==1){fctx.globalAlpha=a*.7;fctx.fillStyle=f.c;fctx.beginPath();fctx.arc(f.x,f.y,f.r*(1+(1-a)),0,7);fctx.fill();}
    else{fctx.globalAlpha=a;fctx.fillStyle=f.c;fctx.beginPath();fctx.arc(f.x,f.y,f.r*a+.5,0,7);fctx.fill();}}
  ctx.restore();if(FX.length>220)FX.splice(0,FX.length-220);}

/* ---------- registro de juegos ---------- */
const GAMES=[];
// def(id, nombre, emoji, color, fábrica, opciones{cd:false para juegos por turnos})
function redef(id,make,opts){const g=GAMES.find(x=>x.id==id);Object.assign(g,{make},opts||{});}
function def(id,name,emoji,color,make,opts){GAMES.push(Object.assign({id,name,emoji,color,make,cd:true},opts||{}));}

/* ---------- bucle principal ---------- */
// Resolución máxima del lienzo; baja sola si el móvil no llega a los fotogramas y se recuerda
const QL=[2,1.6,1.25];let qi=clamp(load('tv_q',0)-1,0,2),fN=0,fS=0;
function setDPR(){DPR=Math.min(window.devicePixelRatio||1,QL[qi]);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);mctx.setTransform(DPR,0,0,DPR,0,0);sprClear();}
function resize(){W=innerWidth;H=innerHeight;setDPR();if(G&&G.resize)G.resize();}
function watchFps(raw){if(raw>200)return;fS+=raw;if(++fN<60)return;const a=fS/fN;fN=0;fS=0;if(a>21&&qi<2){qi++;save('tv_q',qi);setDPR();}}
addEventListener('resize',resize);

let hy=.5,spd=1;// con el selector de edad en <5 o <10 los juegos rápidos van más despacio
const SLOWG=new Set('hockey pong snake ballrun crabvolley tennis pinball traffic stampede gravity snakes1 brick cars race bomber bowduel tanks sashimi swords bamboo throw'.split(' '));
function start(id){
  const d=GAMES.find(g=>g.id==id);gen++;
  $('#menu').style.display='none';$('#over').style.display='none';$('#conf').style.display='none';$('#game').style.display='block';
  FX.length=0;LQ=[];shk=0;fN=0;fS=0;hy=d.hy||.5;const xb=$('#exitBtn');xb.classList.toggle('solo',!!d.solo);xb.style.top=d.solo?'':hy*100+'%';
  spd=SLOWG.has(id)?{1:.75,2:.88,3:1}[window.tvAge?tvAge():3]:1;resize();G=d.make();G.def=d;ended=false;paused=false;cdT=d.cd?3:0;tipT=d.cd?3.2:3.5;ptrs.clear();G.init&&G.init();
}
function toMenu(){gen++;G=null;champ=null;FX.length=0;$('#game').style.display='none';$('#over').style.display='none';$('#conf').style.display='none';$('#menu').style.display='flex';refreshScores();}

function loop(t){
  requestAnimationFrame(loop);const raw=Math.max(0,t-last),dt=Math.min(.066,raw/1000);last=t;if(!G)return;watchFps(raw);
  if(!paused&&!ended){runLater(dt);if(!G)return;}
  if(!paused&&!ended){if(cdT>0){const b=Math.ceil(cdT);cdT-=dt;if(cdT<=0)beep(990,.18,'square',.06);else if(Math.ceil(cdT)<b)beep(520,.08,'square',.05);}else if(G.update){const n=Math.ceil(dt/.0175)||1;for(let i=0;i<n&&!ended&&G;i++)G.update(dt*spd/n);if(!G)return;}}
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
    const g0=gen;setTimeout(()=>g0===gen&&showOver(w,msg,sc,[{t:lastOne?'🏆 Ver campeón':'Siguiente ▶',fn:lastOne?champEnd:()=>{champ.idx++;start(champ.list[champ.idx]);}},{t:'Menú',fn:toMenu}])
,700);
  }else{if(w>=0)wins[w]++;
    const g0=gen;setTimeout(()=>g0===gen&&showOver(w,msg,`Azul ${wins[0]} – ${wins[1]} Rojo`,[{t:'Revancha',fn:()=>start(G.def.id)},{t:'Menú',fn:toMenu}])
,700);}
}
function champStart(){const ids=shuffle(GAMES.filter(g=>!g.solo&&(!window.ageOK||ageOK(g))).map(g=>g.id)).slice(0,5);champ={list:ids,idx:0,pts:[0,0]};start(ids[0]);}
function champEnd(){const p=champ.pts,w=p[0]==p[1]?-1:p[0]>p[1]?0:1;
  const titles=w<0?['🤝 ¡Empate!','🤝 ¡Empate!']:[w==0?'🏆 ¡CAMPEÓN!':'Rojo es el campeón',w==1?'🏆 ¡CAMPEÓN!':'Azul es el campeón'];
  showOver(w,'Final del torneo',`Azul ${p[0]} – ${p[1]} Rojo`,[{t:'Otro torneo',fn:champStart},{t:'Menú',fn:toMenu}],titles);}
function refreshScores(){$('#scB').textContent=TOT[0];$('#scR').textContent=TOT[1];}

/* Juegos de 1 jugador */
function endSolo(ok,msg){if(ended||!G)return;ended=true;if(ok)confetti(0);beep(ok?784:200,.3,'triangle',.08);buzz(ok?[40,40,40]:120);
  const g0=gen;setTimeout(()=>{if(g0!==gen)return;ovActions=[{t:ok?'Siguiente':'Otra vez',fn:()=>start(G.def.id)},{t:'Menú',fn:toMenu}];$('#ovTop').innerHTML='';
    $('#ovBot').innerHTML=halfHTML(ok?'¡Conseguido!':'¡Fin de la partida!',ok?'#7CFC9A':'#fff',msg,'',ovActions);$('#over').style.display='flex';}
,700);}
/* Utilidades geométricas y aleatorio con semilla (para que las dos mitades vean lo mismo) */
function segPt(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,l2=vx*vx+vy*vy||1;let t=((px-ax)*vx+(py-ay)*vy)/l2;t=clamp(t,0,1);const cx=ax+vx*t,cy=ay+vy*t;return{d:Math.hypot(px-cx,py-cy),x:cx,y:cy,t};}
function seeded(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function swipeDir(i){if(Math.hypot(i.dx,i.dy)<25)return null;return Math.abs(i.dx)>Math.abs(i.dy)?(i.dx>0?'R':'L'):(i.dy>0?'D':'U');}
function carTop(x,y,a,col,s){s=s||1;const c=spr('C'+col+s,68*s,52*s,()=>{ctx.scale(s,s);ctx.translate(31,25);
  ctx.fillStyle='rgba(0,0,0,.28)';rrect(-26,-13,58,36,12);ctx.fill();
  ctx.fillStyle='#15151a';rrect(-21,-22,13,9,3);ctx.fill();rrect(-21,13,13,9,3);ctx.fill();rrect(11,-22,13,9,3);ctx.fill();rrect(11,13,13,9,3);ctx.fill();
  const g=ctx.createLinearGradient(0,-18,0,18);g.addColorStop(0,mx(col,1,.32));g.addColorStop(.5,col);g.addColorStop(1,mx(col,0,.3));ctx.fillStyle=g;rrect(-28,-17,56,34,11);ctx.fill();
  ctx.fillStyle='rgba(20,30,50,.78)';rrect(-8,-12,22,24,6);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';rrect(-5,-10,8,9,3);ctx.fill();
  ctx.fillStyle='#ffe98a';ctx.fillRect(24,-14,4,7);ctx.fillRect(24,7,4,7);ctx.fillStyle='#ff4d4d';ctx.fillRect(-28,-14,3,7);ctx.fillRect(-28,7,3,7);ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(-27,-3.5,17,7);ctx.fillRect(16,-3.5,8,7);});ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(c.cv,-31*s,-25*s,c.w,c.h);ctx.restore();}
function bar(x,y,w,h,f,c){ctx.fillStyle='rgba(0,0,0,.35)';rrect(x,y,w,h,h/2);ctx.fill();ctx.fillStyle=c;rrect(x,y,Math.max(h,w*clamp(f,0,1)),h,h/2);ctx.fill();}
function hearts(n,x,y,s){for(let i=0;i<n;i++)E('❤️',x+i*s*1.1,y,s);}
