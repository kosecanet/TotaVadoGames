"use strict";
/* Versiones 2: juegos rehechos para parecerse al original (vídeos de Jindofrog) */

/* ---- SUMO: luchadores vistos desde arriba dentro del círculo ---- */
redef('sumo',()=>{
  const J=Joys();let R0,R,cx,cy,d,done=false,t=0;
  function wrestler(k,p){const a=k.face;ctx.save();ctx.translate(k.x,k.y);ctx.rotate(a);const r=k.r;
    const sq=1+Math.min(.12,Math.hypot(k.vx,k.vy)/4000);ctx.scale(sq,2-sq);const c=spr('sumo'+p,r*3,r*3,()=>{const o=r*1.5,S='#f0c49a',L=INK;ctx.translate(o,o);ctx.fillStyle='rgba(0,0,0,.28)';ell(-2,5,r*1.02,r*1.05);for(const s of[-1,1]){circleFlat(r*.78,s*r*.6,r*.34,L);circleFlat(r*.78,s*r*.6,r*.27,S);}ctx.fillStyle=L;ell(0,0,r*.95,r*1.06);ctx.fillStyle=_rg(r*.2,-r*.3,2,0,0,r,mx(S,1,.3),S,mx(S,0,.14));ell(0,0,r*.87,r*.98);ctx.fillStyle=L;rrect(-r*.62,-r*.86,r*.4,r*1.72,r*.15);ctx.fill();ctx.fillStyle=COL[p];rrect(-r*.56,-r*.8,r*.28,r*1.6,r*.12);ctx.fill();ctx.fillStyle=mx(COL[p],0,.2);ctx.fillRect(-r*.92,-r*.12,r*.4,r*.24);circleFlat(r*.22,0,r*.47,L);circleFlat(r*.22,0,r*.4,S);ctx.fillStyle='#17171c';ctx.beginPath();ctx.arc(r*.22,0,r*.4,1.15,-1.15+Math.PI*2);ctx.fill();circleFlat(-r*.02,0,r*.17,L);circleFlat(-r*.02,0,r*.1,'#3a3a44');circleFlat(r*.5,-r*.13,r*.045,L);circleFlat(r*.5,r*.13,r*.045,L);circleFlat(r*.48,-r*.24,r*.06,'rgba(230,90,80,.6)');circleFlat(r*.48,r*.24,r*.06,'rgba(230,90,80,.6)');});ctx.drawImage(c.cv,-r*1.5,-r*1.5,c.w,c.h);ctx.restore();}
  return{
    init(){cx=W/2;cy=H/2;R0=R=Math.min(W,H)*.43;d=[{x:cx,y:cy+R*.42,vx:0,vy:0,r:R*.2,m:1,face:-Math.PI/2},{x:cx,y:cy-R*.42,vx:0,vy:0,r:R*.2,m:1,face:Math.PI/2}];},
    down:(i,x,y)=>J.down(i,x,y),move:(i,x,y)=>J.move(i,x,y),up:i=>J.up(i),
    update(dt){if(done)return;t+=dt;if(t>12)R=Math.max(R0*.5,R-dt*5);for(let p=0;p<2;p++){const v=J.vec(p),k=d[p];k.vx+=v.x*1100*dt;k.vy+=v.y*1100*dt;const o=d[1-p];k.face=Math.atan2(o.y-k.y,o.x-k.x);}
      moveDiscs(d,dt,.35);if(collideAll(d,1.15)){puff((d[0].x+d[1].x)/2,(d[0].y+d[1].y)/2,'#e8d5a8',3);beep(160,.06,'square',.08);buzz(25);}
      const out=d.map(k=>Math.hypot(k.x-cx,k.y-cy)>R);if(out[0]||out[1]){done=true;const w=out[0]&&out[1]?-1:out[0]?1:0;beep(100,.4,'sawtooth',.08);later(()=>endRound(w,w<0?'¡Los dos fuera!':`¡${NAMES[1-w]} salió del círculo!`),700);}},
    draw(){scene('tatami','#b9c27a');still('dohyo',()=>{const s=R*1.13;ctx.fillStyle='rgba(0,0,0,.3)';rrect(cx-s,cy-s+10,s*2,s*2,18);ctx.fill();ctx.fillStyle='#a9793f';rrect(cx-s,cy-s,s*2,s*2,18);ctx.fill();ctx.fillStyle='#c99a5c';rrect(cx-s+5,cy-s+5,s*2-10,s*2-14,14);ctx.fill();});
      disc(cx,cy,R+9,'#8a6a3a');{const c=spr('aro',R0*2+4,R0*2+4,()=>{const o=R0+2;ctx.fillStyle=_rg(o,o,8,o,o,R0,'#f0d3a0','#e2bd80');ctx.beginPath();ctx.arc(o,o,R0,0,7);ctx.fill();const r=seeded(2);for(let i=0;i<200;i++){const a=r()*7,q=Math.sqrt(r())*R0*.96;circleFlat(o+Math.cos(a)*q,o+Math.sin(a)*q,1+r(),'rgba(130,85,35,.18)');}ctx.strokeStyle='#f7ecd2';ctx.lineWidth=9;ctx.beginPath();ctx.arc(o,o,R0-5,0,7);ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(o-R0*.22,o-R0*.12,R0*.44,5);ctx.fillRect(o-R0*.22,o+R0*.12-5,R0*.44,5);});ctx.drawImage(c.cv,cx-R,cy-R,R*2,R*2);}
      d.forEach((k,p)=>wrestler(k,p));J.draw();}
  };
});

/* ---- BALONCESTO: lanza a la canasta del otro ---- */
redef('basket',()=>{
  let balls,hoop=[{x:0},{x:0}],t=0,sc=[0,0];const TL=45,BR=26;
  const hy=p=>p==0?H-56:56;   // canasta propia de cada jugador
  function spawn(p){balls[p]={x:W/2+(p?-1:1)*W*.18,y:p==0?H*.7:H*.3,vx:0,vy:0,fly:false,p};}
  return{
    score:()=>sc,
    init(){balls=[];spawn(0);spawn(1);},
    up(id,x,y,i){const p=sideOf(i.sy),b=balls[p];if(b.fly)return;if(Math.hypot(i.sx-b.x,i.sy-b.y)>BR*4)return;const l=Math.hypot(i.dx,i.dy);if(l<30)return;
      const sp=Math.min(l*5,1100);b.vx=i.dx/l*sp;b.vy=i.dy/l*sp;b.fly=true;beep(300,.05);},
    update(dt){t+=dt;for(let p=0;p<2;p++)hoop[p].x=W/2+Math.sin(t*(1.1+p*.25)+p*2)*W*.28;
      for(const b of balls){if(!b.fly)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;const f=Math.pow(.55,dt);b.vx*=f;b.vy*=f;if(b.x<BR||b.x>W-BR){b.vx*=-1;b.x=clamp(b.x,BR,W-BR);}
        const o=1-b.p;if(Math.abs(b.y-hy(o))<26&&Math.abs(b.x-hoop[o].x)<32){sc[b.p]++;confetti2(o==0?H-40:40,COL[b.p]);beep(900,.15,'triangle',.1);buzz(40);spawn(b.p);continue;}
        if(b.y<-40||b.y>H+40||Math.hypot(b.vx,b.vy)<40)spawn(b.p);}
      const[a,c]=balls;if(a.fly&&c.fly)collide(Object.assign(a,{r:BR,m:1}),Object.assign(c,{r:BR,m:1}),.9);
      if(t>=TL)endRound(sc[0]==sc[1]?-1:sc[0]>sc[1]?0:1,`${sc[0]} – ${sc[1]} canastas`);},
    draw(){scene('parquet','#d9985a');still('lineas',()=>{for(let p=0;p<2;p++)inHalf(p,()=>{ctx.fillStyle=COL[p];ctx.globalAlpha=.75;ctx.fillRect(W*.3,H*.8,W*.4,H*.2);ctx.globalAlpha=1;ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeRect(W*.3,H*.8,W*.4,H*.21);ctx.beginPath();ctx.arc(W/2,H*.8,W*.14,Math.PI,0);ctx.stroke();ctx.beginPath();ctx.moveTo(W*.06,H);ctx.lineTo(W*.06,H*.88);ctx.quadraticCurveTo(W/2,H*.56,W*.94,H*.88);ctx.lineTo(W*.94,H);ctx.stroke();});ctx.beginPath();ctx.moveTo(0,H/2);ctx.lineTo(W,H/2);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H/2,W*.13,0,7);ctx.stroke();});
      for(let p=0;p<2;p++){const x=hoop[p].x,y=hy(p),dir=p==0?1:-1;const c=spr('aro'+p,110,110,()=>{ctx.translate(55,55);if(p)ctx.rotate(Math.PI);ctx.fillStyle='rgba(0,0,0,.25)';rrect(-46,20,92,20,6);ctx.fill();ctx.fillStyle=INK;rrect(-46,14,92,20,6);ctx.fill();ctx.fillStyle='#fff';rrect(-42,18,84,12,4);ctx.fill();ctx.fillStyle=COL[p];ctx.fillRect(-16,18,32,12);ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.arc(0,-6,27,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2;for(let i=0;i<10;i++){const a=i*.628;ctx.beginPath();ctx.moveTo(Math.cos(a)*28,-6+Math.sin(a)*28);ctx.lineTo(Math.cos(a+.5)*12,-6+Math.sin(a+.5)*12);ctx.stroke();}ctx.beginPath();ctx.arc(0,-6,12,0,7);ctx.stroke();ctx.strokeStyle=INK;ctx.lineWidth=10;ctx.beginPath();ctx.arc(0,-6,29,0,7);ctx.stroke();ctx.strokeStyle='#ff6a2b';ctx.lineWidth=6;ctx.stroke();});ctx.drawImage(c.cv,x-55,y-55,c.w,c.h);}
      for(const b of balls){const c=spr('balon',BR*2.5,BR*2.5,()=>{const o=BR*1.25;circleFlat(o,o,BR,INK);circleFlat(o,o,BR-3,_rg(o-8,o-9,2,o,o,BR,'#ffb05c','#e8792a','#b9531a'));ctx.save();ctx.beginPath();ctx.arc(o,o,BR-3,0,7);ctx.clip();ctx.strokeStyle='#4a2210';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(0,o);ctx.lineTo(o*2,o);ctx.moveTo(o,0);ctx.lineTo(o,o*2);ctx.stroke();for(const s of[-1,1]){ctx.beginPath();ctx.arc(o+s*BR*1.25,o,BR*.85,0,7);ctx.stroke();}ctx.restore();});if(!b.fly){glow(b.x,b.y,48+4*Math.sin(t*6),COL[b.p],.9);inHalf(b.p,()=>{const z=local(b.p,b.x,b.y);T('▲',z.x,z.y-44-4*Math.sin(t*6),20,'#fff');});}const z=b.fly?1.12:1;disc(b.x+(b.fly?9:2),b.y+(b.fly?13:5),BR,'rgba(0,0,0,.25)');ctx.save();ctx.translate(b.x,b.y);ctx.rotate((b.x+b.y)/40);ctx.scale(z,z);ctx.drawImage(c.cv,-BR*1.25,-BR*1.25,c.w,c.h);ctx.restore();}
      for(let p=0;p<2;p++)inHalf(p,()=>T(`⏱ ${Math.ceil(Math.max(0,TL-t))}`,W*.12,H-22,22,'#fff'));}
  };
},{help:'Desliza tu balón hacia la canasta del otro'});

/* ---- LANZAESPADAS: derriba las dianas de las esquinas del otro ---- */
redef('swords',()=>{
  let tg,sw=[],cool=[0,0];const TR=34;
  return{
    init(){tg=[[{x:44,y:H-44,ok:true},{x:W-44,y:H-44,ok:true}],[{x:44,y:44,ok:true},{x:W-44,y:44,ok:true}]];},
    up(id,x,y,i){const p=sideOf(i.sy);if(cool[p]>0||ended)return;const l=Math.hypot(i.dx,i.dy);if(l<25)return;cool[p]=.45;sw.push({x:W/2,y:p==0?H-70:70,vx:i.dx/l*720,vy:i.dy/l*720,p});beep(400,.04);},
    update(dt){cool[0]-=dt;cool[1]-=dt;for(const s of sw){s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<10||s.x>W-10){s.vx*=-1;s.x=clamp(s.x,10,W-10);}}for(let p=0;p<2;p++)for(const q of tg[p])if(q.ok){q.b=q.b||q.x;q.t=(q.t||0)+dt;q.x=q.b+(q.b<W/2?1:-1)*(1-Math.cos(q.t*1.1))*W*.15;}
      for(const s of sw){if(s.gone)continue;const o=1-s.p;for(const t of tg[o])if(t.ok&&Math.hypot(s.x-t.x,s.y-t.y)<TR){t.ok=false;s.gone=true;spark(t.x,t.y,COL[o],26,360);shake(2);beep(180,.3,'sawtooth',.1);buzz(80);
          if(tg[o].every(q=>!q.ok))later(()=>endRound(s.p,'¡Dianas destruidas!'),500);}
        for(const q of sw)if(q!==s&&!q.gone&&q.p!=s.p&&Math.hypot(q.x-s.x,q.y-s.y)<26){q.gone=s.gone=true;spark(s.x,s.y,'#ffe9a0',16,300);beep(1500,.05,'square',.06);}}
      sw=sw.filter(s=>!s.gone&&s.y>-60&&s.y<H+60);},
    score:()=>[tg[1].filter(t=>!t.ok).length,tg[0].filter(t=>!t.ok).length],
    draw(){scene('tatami','#c4a878');still('linea',()=>{ctx.fillStyle='rgba(120,30,25,.55)';ctx.fillRect(0,H/2-3,W,6);ctx.strokeStyle='rgba(120,30,25,.35)';ctx.lineWidth=16;ctx.beginPath();ctx.arc(W/2,H/2,W*.22,.4,6.1);ctx.stroke();});
      for(let p=0;p<2;p++)for(const t of tg[p]){if(!t.ok){disc(t.x,t.y,TR,'rgba(0,0,0,.22)');T('✕',t.x,t.y,30,'rgba(90,20,15,.6)');continue;}bull(t.x,t.y,TR+6,[INK]);bull(t.x,t.y,TR+2,[COL[p],'#ffffff',COL[p],'#ffe066']);}
      const sword=(x,y,a,p)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);const c=spr('espada'+p,40,84,()=>{ctx.translate(20,46);ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(-8,8);ctx.lineTo(-8,-32);ctx.lineTo(0,-45);ctx.lineTo(8,-32);ctx.lineTo(8,8);ctx.fill();ctx.fillStyle='#f3f6fa';ctx.beginPath();ctx.moveTo(-5,8);ctx.lineTo(-5,-31);ctx.lineTo(0,-39);ctx.lineTo(0,8);ctx.fill();ctx.fillStyle='#b7c2cf';ctx.beginPath();ctx.moveTo(5,8);ctx.lineTo(5,-31);ctx.lineTo(0,-39);ctx.lineTo(0,8);ctx.fill();ctx.fillStyle=INK;rrect(-18,4,36,12,5);ctx.fill();ctx.fillStyle='#ffc94a';rrect(-15,6.5,30,7,3);ctx.fill();ctx.fillStyle=INK;rrect(-6,14,12,20,4);ctx.fill();ctx.fillStyle=COL[p];rrect(-3.5,15,7,15,3);ctx.fill();circleFlat(0,33,5,INK);circleFlat(0,33,3,'#ffc94a');});ctx.drawImage(c.cv,-20,-46,c.w,c.h);ctx.restore();};
      for(const s of sw)sword(s.x,s.y,Math.atan2(s.vy,s.vx)+Math.PI/2,s.p);
      for(let p=0;p<2;p++)inHalf(p,()=>{if(cool[p]<=0)sword(W/2,H-70,0,p);T('Desliza para lanzar',W/2,H-20,14,'rgba(255,255,255,.6)');});}
  };
},{help:'Desliza para lanzar espadas a las dianas del otro'});

/* ---- BATALLA DE RANAS: salta de nenúfar en nenúfar para cazar la mosca ---- */
redef('frogs',()=>{
  let pads,fr,fly,sc=[0,0],t=0,sinkT=3;const PTS=7,JR=()=>H*.36;
  function newFly(){const free=pads.filter(p=>!p.sink&&!fr.some(f=>f.pad===p));fly={pad:pick(free),t:4};}
  return{
    score:()=>sc,
    init(){pads=[];const cols=3,rows=5;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)pads.push({bx:W*(.2+.3*c)+(r%2?W*.05:-W*.05),by:H*(.1+.2*r),ph:rnd(0,6),sink:0,warn:0,r:Math.min(W*.11,46)});
      fr=[{pad:pads[13],jump:null,fall:0},{pad:pads[1],jump:null,fall:0}];newFly();},
    padXY(p){return{x:p.bx+Math.sin(t*.7+p.ph)*8,y:p.by+Math.cos(t*.6+p.ph)*6};},
    down(id,x,y,live){if(!live)return;const me=sideOf(y),f=fr[me];if(f.jump||f.fall>0)return;const a=this.padXY(f.pad);let best=null,bd=1e9;
      for(const p of pads){if(p===f.pad||p.sink)continue;const q=this.padXY(p),d=Math.hypot(q.x-x,q.y-y);if(d<p.r*1.3&&d<bd){bd=d;best=p;}}
      if(best&&Math.hypot(this.padXY(best).x-a.x,this.padXY(best).y-a.y)<JR()){f.jump={from:f.pad,to:best,k:0};beep(500,.05);}},
    update(dt){t+=dt;sinkT-=dt;if(sinkT<=0){sinkT=rnd(2,3.5);const c=pick(pads.filter(p=>!p.sink&&!p.warn));if(c)c.warn=1.2;}
      for(const p of pads){if(p.warn>0){p.warn-=dt;if(p.warn<=0){p.sink=2.5;for(const f of fr)if(f.pad===p&&!f.jump){f.fall=1;sc[fr.indexOf(f)]=Math.max(0,sc[fr.indexOf(f)]-1);beep(150,.3,'sawtooth',.08);buzz(80);}}}else if(p.sink>0){p.sink-=dt;if(p.sink<=0)p.sink=0;}}
      fly.t-=dt;if(fly.t<=0||fly.pad.sink)newFly();
      fr.forEach((f,i)=>{if(f.fall>0){f.fall-=dt;if(f.fall<=0){f.pad=pick(pads.filter(p=>!p.sink&&p!==fly.pad&&!fr.some(o=>o.pad===p)));}return;}
        if(f.jump){f.jump.k+=dt/.35;if(f.jump.k>=1){f.pad=f.jump.to;f.jump=null;const o=fr[1-i];
            if(o.pad===f.pad&&!o.jump){o.fall=1;sc[1-i]=Math.max(0,sc[1-i]-1);beep(150,.3,'sawtooth',.08);}
            if(f.pad.sink){f.fall=1;sc[i]=Math.max(0,sc[i]-1);}
            else if(fly.pad===f.pad){sc[i]++;{const q=this.padXY(f.pad);spark(q.x,q.y,'#ffe066',18,260);}beep(900,.12,'triangle',.1);buzz(30);if(sc[i]>=PTS)later(()=>endRound(i,`${sc[0]} – ${sc[1]} moscas`),400);newFly();}}}});},
    draw(){scene('water','#2f8fb8');ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=3;for(let i=0;i<8;i++){ctx.beginPath();ctx.arc((i*97)%W,(i*181)%H,20+(t*15+i*10)%40,0,Math.PI*2);ctx.stroke();}
      for(const p of pads){if(p.sink>0)continue;const q=this.padXY(p),sh=p.warn>0?Math.sin(t*40)*3:0;ctx.save();ctx.translate(q.x+sh,q.y);const wn=p.warn>0,fl=pads.indexOf(p)%4==1,b=p.r*2.5,c=spr('nenufar'+wn+fl,b,b,()=>{const o=b/2,r=p.r,g=wn?'#c9b04a':'#43b868';ctx.translate(o,o);ctx.fillStyle='rgba(0,40,70,.3)';ell(4,7,r,r);const pac=(q,cl)=>{ctx.fillStyle=cl;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,q,.35,Math.PI*2-.05);ctx.fill();};pac(r,mx(g,0,.45));pac(r-3,_rg(-r*.2,-r*.2,2,0,0,r,mx(g,1,.25),g));ctx.strokeStyle=mx(g,0,.2);ctx.lineWidth=2;for(let i=1;i<8;i++){const a=.35+i*.72;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.15,Math.sin(a)*r*.15);ctx.lineTo(Math.cos(a)*r*.82,Math.sin(a)*r*.82);ctx.stroke();}if(fl){for(let i=0;i<7;i++){const a=i*.9;ctx.fillStyle=i%2?'#ffb3d1':'#ff8fbb';ctx.beginPath();ctx.ellipse(r*.55+Math.cos(a)*6,-r*.5+Math.sin(a)*6,7,4,a,0,7);ctx.fill();}circleFlat(r*.55,-r*.5,4,'#ffe066');}});ctx.drawImage(c.cv,-b/2,-b/2,c.w,c.h);ctx.restore();}
      fr.forEach((f,i)=>{if(f.jump||f.fall>0)return;const a=this.padXY(f.pad);ctx.globalAlpha=.55;for(const p of pads){if(p===f.pad||p.sink>0)continue;const q=this.padXY(p);if(Math.hypot(q.x-a.x,q.y-a.y)<JR()*.75)ring(q.x,q.y,p.r+2+i*4,COL[i],2.5);}ctx.globalAlpha=1;});
      if(fly){const q=this.padXY(fly.pad),fx=q.x+Math.sin(t*9)*6,fy=q.y-6+Math.cos(t*11)*4;ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.ellipse(fx-8,fy-6,9,5,-.5,0,7);ctx.ellipse(fx+8,fy-6,9,5,.5,0,7);ctx.fill();circle(fx,fy,6,INK);}
      fr.forEach((f,i)=>{if(f.fall>0){const q=this.padXY(f.pad);ring(q.x,q.y,44*(1.2-f.fall),'#fff',4);ring(q.x,q.y,26*(1.2-f.fall),'#fff',3);return;}let q;if(f.jump){const a=this.padXY(f.jump.from),b=this.padXY(f.jump.to),k=f.jump.k;q={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};}else q=this.padXY(f.pad);
        if(f.jump){const a=this.padXY(f.jump.from),b=this.padXY(f.jump.to);f.a=Math.atan2(b.y-a.y,b.x-a.x);}const ju=f.jump?Math.sin(f.jump.k*Math.PI):0,s=1+ju*.4,c=spr('rana'+i+(f.jump?1:0),84,84,()=>{ctx.translate(42,42);const g=COL[i],st=f.jump?1:0;ctx.lineCap='round';for(const s of[-1,1])for(const[w,cl]of[[11,INK],[6,mx(g,0,.12)]]){ctx.strokeStyle=cl;ctx.lineWidth=w;ctx.beginPath();if(st){ctx.moveTo(-8,s*10);ctx.lineTo(-32,s*15);ctx.moveTo(10,s*10);ctx.lineTo(26,s*17);}else{ctx.moveTo(-8,s*10);ctx.lineTo(-16,s*24);ctx.lineTo(0,s*26);ctx.moveTo(10,s*10);ctx.lineTo(18,s*21);}ctx.stroke();}ctx.fillStyle=INK;ell(0,0,22,18);ctx.fillStyle=_rg(-4,-5,2,0,0,20,mx(g,1,.35),g);ell(0,0,19,15);ctx.fillStyle=mx(g,0,.2);for(const[x,y,r]of[[-9,-4,3],[-6,6,2.5],[-1,0,2]])circleFlat(x,y,r,mx(g,0,.2));for(const s of[-1,1]){circleFlat(13,s*9,7.5,INK);circleFlat(13,s*9,5.5,'#fff');circleFlat(15,s*9,2.8,INK);}});ctx.fillStyle=`rgba(0,0,0,${.28-ju*.12})`;ell(q.x+ju*10,q.y+5+ju*16,20,16);ctx.save();ctx.translate(q.x,q.y-ju*14);ctx.rotate(f.a??(i?1.57:-1.57));ctx.scale(s,s);ctx.drawImage(c.cv,-42,-42,c.w,c.h);ctx.restore();});}
  };
},{help:'Toca un nenúfar cercano para saltar. ¡Caza la mosca y no caigas al agua!'});

/* ---- DEDOS RÁPIDOS: coge el diamante cuando se levante la cúpula ---- */
redef('fast',()=>{
  let ph='closed',t=0,wait=rnd(1.5,3.5),open=0,sc=[0,0],hand=[0,0],stun=[0,0],fake=0,msg=['',''];const PTS=5;
  return{
    score:()=>sc,
    update(dt){t+=dt;for(let p=0;p<2;p++){stun[p]-=dt;hand[p]=Math.max(0,hand[p]-dt*3);}
      if(ph=='closed'){wait-=dt;if(fake>0)fake-=dt;else if(Math.random()<dt*.5)fake=.35;if(wait<=0){ph='open';open=rnd(.7,1.2)*(tvAge()==1?1.8:1);beep(1000,.08,'sine',.08);}}
      else if(ph=='open'){open-=dt;if(open<=0){ph='closed';wait=rnd(1.5,3.5);}}
      else if(ph=='won'){wait-=dt;if(wait<=0){ph='closed';wait=rnd(1.5,3.5);}}},
    down(id,x,y,live){if(!live)return;const p=sideOf(y);if(stun[p]>0||ph=='won')return;hand[p]=1;
      if(ph=='open'){sc[p]++;ph='won';spark(W/2,H/2,'#9ff3ff',28,360);wait=1.2;msg[p]='¡Lo tienes!';msg[1-p]='';beep(900,.15,'triangle',.1);buzz(40);if(sc[p]>=PTS)later(()=>endRound(p,`${sc[0]} – ${sc[1]}`),700);}
      else{stun[p]=1.2;msg[p]='¡Ay! El cristal';beep(220,.15,'square',.08);buzz(80);}},
    draw(){halves('#3a2f66','#662f4a');still('tapete',()=>{ctx.fillStyle='rgba(0,0,0,.3)';ell(W/2,H/2+8,W*.36,W*.36);circleFlat(W/2,H/2,W*.36,'#7a1f34');circleFlat(W/2,H/2,W*.335,'#a32c48');ctx.strokeStyle='#ffd27a';ctx.lineWidth=3;ctx.setLineDash([7,6]);ctx.beginPath();ctx.arc(W/2,H/2,W*.31,0,7);ctx.stroke();ctx.setLineDash([]);});const cx=W/2,cy=H/2,R=W*.17,lift=ph=='open'?R*1.3:ph=='closed'&&fake>0?R*.15:ph=='won'?R*1.3:0;
      disc(cx,cy+4,R*1.16,'rgba(0,0,0,.35)');disc(cx,cy,R*1.14,'#d9a441');disc(cx,cy,R*1.03,'#5a1526');if(ph=='open')glow(cx,cy,R*1.9,'#9ff3ff',.9);
      if(ph!='won'){E('💎',cx,cy,R*1.15);}
      ctx.save();ctx.translate(cx+lift*.9,cy-lift*.3);{const c=spr('cupula',R*2.6,R*2.6,()=>{const o=R*1.3;ctx.fillStyle='rgba(0,0,0,.3)';ell(o+4,o+8,R*1.05,R*1.05);circleFlat(o,o,R*1.08,INK);circleFlat(o,o,R*1.02,_rg(o-R*.35,o-R*.4,3,o,o,R,'#f4f8fc','#aeb9c8','#66718a'));ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(o,o,R*.78,3.4,4.6);ctx.stroke();circleFlat(o,o,R*.2,INK);circleFlat(o,o,R*.15,'#ffd54a');circleFlat(o-R*.04,o-R*.05,R*.05,'#fff');});ctx.drawImage(c.cv,-R*1.3,-R*1.3,c.w,c.h);}ctx.restore();
      for(let p=0;p<2;p++)inHalf(p,()=>{const ext=hand[p],y=H-40-ext*(H/2-40-R*1.4);const c=spr('mano'+p,92,H*.6,()=>{const X=46;const sh=(g,cl)=>{ctx.fillStyle=cl;rrect(X-34-g,38-g,68+2*g,66+2*g,20);ctx.fill();for(let i=0;i<4;i++){rrect(X-33+i*17-g,[14,4,6,16][i]-g+4,15+2*g,50+2*g,8);ctx.fill();}rrect(X+26-g,46-g,18+2*g,34+2*g,9);ctx.fill();rrect(X-24-g,96-g,48+2*g,H*.6,8);ctx.fill();};sh(3,INK);sh(0,'#f2c9a0');ctx.fillStyle=COL[p];ctx.fillRect(X-27,112,54,H*.6);ctx.fillStyle=mx(COL[p],1,.3);ctx.fillRect(X-27,112,54,10);});ctx.drawImage(c.cv,W/2-46,y-34,c.w,c.h);if(stun[p]>0)E('💫',W/2,y-50,30);TS(msg[p]&&(stun[p]>0||ph=='won')?msg[p]:'',W/2,H*.7,26,stun[p]>0?'#ffb3a8':'#ffe066');});}
  };
},{help:'Cuando la cúpula se levante, ¡toca para coger el diamante!'});

/* ---- ATASCO: cruza la carretera hasta el lado del otro ---- */
redef('traffic',()=>{
  let pl,cars=[],sc=[0,0],held=new Map(),next=[0,0];const PTS=3,PR=18;
  const road=()=>({y0:H*.36,y1:H*.64}),laneY=l=>H*(l==0?.43:.57);
  return{
    score:()=>sc,
    init(){pl=[{y:H-60,dead:0,x:()=>W*.35},{y:60,dead:0,x:()=>W*.65}];},
    down(id,x,y,live){if(live)held.set(id,sideOf(y));},up(id){held.delete(id);},
    update(dt){const on=[false,false];for(const p of held.values())on[p]=true;
      for(let l=0;l<2;l++){next[l]-=dt;if(next[l]<=0){next[l]=rnd(.6,1.6);const dir=l==0?1:-1,sp=rnd(170,300),len=rnd(60,95);cars.push({l,x:dir>0?-len:W+len,dir,sp,len,c:pick(['#e8eaf0','#7b9c56','#d98d74','#3f5c9c','#c9a646'])});}}
      for(const c of cars)c.x+=c.dir*c.sp*dt;cars=cars.filter(c=>c.x>-150&&c.x<W+150);
      pl.forEach((q,p)=>{if(q.dead>0){q.dead-=dt;if(q.dead<=0)q.y=p==0?H-60:60;return;}if(on[p])q.y+=(p==0?-1:1)*170*dt;
        for(const c of cars)if(Math.abs(q.y-laneY(c.l))<PR+16&&Math.abs(q.x()-c.x)<c.len/2+PR){q.dead=.8;spark(q.x(),q.y,'#ffb347',18,320);shake(2);beep(120,.3,'sawtooth',.08);buzz(100);}
        if(p==0?q.y<40:q.y>H-40){sc[p]++;confetti2(p==0?20:H-20,COL[p]);q.y=p==0?H-60:60;beep(1000,.15,'triangle',.1);if(sc[p]>=PTS)later(()=>endRound(p,'¡Has cruzado 3 veces!'),300);}});},
    draw(){scene('grass','#62b551',18);still('calle',()=>{const r=road();for(const[y,d]of[[r.y0-34,1],[r.y1,1]]){ctx.fillStyle='#c9ced8';ctx.fillRect(0,y,W,34);ctx.strokeStyle='rgba(0,0,0,.14)';ctx.lineWidth=2;for(let x=0;x<W;x+=34)ctx.strokeRect(x,y,34,34);}ctx.fillStyle='#8f97a5';ctx.fillRect(0,r.y0-6,W,7);ctx.fillRect(0,r.y1-1,W,7);ctx.fillStyle='#44484f';ctx.fillRect(0,r.y0,W,r.y1-r.y0);const q=seeded(3);for(let i=0;i<260;i++){ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(q()*W,r.y0+q()*(r.y1-r.y0),2,2);}ctx.fillStyle='#ffd54a';for(let x=0;x<W;x+=60)ctx.fillRect(x+10,H/2-3,34,6);for(const[x,y]of[[.1,.12],[.88,.16],[.12,.86],[.9,.84],[.62,.08],[.4,.93]])bush(W*x,H*y,22,'#3f9048');for(let p=0;p<2;p++)inHalf(p,()=>{for(let i=0;i<14;i++){ctx.fillStyle=i%2?'#fff':COL[1-p];ctx.fillRect(i*W/14,H-42,W/14,8);}});});
      for(const c of cars){ctx.save();ctx.translate(c.x,laneY(c.l));if(c.dir<0)ctx.rotate(Math.PI);const L=c.len=Math.round(c.len/12)*12,k=spr('coche'+c.c+L,L+16,66,()=>{ctx.translate(L/2+8,31);ctx.fillStyle='rgba(0,0,0,.3)';rrect(-L/2,-18,L+3,46,13);ctx.fill();ctx.fillStyle='#17171c';for(const x of[-L*.34,L*.22])for(const y of[-26,18]){rrect(x,y,17,8,3);ctx.fill();}ctx.fillStyle=mx(c.c,0,.45);rrect(-L/2,-22,L,44,13);ctx.fill();ctx.fillStyle=_lg(0,-20,0,20,mx(c.c,1,.3),c.c,mx(c.c,0,.15));rrect(-L/2+2,-20,L-4,40,11);ctx.fill();ctx.fillStyle='#232b3a';rrect(-L*.3,-15,L*.55,30,8);ctx.fill();ctx.fillStyle=mx(c.c,1,.12);rrect(-L*.2,-15,L*.3,30,4);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';rrect(L*.14,-12,5,12,2);ctx.fill();ctx.fillStyle='#fff3b0';ctx.fillRect(L/2-6,-17,5,9);ctx.fillRect(L/2-6,8,5,9);ctx.fillStyle='#ff5a4a';ctx.fillRect(-L/2+1,-17,4,9);ctx.fillRect(-L/2+1,8,4,9);});ctx.drawImage(k.cv,-L/2-8,-31,k.w,k.h);ctx.restore();}
      pl.forEach((q,p)=>{if(q.dead>0){E('💥',q.x(),q.y,40);return;}const mv=[...held.values()].includes(p);person(q.x(),q.y,p?1.57:-1.57,PR+3,COL[p],{hair:p?'#2b2b30':'#8a5a2c',step:mv?performance.now()/60:0});});
      for(let p=0;p<2;p++)inHalf(p,()=>T('Mantén pulsado para avanzar',W/2,H-18,15,'#fff'));}
  };
},{help:'Mantén pulsado para cruzar la carretera sin que te atropellen'});

/* ---- BAMBÚ SHURIKEN: corta todos los bambús del otro ---- */
redef('bamboo',()=>{
  const N=7;let bam,sh=[],cool=[0,0];
  return{
    init(){bam=[0,1].map(()=>Array.from({length:N},()=>true));},
    score:()=>[bam[1].filter(b=>!b).length,bam[0].filter(b=>!b).length],
    up(id,x,y,i){const p=sideOf(i.sy);if(cool[p]>0||ended)return;const l=Math.hypot(i.dx,i.dy);if(l<25)return;cool[p]=.35;sh.push({x:i.sx,y:i.sy,vx:i.dx/l*800,vy:i.dy/l*800,p,r:0});beep(500,.03);},
    update(dt){cool[0]-=dt;cool[1]-=dt;const bw=W/N;
      for(const k of sh){k.x+=k.vx*dt;k.y+=k.vy*dt;k.r+=dt*18;if(k.x<6||k.x>W-6){k.vx*=-1;k.x=clamp(k.x,6,W-6);}
        const o=1-k.p,inRow=o==0?k.y>H-84:k.y<84;if(inRow){const c=Math.floor(k.x/bw);if(c>=0&&c<N&&bam[o][c]){bam[o][c]=false;k.gone=true;spark(k.x,k.y,COL[o],18,300);puff(k.x,k.y,'#8fdc9a',4);beep(900,.06,'square',.07);buzz(30);if(bam[o].every(b=>!b))later(()=>endRound(k.p,'¡Todo el bambú cortado!'),500);}}
        for(const q of sh)if(q!==k&&!q.gone&&!k.gone&&q.p!=k.p&&Math.hypot(q.x-k.x,q.y-k.y)<22){q.gone=k.gone=true;beep(1500,.04);}}
      sh=sh.filter(k=>!k.gone&&k.y>-30&&k.y<H+30);},
    draw(){scene('sunset','#24573f','#8fc77a','#24573f');still('bosque',()=>{const r=seeded(7);for(let i=0;i<16;i++){const x=r()*W,w=5+r()*8;ctx.fillStyle=`rgba(${20+r()*30|0},${80+r()*50|0},60,.28)`;ctx.fillRect(x,0,w,H);ctx.fillStyle='rgba(0,0,0,.12)';for(let y=r()*60;y<H;y+=70)ctx.fillRect(x-1,y,w+2,3);}for(let i=0;i<60;i++){ctx.save();ctx.translate(r()*W,r()*H);ctx.rotate(r()*6);ctx.fillStyle='rgba(30,90,55,.28)';ell(0,0,13,3.5);ctx.restore();}vign(.3);});ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(0,H/2-2,W,4);const bw=W/N;
      for(let p=0;p<2;p++)inHalf(p,()=>{for(let c=0;c<N;c++){const x=c*bw+bw/2;if(!bam[p][c]){ctx.fillStyle='rgba(0,0,0,.25)';rrect(x-bw*.35,H-18,bw*.7,18,6);ctx.fill();continue;}
        const k=spr('bambu'+p,bw,112,()=>{const X=bw/2,w=bw*.52,g=COL[p];ctx.fillStyle=INK;rrect(X-w/2-3,8,w+6,110,8);ctx.fill();ctx.fillStyle=_lg(X-w/2,0,X+w/2,0,mx(g,0,.15),mx(g,1,.35),g,mx(g,0,.25));rrect(X-w/2,11,w,110,6);ctx.fill();for(const y of[42,76]){ctx.fillStyle=INK;rrect(X-w/2-4,y,w+8,8,4);ctx.fill();ctx.fillStyle=mx(g,1,.3);rrect(X-w/2-1,y+2,w+2,4,2);ctx.fill();}ctx.fillStyle=mx(g,1,.6);ell(X,13,w*.38,3);ctx.fillStyle='#5fc46a';for(const s of[-1,1]){ctx.save();ctx.translate(X+s*w*.5,34);ctx.rotate(s*-.6);ell(s*6,0,9,3.5);ctx.restore();}});ctx.drawImage(k.cv,x-bw/2,H-100,k.w,k.h);}
        T('Desliza para lanzar shurikens',W/2,H-122,15,'rgba(255,255,255,.55)');});
      for(const k of sh){ctx.save();ctx.translate(k.x,k.y);ctx.rotate(k.r);const c=spr('shu'+k.p,52,52,()=>{ctx.translate(26,26);for(const[q,cl]of[[23,INK],[18,'#dfe6ee']]){ctx.fillStyle=cl;ctx.beginPath();for(let i=0;i<4;i++){const a=i*1.5708;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);ctx.lineTo(Math.cos(a+.6)*q*.4,Math.sin(a+.6)*q*.4);}ctx.fill();}circleFlat(0,0,7,INK);circleFlat(0,0,4.5,COL[k.p]);});ctx.drawImage(c.cv,-26,-26,c.w,c.h);ctx.restore();}}
  };
},{help:'Desliza para lanzar shurikens y corta todo el bambú del otro'});

/* ---- FESTIVAL EXPLOSIVO: dispara cohetes al dragón ---- */
redef('bomber',()=>{
  let segs=[],t=0,rk=[],sc=[0,0],aim=[0,0],cool=[0,0],pops=[];const PTS=10,N=14,SR=20;
  return{
    score:()=>sc,
    init(){},
    update(dt){t+=dt;segs=[];for(let i=0;i<N;i++){const s=t*110-i*SR*1.5,x=((s%(W+N*SR*2))+W+N*SR*2)%(W+N*SR*2)-N*SR;segs.push({x,y:H/2+Math.sin((x/W)*Math.PI*3+t*1.5)*H*.08,i});}
      for(let p=0;p<2;p++){aim[p]=Math.sin(t*1.6+p*1.7)*1.0;cool[p]-=dt;}
      for(const r of rk){r.x+=r.vx*dt;r.y+=r.vy*dt;for(const s of segs)if(!r.gone&&Math.hypot(r.x-s.x,r.y-s.y)<SR+6){r.gone=true;sc[r.p]+=s.i==0?2:1;pops.push({x:r.x,y:r.y,t:.5,p:r.p});for(const cc of[COL[r.p],'#ffe066','#ffffff'])spark(r.x,r.y,cc,11,360);beep(s.i==0?1200:800,.1,'square',.08);buzz(25);
          if(sc[r.p]>=PTS)later(()=>endRound(r.p,`${sc[0]} – ${sc[1]}`),500);}}
      rk=rk.filter(r=>!r.gone&&r.y>-30&&r.y<H+30&&r.x>-30&&r.x<W+30);for(const q of pops)q.t-=dt;pops=pops.filter(q=>q.t>0);},
    down(id,x,y,live){if(!live)return;const p=sideOf(y);if(cool[p]>0)return;cool[p]=.4;const a=aim[p],dir=p==0?-1:1;rk.push({x:W/2,y:p==0?H-70:70,vx:Math.sin(a)*650*(p==0?1:-1),vy:Math.cos(a)*650*dir,p});beep(300,.08,'sawtooth',.06);},
    draw(){scene('space','#1c1a48');still('ciudad',()=>{for(let p=0;p<2;p++)inHalf(p,()=>{const r=seeded(4+p);for(let x=0;x<W;x+=30){const h=H*(.05+r()*.09);ctx.fillStyle='#120f2c';ctx.fillRect(x,H-h,30,h);ctx.fillStyle='rgba(255,215,120,.75)';for(let y=H-h+7;y<H-6;y+=12)for(const q of[6,17])if(r()<.45)ctx.fillRect(x+q,y,6,6);}for(let i=0;i<7;i++){const x=W*(.07+i*.143);glow(x,H-H*.16,20,'#ff7a3c',.8);ctx.fillStyle='#e8432f';ell(x,H-H*.16,8,10);ctx.fillStyle='#ffd27a';ctx.fillRect(x-4,H-H*.16-12,8,3);ctx.fillRect(x-4,H-H*.16+9,8,3);}ctx.strokeStyle='rgba(255,220,160,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,H*.82);ctx.quadraticCurveTo(W/2,H*.835,W,H*.82);ctx.stroke();});});
      for(let i=segs.length-1;i>=0;i--){const s=segs[i];if(s.x<-60||s.x>W+60)continue;const nx=segs[i-1]||{x:s.x+10,y:s.y+Math.cos(t)*2},an=Math.atan2(nx.y-s.y,nx.x-s.x),hd=i==0,c=spr(hd?'dcab':'dcue'+(i%2),96,96,()=>{ctx.translate(48,48);const g=i%2?'#2fb86a':'#26a05c';if(!hd){for(const k of[-1,1]){ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(-11,k*14);ctx.lineTo(-4,k*(SR+17));ctx.lineTo(11,k*14);ctx.fill();ctx.fillStyle='#ffc94a';ctx.beginPath();ctx.moveTo(-7,k*15);ctx.lineTo(-3,k*(SR+11));ctx.lineTo(7,k*15);ctx.fill();}circleFlat(0,0,SR+3,INK);circleFlat(0,0,SR,_rg(-5,-6,2,0,0,SR,'#8df0b0',g));ctx.strokeStyle='rgba(0,70,30,.4)';ctx.lineWidth=2.5;for(const q of[-6,3]){ctx.beginPath();ctx.arc(q-8,0,12,-1,1);ctx.stroke();}}
          else{ctx.strokeStyle='#ffc94a';ctx.lineCap='round';ctx.lineWidth=3.5;for(const k of[-1,1]){ctx.beginPath();ctx.moveTo(26,k*8);ctx.quadraticCurveTo(38,k*22,22,k*34);ctx.stroke();ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(-6,k*14);ctx.lineTo(-32,k*30);ctx.lineTo(-14,k*8);ctx.fill();ctx.fillStyle='#ffe7a8';ctx.beginPath();ctx.moveTo(-8,k*14);ctx.lineTo(-26,k*25);ctx.lineTo(-13,k*10);ctx.fill();}ctx.fillStyle=INK;ell(4,0,31,24);ctx.fillStyle=_rg(0,-8,3,4,0,30,'#9af7bd','#2fb86a');ell(4,0,28,21);ctx.fillStyle=INK;circleFlat(29,-5,2.2,INK);circleFlat(29,5,2.2,INK);for(const k of[-1,1]){circleFlat(9,k*11,8.5,INK);circleFlat(9,k*11,6.5,'#fff');circleFlat(12,k*11,3.2,'#d7261e');}}});ctx.save();ctx.translate(s.x,s.y);ctx.rotate(an);ctx.drawImage(c.cv,-48,-48,c.w,c.h);ctx.restore();}
      for(const r of rk){ctx.save();ctx.translate(r.x,r.y);ctx.rotate(Math.atan2(r.vy,r.vx));ctx.fillStyle=INK;rrect(-16,-7,32,14,6);ctx.fill();ctx.fillStyle=COL[r.p];rrect(-13,-4,26,8,4);ctx.fill();glow(-20,0,20,'#ff9a3c',1);ctx.fillStyle='#ffb347';ctx.beginPath();ctx.moveTo(-16,-5);ctx.lineTo(-28,0);ctx.lineTo(-16,5);ctx.fill();ctx.restore();}
      for(const q of pops){ring(q.x,q.y,40*(1-q.t*2+.2),COL[q.p],5);}
      for(let p=0;p<2;p++)inHalf(p,()=>{const x=W/2,y=H-70;ctx.save();ctx.translate(x,y);ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.setLineDash([5,9]);ctx.beginPath();ctx.moveTo(Math.sin(aim[p])*62,-Math.cos(aim[p])*62);ctx.lineTo(Math.sin(aim[p])*190,-Math.cos(aim[p])*190);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle=INK;ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.lineTo(Math.cos(a)*38,Math.sin(a)*38);}ctx.fill();
        ctx.fillStyle='#7a4a30';ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.lineTo(Math.cos(a)*31,Math.sin(a)*31);}ctx.fill();ctx.rotate(aim[p]);ctx.fillStyle=INK;ctx.fillRect(-9,-60,18,48);ctx.fillStyle=COL[p];ctx.fillRect(-5,-56,10,40);ctx.restore();
        T('Toca para disparar',W/2,H-14,14,'rgba(255,255,255,.6)');});}
  };
},{help:'Toca para lanzar cohetes al dragón. ¡La cabeza vale doble!'});

/* ---- MAESTRÍA DEL ARCO: arcos enfrentados y diana que se mueve ---- */
redef('bowduel',()=>{
  let tg,t=0,ar=[],aim=[null,null],sc=[0,0],pops=[];const PTS=10;
  return{
    score:()=>sc,init(){tg={x:W/2,y:H/2,r:27};},
    update(dt){t+=dt;tg={x:W/2+Math.sin(t*1.3)*W*.32,y:H/2+Math.sin(t*2.1)*H*.12,r:27};
      for(const a of ar){a.x+=a.vx*dt;a.y+=a.vy*dt;if(!a.hit&&Math.hypot(a.x-tg.x,a.y-tg.y)<tg.r+4){a.hit=true;const pts=Math.hypot(a.x-tg.x,a.y-tg.y)<11?3:1;sc[a.p]+=pts;spark(a.x,a.y,pts>1?'#ffe066':'#ffffff',pts>1?20:9,260);pops.push({x:a.x,y:a.y,t:.6,s:'+'+pts,p:a.p});beep(pts>1?1100:800,.08,'triangle',.08);
          if(sc[a.p]>=PTS)later(()=>endRound(a.p,`${sc[0]} – ${sc[1]}`),400);}}
      ar=ar.filter(a=>!a.hit&&a.y>-40&&a.y<H+40&&a.x>-40&&a.x<W+40);for(const q of pops)q.t-=dt;pops=pops.filter(q=>q.t>0);},
    down(id,x,y,live){if(!live)return;const p=sideOf(y);if(!aim[p])aim[p]={id,sx:x,sy:y,x,y};},
    move(id,x,y){for(const a of aim)if(a&&a.id===id){a.x=x;a.y=y;}},
    up(id){for(let p=0;p<2;p++){const a=aim[p];if(!a||a.id!==id)continue;aim[p]=null;const dx=a.sx-a.x,dy=a.sy-a.y,l=Math.hypot(dx,dy);if(l<20)continue;const bx=W/2,by=p==0?H-80:80,sp=600+Math.min(l,150)*4;
      ar.push({x:bx,y:by,vx:dx/l*sp,vy:dy/l*sp,p});beep(600,.05,'triangle',.06);}},
    draw(){scene('grass','#5fa04a',16);still('tiro',()=>{for(let p=0;p<2;p++)inHalf(p,()=>{ctx.fillStyle='rgba(120,75,35,.55)';ctx.fillRect(0,H-124,W,124);ctx.fillStyle='#fff';ctx.fillRect(0,H-126,W,4);});for(const[x,y]of[[.07,.24],[.93,.27],[.06,.72],[.94,.76]])bush(W*x,H*y,24,'#3c8a45');});
      bull(tg.x,tg.y,tg.r+5,['#8a5a30']);bull(tg.x,tg.y,tg.r+1,['#ffffff','#3f8fd2','#e53935','#ffe066']);
      for(const a of ar){ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(a.vy,a.vx));const c=spr('flecha'+a.p,60,18,()=>{ctx.translate(40,9);ctx.fillStyle='#7a4a24';ctx.fillRect(-32,-2,36,4);ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(17,0);ctx.lineTo(1,-7);ctx.lineTo(5,0);ctx.lineTo(1,7);ctx.fill();ctx.fillStyle='#dfe6ee';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(4,-4);ctx.lineTo(7,0);ctx.lineTo(4,4);ctx.fill();ctx.fillStyle=COL[a.p];ctx.beginPath();ctx.moveTo(-38,-7);ctx.lineTo(-24,-7);ctx.lineTo(-18,0);ctx.lineTo(-24,7);ctx.lineTo(-38,7);ctx.lineTo(-32,0);ctx.fill();});ctx.drawImage(c.cv,-40,-9,c.w,c.h);ctx.restore();}
      for(const q of pops)TS(q.s,q.x,q.y-30*(1-q.t),26,COL[q.p]);
      for(let p=0;p<2;p++){const a=aim[p],bx=W/2,by=p==0?H-80:80;let ang=p==0?-Math.PI/2:Math.PI/2,pull=0;if(a){const dx=a.sx-a.x,dy=a.sy-a.y;if(Math.hypot(dx,dy)>5){ang=Math.atan2(dy,dx);pull=Math.min(Math.hypot(dx,dy),150)/150;}}
        if(pull>0){for(let i=1;i<9;i++)disc(bx+Math.cos(ang)*(50+i*24),by+Math.sin(ang)*(50+i*24),4.5-i*.35,'#fff');}ctx.save();ctx.translate(bx,by);ctx.rotate(ang+Math.PI/2);ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=12;ctx.beginPath();ctx.arc(0,30,52,Math.PI*1.15,Math.PI*1.85);ctx.stroke();ctx.strokeStyle=COL[p];ctx.lineWidth=7;ctx.stroke();
        ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(Math.cos(Math.PI*1.15)*52,30+Math.sin(Math.PI*1.15)*52);ctx.lineTo(0,-8+pull*40);ctx.lineTo(Math.cos(Math.PI*1.85)*52,30+Math.sin(Math.PI*1.85)*52);ctx.stroke();ctx.fillStyle='#7a4a24';ctx.fillRect(-2,-34+pull*40,4,28);ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(0,-46+pull*40);ctx.lineTo(7,-32+pull*40);ctx.lineTo(-7,-32+pull*40);ctx.fill();ctx.restore();}
      for(let p=0;p<2;p++)inHalf(p,()=>T('Arrastra hacia atrás y suelta',W/2,H-20,14,'rgba(255,255,255,.55)'));}
  };
},{cd:true,help:'Arrastra hacia atrás y suelta para disparar a la diana. El centro vale 3'});

/* ---- SAQUEADOR: tira del dinero hacia tu caja fuerte ---- */
redef('looter',()=>{
  let pos=0,sc=[0,0],wait=0,flash=[0,0],coin=null,coinT=2,boost=[0,0];const PTS=3;
  return{
    score:()=>sc,
    update(dt){flash[0]-=dt;flash[1]-=dt;boost[0]-=dt;boost[1]-=dt;if(wait>0){wait-=dt;if(wait<=0)pos=0;return;}coinT-=dt;if(coinT<=0&&!coin){coin={p:ri(0,1),x:rnd(60,W-60),t:1.5};}if(coin){coin.t-=dt;if(coin.t<=0){coin=null;coinT=rnd(2,4);}}},
    down(id,x,y,live){if(!live||wait>0)return;const p=sideOf(y);if(coin&&coin.p==p){const cy=p==0?H*.8:H*.2;if(Math.hypot(x-coin.x,y-cy)<40){boost[p]=2;coin=null;coinT=rnd(2,4);beep(1200,.1,'sine',.1);return;}}
      pos+=(p==0?1:-1)*(boost[p]>0?.07:.04);flash[p]=.08;beep(p?300:420,.03,'square',.04);
      if(Math.abs(pos)>=1){const w=pos>0?0:1;sc[w]++;wait=1.2;for(let i=0;i<3;i++)spark(W/2,w==0?H-60:60,'#ffd54a',14,380);beep(1000,.2,'triangle',.1);buzz(60);if(sc[w]>=PTS)later(()=>endRound(w,`${sc[0]} – ${sc[1]}`),600);}},
    draw(){scene('tiles','#4a3f6b','#413760');const by=H/2+pos*(H/2-110);
      const safe=(y,p)=>{const c=spr('caja'+p,132,112,()=>{ctx.fillStyle='rgba(0,0,0,.35)';rrect(8,14,118,94,12);ctx.fill();ctx.fillStyle=INK;rrect(6,6,120,94,12);ctx.fill();ctx.fillStyle=_lg(0,10,0,96,mx(COL[p],1,.25),mx(COL[p],0,.18));rrect(11,11,110,84,9);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=4;rrect(20,20,92,66,7);ctx.stroke();circleFlat(66,53,24,INK);circleFlat(66,53,20,'#cfd8e3');ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.lineCap='round';for(let i=0;i<3;i++){const a=i*1.047;ctx.beginPath();ctx.moveTo(66-Math.cos(a)*17,53-Math.sin(a)*17);ctx.lineTo(66+Math.cos(a)*17,53+Math.sin(a)*17);ctx.stroke();}circleFlat(66,53,6,'#ffd54a');for(const[x,y]of[[27,27],[105,27],[27,79],[105,79]])circleFlat(x,y,3.4,'#fff');});ctx.drawImage(c.cv,W/2-66,y-53,c.w,c.h);};
      safe(H-50,0);safe(50,1);
      for(let p=0;p<2;p++){const sy=p==0?H-96:96;ctx.strokeStyle=INK;ctx.lineWidth=16;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(W/2,sy);ctx.lineTo(W/2,by+(p==0?20:-20));ctx.stroke();ctx.strokeStyle=COL[p];ctx.lineWidth=9;ctx.stroke();
        circle(W/2,by+(p==0?24:-24),18,INK);circle(W/2,by+(p==0?24:-24),13,flash[p]>0?'#fff':COL[p]);}
      glow(W/2,by,56,'#ffd54a',.8);E('💰',W/2+(flash[0]>0?2:0)-(flash[1]>0?2:0),by,66);
      if(coin){const cy=coin.p==0?H*.8:H*.2;circle(coin.x,cy,26,INK);circle(coin.x,cy,21,'#ffd43b');glow(coin.x,cy,46,'#ffe066',.8);E('⚡',coin.x,cy,28);}
      for(let p=0;p<2;p++)inHalf(p,()=>TS(boost[p]>0?'¡TURBO!':'¡Toca muy rápido para tirar!',W/2,H*.7,20,boost[p]>0?'#ffd43b':'#fff'));}
  };
},{help:'¡Toca muy rápido para llevar el dinero a tu caja fuerte! El rayo da turbo'});

/* ---- PENALTIS en tiempo real: el que chuta desliza, el portero se lanza ---- */
redef('penalty',()=>{
  let k=0,ph='aim',ball,keeper,goals=[0,0],hist=[[],[]],msg='',msgT=0,gw;
  const sh=()=>k%2,kp=()=>1-sh(),goalY=()=>kp()==0?H-40:40;
  function setup(){const s=sh();ball={x:W/2,y:s==0?H*.7:H*.3,vx:0,vy:0};keeper={x:W/2,tx:W/2,dive:0};ph='aim';}
  function finished(){const a=hist[0].length,b=hist[1].length;if(a<5||b<5)return goals[0]+(5-a)<goals[1]||goals[1]+(5-b)<goals[0];return a==b&&goals[0]!=goals[1];}
  return{
    score:()=>goals,
    init(){gw=W*.6;setup();},
    up(id,x,y,i){const p=sideOf(i.sy),l=Math.hypot(i.dx,i.dy);if(l<25)return;
      if(p==sh()&&ph=='aim'){const dirOK=sh()==0?i.dy<0:i.dy>0;if(!dirOK)return;const sp=Math.min(l*4.5,1000)+300;ball.vx=i.dx/l*sp;ball.vy=i.dy/l*sp;ph='fly';beep(300,.08,'square',.07);}
      else if(p==kp()&&(ph=='fly'||ph=='aim')&&keeper.dive==0&&Math.abs(i.dx)>Math.abs(i.dy)){keeper.tx=clamp(keeper.x+Math.sign(i.dx)*gw*.42,W/2-gw/2+30,W/2+gw/2-30);keeper.dive=1;beep(500,.05);}},
    update(dt){if(msgT>0){msgT-=dt;if(msgT<=0){k++;if(finished()){endRound(goals[0]>goals[1]?0:1,`${goals[0]} – ${goals[1]}`);return;}setup();}return;}
      keeper.x+=clamp(keeper.tx-keeper.x,-900*dt,900*dt);
      if(ph=='fly'){ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;const gy=goalY();
        if(kp()==0?ball.y>=gy-30:ball.y<=gy+30){const inGoal=Math.abs(ball.x-W/2)<gw/2,saved=Math.abs(ball.x-keeper.x)<(keeper.dive?60:40);const goal=inGoal&&!saved;
          if(goal){goals[sh()]++;confetti2(kp()==0?H:0,COL[sh()]);}else if(saved)spark(ball.x,ball.y,'#fff',16,260);hist[sh()].push(goal);msg=!inGoal?'¡Fuera!':saved?'¡PARADA!':'¡GOOOL!';msgT=1.4;ph='end';beep(goal?900:200,.3,goal?'triangle':'sawtooth',.09);buzz(goal?80:150);}}},
    draw(){campo(40,H-40,gw,40);
      const gy=goalY(),dir=kp()==0?-1:1,ky=gy+dir*26;ctx.save();ctx.translate(keeper.x,ky);if(kp()==1)ctx.rotate(Math.PI);{const mv=keeper.dive&&Math.abs(keeper.tx-keeper.x)>4,s=Math.sign(keeper.tx-W/2)*(kp()?-1:1);if(keeper.dive)ctx.rotate(s*(mv?.9:.55));ctx.scale(1,1);person(0,0,-Math.PI/2,28,'#ffb52e',{gloves:'#ffffff',hair:'#2b2b30'});ctx.fillStyle=COL[kp()];ctx.fillRect(-15,8,30,5);}ctx.restore();
      if(ph=='aim'){const s=sh();person(ball.x-26,ball.y+(s==0?46:-46),s==0?-1.2:1.95,22,COL[s]);glow(ball.x,ball.y,32+3*Math.sin(performance.now()/180),'#ffe066',.7);}football(ball.x,ball.y,14,(ball.x+ball.y)/14);
      for(let p=0;p<2;p++)inHalf(p,()=>{hist[p].forEach((g,i)=>T(g?'●':'✕',W*.25+i*22,H/2+28,20,g?'#7CFC9A':'#ff8a80'));
        if(msgT>0)TS(msg,W/2,H*.62,40,'#ffe066');else TS(p==sh()?'Desliza el balón hacia la portería':'Desliza a un lado para lanzarte',W/2,H*.62,18,'#fff');});}
  };
},{cd:false,help:'El que chuta desliza el balón. El portero desliza a un lado para lanzarse'});

/* ---- VÓLEY CANGREJO visto desde arriba, con red en el centro ---- */
redef('crabvolley',()=>{
  let cr,ball,sc=[0,0],wait=1,serve=0,last=0;const PTS=5,GZ=900,CR=30;
  function srv(){const p=serve,c=cr[p];ball={x:c.x,y:c.y+(p==0?-12:12),z:240,vx:0,vy:0,vz:0,spin:0};last=p;wait=.9;}
  return{
    score:()=>sc,
    init(){cr=[{x:W/2,y:H*.82,tx:W/2,ty:H*.82,sx:0},{x:W/2,y:H*.18,tx:W/2,ty:H*.18,sx:0}];srv();},
    down(id,x,y){const p=sideOf(y);cr[p].tx=x;cr[p].ty=p==0?clamp(y,H/2+40,H-30):clamp(y,30,H/2-40);},
    move(id,x,y){const p=sideOf(y),c=cr[p];c.sx=x-c.tx;c.tx=x;c.ty=p==0?clamp(y,H/2+40,H-30):clamp(y,30,H/2-40);},
    update(dt){for(const c of cr){c.x+=clamp(c.tx-c.x,-600*dt,600*dt);c.y+=clamp(c.ty-c.y,-600*dt,600*dt);c.sx*=Math.pow(.01,dt);}
      if(wait>0){wait-=dt;return;}const b=ball;b.vz-=GZ*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vx+=b.spin*dt;
      if(b.x<14||b.x>W-14){b.vx*=-1;b.x=clamp(b.x,14,W-14);}
      cr.forEach((c,p)=>{const towardMe=p==0?(b.vy>=0||b.y>H/2):(b.vy<=0||b.y<H/2);if(b.z<70&&Math.hypot(b.x-c.x,b.y-c.y)<CR+16&&towardMe&&last!==p+10){
          const dir=p==0?-1:1,tx=rnd(W*.15,W*.85),ty=p==0?rnd(H*.12,H*.4):rnd(H*.6,H*.88),T2=1.1;b.vx=(tx-b.x)/T2;b.vy=(ty-b.y)/T2;b.vz=GZ*T2/2;b.z=Math.max(b.z,10);b.spin=clamp(c.sx*8,-500,500);last=p+10;puff(b.x,b.y,'#f3dfb0',4);beep(600,.04,'square',.06);}});
      if(b.z<=0){const side=b.y>H/2?0:1,w=1-side;sc[w]++;serve=side;puff(b.x,b.y,'#e9cf95',8);beep(w?330:660,.25,'triangle',.08);buzz(60);if(sc[w]>=PTS){wait=99;later(()=>endRound(w,`${sc[0]} – ${sc[1]}`),500);}else srv();}},
    draw(){scene('sand','#edc77f');still('playa',()=>{ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(16,16,W-32,H-32);ctx.strokeStyle='#3f8fd2';ctx.lineWidth=5;ctx.strokeRect(16,16,W-32,H-32);const r=seeded(8);for(let i=0;i<6;i++){const x=i%2?W*.93:W*.07,y=H*(.1+i*.16);ctx.fillStyle=['#ff8f70','#fff','#ffb3c7'][i%3];ctx.beginPath();for(let k=0;k<10;k++){const a=k*.628,q=k%2?5:12;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}ctx.fill();}});ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(0,H/2+5,W,8);
      ctx.strokeStyle=INK;ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(0,H/2);ctx.lineTo(W,H/2);ctx.stroke();ctx.strokeStyle='#e9e4d0';ctx.lineWidth=4;ctx.stroke();circle(8,H/2,10,INK);circle(W-8,H/2,10,INK);
      const b=ball;disc(b.x,b.y,13+b.z*.03,'rgba(0,0,0,.28)');ring(b.x,b.y,20+b.z*.12,'rgba(255,255,255,.75)',2.5);if(b.vz<0||b.z>60){const T0=(b.vz+Math.sqrt(b.vz*b.vz+2*GZ*b.z))/GZ,lx=clamp(b.x+b.vx*T0,14,W-14),ly=b.y+b.vy*T0;if(wait<=0){ctx.strokeStyle='#e23b35';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(lx-9,ly-9);ctx.lineTo(lx+9,ly+9);ctx.moveTo(lx+9,ly-9);ctx.lineTo(lx-9,ly+9);ctx.stroke();}}
      cr.forEach((c,p)=>{ctx.save();ctx.translate(c.x,c.y);if(p)ctx.rotate(Math.PI);for(const s of[-1,1]){ctx.strokeStyle=INK;ctx.lineWidth=5;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(s*CR*.6,4+i*7);ctx.lineTo(s*CR*1.3,10+i*9);ctx.stroke();}
          circle(s*CR*.9,-CR*.9,11,INK);circle(s*CR*.9,-CR*.9,8,COL[p]);}circle(0,0,CR,INK);circle(0,0,CR-4,COL[p]);circle(-9,-CR+4,6,'#fff');circle(9,-CR+4,6,'#fff');circle(-9,-CR+4,3,INK);circle(9,-CR+4,3,INK);ctx.restore();});
      const s=1+b.z/220;{const c=spr('playa',64,64,()=>{ctx.translate(32,32);circleFlat(0,0,30,INK);const C=['#ffffff','#ffd54a','#ffffff','#e53935','#ffffff','#3f8fd2'];C.forEach((cl,i)=>{ctx.fillStyle=cl;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,27,i*1.047,(i+1)*1.047+.02);ctx.fill();});ctx.fillStyle=_rg(-9,-10,2,0,0,28,'rgba(255,255,255,.6)','rgba(255,255,255,0)','rgba(0,0,0,.25)');ctx.beginPath();ctx.arc(0,0,27,0,7);ctx.fill();circleFlat(0,0,4,'#fff');}),q=17*s;ctx.save();ctx.translate(b.x,b.y-b.z*.25);ctx.rotate((b.x+b.y)/50);ctx.drawImage(c.cv,-q*1.07,-q*1.07,q*2.14,q*2.14);ctx.restore();}}
  };
},{help:'Mueve tu cangrejo bajo la pelota. Desliza al golpear para darle efecto'});


/* ---- PIMPÓN realista: palas con mango, bote en la mesa, red y efecto ---- */
redef('pong',()=>{
  let x0,x1,y0,y1,ball,pad,sc=[0,0],server=0,h=-1,bounces=0,state='serve',msg='',msgT=0,points=0;
  const G=1500,NETZ=16,PR=34,PTS=7;
  const onTable=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
  function newServe(){const p=server;ball={x:pad[p].x,y:p==0?y1+20:y0-20,z:45,vx:0,vy:0,vz:0,spin:0};state='serve';h=-1;bounces=0;}
  function point(w,m){if(state=='point')return;sc[w]++;points++;msg=m;msgT=1.2;state='point';beep(w?330:660,.2,'triangle',.08);buzz(50);
    if(points%2==0)server^=1;if(sc[w]>=PTS&&sc[w]-sc[1-w]>=2){later(()=>endRound(w,`${sc[0]} – ${sc[1]}`),900);}}
  function hit(p){const q=pad[p],b=ball,dir=p==0?-1:1,sp=clamp(620+Math.abs(q.vy)*.35,600,1250);
    const ly=H/2+dir*(H/2-y0)*rnd(.35,.75),t=Math.abs(ly-b.y)/sp;b.vy=dir*sp;
    b.vx=clamp((b.x-q.x)*5+q.vx*.25,-420,420);b.spin=clamp(q.vx*.9,-700,700);b.vz=G*t/2-b.z/t;h=p;bounces=0;state='rally';beep(520+Math.random()*80,.04,'square',.07);buzz(15);}
  return{
    score:()=>sc,_s:()=>({ball,state,h,bounces,sc,pad}),
    init(){x0=W*.12;x1=W*.88;y0=H*.13;y1=H*.87;pad=[{x:W/2,y:H-60,tx:W/2,ty:H-60,vx:0,vy:0,id:null},{x:W/2,y:60,tx:W/2,ty:60,vx:0,vy:0,id:null}];newServe();},
    down(id,x,y){const p=sideOf(y),q=pad[p];q.id=id;this.move(id,x,y);},
    move(id,x,y){for(let p=0;p<2;p++){const q=pad[p];if(q.id!==id)continue;q.tx=clamp(x,20,W-20);q.ty=p==0?clamp(y-36,H/2+40,H-30):clamp(y+36,30,H/2-40);}},
    up(id){for(const q of pad)if(q.id===id)q.id=null;},
    update(dt){for(const q of pad){const nx=q.x+(q.tx-q.x)*Math.min(1,dt*25),ny=q.y+(q.ty-q.y)*Math.min(1,dt*25);q.vx=q.vx*.6+((nx-q.x)/dt)*.4;q.vy=q.vy*.6+((ny-q.y)/dt)*.4;q.x=nx;q.y=ny;}
      if(state=='point'){msgT-=dt;if(msgT<=0&&!ended)newServe();return;}
      const b=ball;
      if(state=='serve'){const q=pad[server];b.x+=(q.x-b.x)*Math.min(1,dt*6);b.z=45+Math.sin(performance.now()/200)*8;
        const dir=server==0?-1:1;if(Math.hypot(b.x-q.x,b.y-q.y)<PR+10&&q.vy*dir>120)hit(server);
        return;}
      const N=3,st=dt/N;
      for(let s=0;s<N;s++){const py=b.y;b.vx+=b.spin*st;b.spin*=Math.pow(.3,st);b.x+=b.vx*st;b.y+=b.vy*st;b.vz-=G*st;b.z+=b.vz*st;
        if((py-H/2)*(b.y-H/2)<0&&b.z<NETZ){b.vy*=-.25;b.vx*=.3;b.y=H/2+(py>H/2?1:-1)*4;beep(160,.06,'sine',.06);}
        if(b.z<=0){b.z=0;if(onTable(b.x,b.y)){const side=b.y>H/2?0:1;b.vz=Math.abs(b.vz)*.82;beep(900,.03,'sine',.06);
            if(side==h){point(1-h,'¡Ha botado en tu lado!');return;}bounces++;if(bounces>=2){point(h,'¡Dos botes!');return;}}
          else{if(bounces>=1)point(h,'¡Punto!');else point(1-h,'¡Fuera!');return;}}
        for(let p=0;p<2;p++){const q=pad[p],toward=p==0?b.vy>0:b.vy<0;if(p!==h&&toward&&bounces>=1&&b.z<110&&Math.hypot(b.x-q.x,b.y-q.y)<PR+12){hit(p);break;}}}},
    draw(){scene('parquet','#a8623f');still('mesa',()=>{ctx.fillStyle='rgba(0,0,0,.35)';rrect(x0+4,y0+14,x1-x0+6,y1-y0+6,8);ctx.fill();ctx.fillStyle='#123c5c';rrect(x0-5,y0-5,x1-x0+10,y1-y0+14,8);ctx.fill();ctx.fillStyle=_lg(0,y0,0,y1,'#2f86c4','#2470aa','#2f86c4');ctx.fillRect(x0,y0,x1-x0,y1-y0);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.strokeRect(x0+3,y0+3,x1-x0-6,y1-y0-6);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W/2,y0);ctx.lineTo(W/2,y1);ctx.stroke();});
      ctx.fillStyle=INK;ctx.fillRect(x0-18,H/2-5,x1-x0+36,10);ctx.fillStyle='#e9e4d0';ctx.fillRect(x0-14,H/2-2,x1-x0+28,4);circle(x0-16,H/2,7,INK);circle(x1+16,H/2,7,INK);
      const b=ball,r=8*(1+b.z/200);ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(b.x+b.z*.3,b.y+b.z*.15,8,6,0,0,7);ctx.fill();
      const paddle=(q,p)=>{const tilt=clamp(q.vx/1500,-.5,.5),pw=PR*2.8,phh=PR*3.6,c=spr('pala'+p,pw,phh,()=>{ctx.translate(pw/2,PR*1.35);
        ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(6,10,PR,PR*1.05,0,0,7);ctx.fill();
        ctx.fillStyle=INK;rrect(-10,PR*.7,20,PR*1.25,7);ctx.fill();ctx.fillStyle='#c9925a';rrect(-6,PR*.75,12,PR*1.15,5);ctx.fill();ctx.fillStyle='#a8743f';ctx.fillRect(-6,PR*1.15,12,4);ctx.fillRect(-6,PR*1.4,12,4);
        ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(0,0,PR+4,PR*1.05+4,0,0,7);ctx.fill();ctx.fillStyle='#e8d2b0';ctx.beginPath();ctx.ellipse(0,0,PR+1,PR*1.05+1,0,0,7);ctx.fill();
        ctx.fillStyle=COL[p];ctx.beginPath();ctx.ellipse(0,0,PR-2,PR*1.05-2,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.12)';for(let i=-3;i<=3;i++)for(let k=-3;k<=3;k++)if(i*i+k*k<10)circleFlat(i*8,k*8,1.6,'rgba(0,0,0,.18)');});ctx.save();ctx.translate(q.x,q.y);ctx.rotate(tilt+(p?Math.PI:0));ctx.drawImage(c.cv,-pw/2,-PR*1.35,c.w,c.h);ctx.restore();};
      paddle(pad[1],1);if(b.z<60)paddle(pad[0],0);
      circle(b.x,b.y,r+2.5,INK);circle(b.x,b.y,r,'#fff');circle(b.x-r*.3,b.y-r*.3,r*.3,'#e8e8e8');
      if(b.z>=60)paddle(pad[0],0);
      for(let p=0;p<2;p++)inHalf(p,()=>{if(state=='point'&&msgT>0)TS(msg,W/2,H*.7,30,'#ffe066');else if(state=='serve'&&server==p)TS('¡Sacas tú! Mueve la pala hacia la pelota',W/2,H*.7,17,'#fff');});}
  };
},{help:'Mueve la pala con el dedo. La pelota tiene que botar una vez en cada lado. Desliza de lado para dar efecto',cd:true});
