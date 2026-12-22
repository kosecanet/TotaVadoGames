"use strict";
/* Bloque 2: Fruit merge, Wheelie, Snakes, Nuts and bolts, Brainrot/Animal stack, Ball run, Archery, Stampede, Toca empareja, Target practice, Gravity run, Brick blast, Bloques, Tennis */

/* ---- FRUIT MERGE (1 jugador, estilo "sandía") ---- */
const FRUITS=[
  {n:'arándano',c:'#3a7bd5',d:'#2457a3'},{n:'fresa',c:'#e8413c',d:'#b52a26'},{n:'frambuesa',c:'#d6336c',d:'#a51f4f'},{n:'melocotón',c:'#f8a58f',d:'#d97a63'},
  {n:'limón',c:'#f7dc4a',d:'#d4b42a'},{n:'ciruela',c:'#7d3f8f',d:'#5a2a68'},{n:'naranja',c:'#f7931e',d:'#d0720b'},{n:'manzana',c:'#e53935',d:'#b71c1c'},
  {n:'piña',c:'#f5c431',d:'#d19c12'},{n:'melón',c:'#b3d96b',d:'#86ad44'},{n:'sandía',c:'#2f8f3a',d:'#1d6b27'}];
function drawFruit(l,x,y,r,face){const f=FRUITS[l];ctx.save();ctx.translate(x,y);
  if(l==8){ctx.fillStyle='#4caf50';for(let i=-1;i<=1;i++){ctx.beginPath();ctx.ellipse(i*r*.22,-r*1.0,r*.12,r*.35,i*.4,0,7);ctx.fill();}}
  circle(0,0,r,f.d);circle(0,-r*.04,r*.93,f.c);
  ctx.save();ctx.beginPath();ctx.arc(0,-r*.04,r*.93,0,7);ctx.clip();
  if(l==10){ctx.strokeStyle='#1b5e20';ctx.lineWidth=r*.09;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.ellipse(i*r*.32,0,r*.12,r*.88,0,0,7);ctx.stroke();}}
  if(l==9){ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=r*.04;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*r*.3-r*.5,-r*.8);ctx.lineTo(i*r*.3+r*.5,r*.8);ctx.moveTo(i*r*.3+r*.5,-r*.8);ctx.lineTo(i*r*.3-r*.5,r*.8);ctx.stroke();}}
  if(l==8){ctx.strokeStyle='rgba(160,100,0,.45)';ctx.lineWidth=r*.05;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*r*.3-r*.6,-r*.8);ctx.lineTo(i*r*.3+r*.6,r*.8);ctx.stroke();}}
  if(l==1||l==2)for(let i=0;i<7;i++){const a=i*2.4,d=r*(.35+.4*((i*37)%10)/10);circle(Math.cos(a)*d,Math.sin(a)*d+r*.15,r*.05,'rgba(255,240,180,.8)');}
  circle(-r*.38,-r*.42,r*.3,'rgba(255,255,255,.28)');ctx.restore();
  if(l==0){ctx.fillStyle=f.d;ctx.beginPath();for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2;ctx.lineTo(Math.cos(a)*r*.32,-r*.78+Math.sin(a)*r*.16);}ctx.fill();}
  if([1,3,6,7].includes(l)){ctx.fillStyle=l==1?'#2e7d32':'#4caf50';ctx.beginPath();ctx.ellipse(r*.18,-r*.95,r*.28,r*.12,-.5,0,7);ctx.fill();if(l==1){ctx.beginPath();ctx.ellipse(-r*.18,-r*.95,r*.28,r*.12,.5,0,7);ctx.fill();}}
  if(face!==false){const e=Math.max(1.5,r*.075),ey=-r*.02;circle(-r*.28,ey,e,'#2b1d14');circle(r*.28,ey,e,'#2b1d14');
    ctx.strokeStyle='#2b1d14';ctx.lineWidth=Math.max(1.5,r*.06);ctx.lineCap='round';ctx.beginPath();ctx.arc(0,ey+r*.1,r*.14,.15*Math.PI,.85*Math.PI);ctx.stroke();
    circle(-r*.48,ey+r*.2,r*.1,'rgba(255,120,120,.35)');circle(r*.48,ey+r*.2,r*.1,'rgba(255,120,120,.35)');}
  ctx.restore();}
def('fruit','Fruit merge','🍉','#e0a83c',()=>{
  const RF=[.034,.046,.056,.069,.083,.097,.112,.128,.146,.166,.19];
  let fr,queue,cur,aimX,score,best,x0,x1,yb,lineY,cool,over,pops;
  const rad=l=>RF[l]*W;
  const rndL=()=>{const r=Math.random();return r<.35?0:r<.6?1:r<.8?2:r<.93?3:4;};
  return{
    init(){x0=W*.06;x1=W*.94;yb=H*.83;lineY=H*.31;fr=[];queue=[rndL(),rndL(),rndL()];cur=rndL();aimX=W/2;score=0;best=load('tv_fruit_best',0);cool=0;over=0;pops=[];},
    down(id,x,y){if(y<H*.2&&x>W*.78){this.init();return;}aimX=x;},move(id,x){aimX=x;},
    up(id,x,y){if(y<H*.2||cool>0||cur<0)return;const r=rad(cur);fr.push({x:clamp(x,x0+r,x1-r),y:lineY-r-6,vx:0,vy:0,r,l:cur,age:0,sc:1});cur=-1;cool=.55;beep(500,.04,'sine',.06);},
    update(dt){if(cool>0){cool-=dt;if(cool<=0){cur=queue.shift();queue.push(rndL());}}
      const N=6,h=dt/N;
      for(let s=0;s<N;s++){
        for(const f of fr){f.vy+=1500*h;f.x+=f.vx*h;f.y+=f.vy*h;f.vx*=.9995;}
        for(let it=0;it<3;it++){
          for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++){const a=fr[i],b=fr[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,md=a.r+b.r;if(d>=md)continue;
            const nx=dx/d,ny=dy/d,ma=a.r*a.r,mb=b.r*b.r,ov=md-d;a.x-=nx*ov*mb/(ma+mb);a.y-=ny*ov*mb/(ma+mb);b.x+=nx*ov*ma/(ma+mb);b.y+=ny*ov*ma/(ma+mb);
            const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const imp=-1.1*rv/(1/ma+1/mb);a.vx-=imp/ma*nx;a.vy-=imp/ma*ny;b.vx+=imp/mb*nx;b.vy+=imp/mb*ny;
              const tx=-ny,ty=nx,rt=(b.vx-a.vx)*tx+(b.vy-a.vy)*ty,ti=-rt*.05/(1/ma+1/mb);a.vx-=ti/ma*tx;a.vy-=ti/ma*ty;b.vx+=ti/mb*tx;b.vy+=ti/mb*ty;}}
          for(const f of fr){if(f.x<x0+f.r){f.x=x0+f.r;if(f.vx<0)f.vx*=-.15;}if(f.x>x1-f.r){f.x=x1-f.r;if(f.vx>0)f.vx*=-.15;}if(f.y>yb-f.r){f.y=yb-f.r;if(f.vy>0)f.vy*=-.1;f.vx*=.985;}}}}
      // fusiones
      outer:for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++){const a=fr[i],b=fr[j];if(a.l!=b.l||Math.hypot(a.x-b.x,a.y-b.y)>a.r+b.r+1)continue;
        fr.splice(j,1);fr.splice(i,1);const l=a.l+1;score+=(l+1)*(l+2)/2;
        if(l<FRUITS.length){const r=rad(l);fr.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:(a.vx+b.vx)/2,vy:Math.min(a.vy,b.vy,0)-40,r,l,age:1,sc:.6});}else score+=100;
        spark((a.x+b.x)/2,(a.y+b.y)/2,FRUITS[Math.min(l,10)].c,6+l*2,150+l*22);pops.push({pt:(l+1)*(l+2)/2,x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:a.r*1.6,t:.6,c:FRUITS[Math.min(l,10)].c});beep(380+l*70,.1,'sine',.1);buzz(15);break outer;}
      for(const f of fr){f.age+=dt;if(f.sc<1)f.sc=Math.min(1,f.sc+dt*4);}for(const p of pops)p.t-=dt;pops=pops.filter(p=>p.t>0);
      const danger=fr.some(f=>f.age>1.2&&f.y-f.r<lineY);over=danger?over+dt:Math.max(0,over-dt*2);
      if(score>best){best=score;save('tv_fruit_best',best);}
      if(over>2.2)endSolo(false,`Puntos: ${score} · Récord: ${best}`);},
    draw(){still('jar',()=>{ctx.fillStyle=_lg(0,0,0,H,'#cfeccf','#9fd0ae');ctx.fillRect(0,0,W,H);rays(W/2,H*.2,H,18,'rgba(255,255,255,.12)');for(const[x,y,s]of[[.04,.27,20],[.96,.25,22],[.03,.87,18],[.97,.88,20]])bush(W*x,H*y,s,'#5fae6c');ctx.fillStyle='rgba(60,40,10,.22)';rrect(x0-W*.05,lineY,x1-x0+W*.1,yb-lineY+H*.05,16);ctx.fill();});
      // marcadores
      const bw=W*.25,by=H*.045;ctx.fillStyle='#4a5248';rrect(W*.22,by,bw,H*.055,12);ctx.fill();rrect(W*.52,by,bw,H*.055,12);ctx.fill();
      T('PUNTOS',W*.22+bw/2,by+H*.016,13,'#fff');T(String(score),W*.22+bw/2,by+H*.037,22,'#fff');T('RÉCORD',W*.52+bw/2,by+H*.016,13,'#5fe0b0');T(String(best),W*.52+bw/2,by+H*.037,22,'#5fe0b0');
      circle(W*.88,by+H*.027,H*.033,'#fff');T('↻',W*.88,by+H*.03,H*.04,'#d77fa1');
      // cola de siguientes
      ctx.fillStyle='rgba(255,255,255,.45)';rrect(W*.52,H*.125,W*.42,H*.065,H*.033);ctx.fill();queue.forEach((l,i)=>drawFruit(l,W*.6+i*W*.12,H*.158,Math.min(rad(l),H*.026)));T('Siguientes',W*.3,H*.158,16,'#4a6a4f');
      // caja
      ctx.fillStyle='#fbe3b0';ctx.fillRect(x0,lineY-H*.015,x1-x0,yb-lineY+H*.015);ctx.fillStyle='rgba(247,200,140,.35)';const cs=(x1-x0)/14;
      for(let i=0;i<14;i++)if(i%2)ctx.fillRect(x0+i*cs,lineY-H*.015,cs,yb-lineY+H*.015);for(let y=lineY;y<yb;y+=cs*2)ctx.fillRect(x0,y,x1-x0,cs);
      ctx.fillStyle='#c8643f';rrect(x0-W*.045,lineY-H*.03,W*.045,yb-lineY+H*.07,W*.02);ctx.fill();rrect(x1,lineY-H*.03,W*.045,yb-lineY+H*.07,W*.02);ctx.fill();ctx.fillRect(x0-W*.045,yb,x1-x0+W*.09,H*.035);
      ctx.strokeStyle=over>0?`rgba(220,40,40,${.5+.5*Math.sin(performance.now()/90)})`:'#e8875e';ctx.lineWidth=5;ctx.setLineDash([18,14]);ctx.beginPath();ctx.moveTo(x0+6,lineY);ctx.lineTo(x1-6,lineY);ctx.stroke();ctx.setLineDash([]);
      // fruta actual + guía
      if(cur>=0&&!ended){const r=rad(cur),ax=clamp(aimX,x0+r,x1-r);for(let y=lineY+14;y<yb;y+=H*.028)circle(ax,y,3.5,'#5b84b1');drawFruit(cur,ax,lineY-r-6,r);}
      for(const f of fr)drawFruit(f.l,f.x,f.y,f.r*f.sc);for(const p of pops){if(p.t>.3)ring(p.x,p.y,p.r*(1.6-p.t),p.c,4);TS('+'+p.pt,p.x,p.y-(.6-p.t)*50,18+Math.min(16,p.pt/3),'#fff');}
      // evolución
      ctx.fillStyle='rgba(255,255,255,.45)';rrect(W*.03,H*.9,W*.94,H*.06,H*.03);ctx.fill();const step=W*.94/11;for(let l=0;l<11;l++)drawFruit(l,W*.03+step*(l+.5),H*.93,Math.min(step*.42,H*.022)*(.7+l*.03));}
  };
},{cd:false,solo:true});

/* ---- WHEELIE (cada uno en su mitad) ---- */
def('wheelie','Wheelie','🏍️','#6c7a89',()=>{
  let pl,t=0,held=new Map();const TL=20;
  return{
    init(){pl=[0,1].map(()=>({a:0,av:0,pts:0,crash:false,road:0}));},
    down(id,x,y,live){if(live)held.set(id,sideOf(y));},up(id){held.delete(id);},
    update(dt){t+=dt;const on=[false,false];for(const p of held.values())on[p]=true;
      pl.forEach((q,p)=>{if(q.crash)return;q.road+=dt*300;const ar=q.a*Math.PI/180;q.av+=((on[p]?520:0)-330*Math.cos(ar)-(q.a>30?q.a*2:0))*dt;q.a+=q.av*dt;
        if(q.a<=0){q.a=0;q.av=Math.max(0,q.av);}if(q.a>8)q.pts+=dt*(q.a>45?2:1)*10;if(q.a>=88){q.crash=true;beep(100,.4,'sawtooth',.1);buzz(150);}});
      if(t>=TL||pl.every(q=>q.crash)){const a=Math.floor(pl[0].pts),b=Math.floor(pl[1].pts);endRound(a==b?-1:a>b?0:1,`Azul ${a} m – Rojo ${b} m`);}},
    draw(){for(let p=0;p<2;p++)inHalf(p,()=>{const q=pl[p];ctx.save();ctx.beginPath();ctx.rect(0,H/2,W,H/2);ctx.clip();const g0=H*.88;
        {const k=spr('cielo',W,H/2,()=>{ctx.fillStyle=_lg(0,0,0,H*.4,'#4a6fd0','#f79a7a','#ffd9a0');ctx.fillRect(0,0,W,H/2);circleFlat(W*.7,H*.27,34,'#fff0c0');});ctx.drawImage(k.cv,0,H/2,k.w,k.h);}
        para('ciu',q.road*.12,g0-H*.2,H*.2,()=>{const r=seeded(4);ctx.fillStyle='rgba(90,70,130,.55)';for(let x=0;x<W;x+=26){const h=H*(.06+r()*.13);ctx.fillRect(x,H*.2-h,26,h);}});
        para('cas',q.road*.35,g0-H*.11,H*.11,()=>{const r=seeded(9),n=6,w=W/n;for(let i=0;i<n;i++){const h=H*(.05+r()*.05);ctx.fillStyle=['#3f4a78','#54407a','#36527e'][i%3];ctx.fillRect(i*w,H*.11-h,w-3,h);ctx.fillStyle='rgba(255,220,130,.8)';for(let a=0;a<3;a++)for(let b=0;b<4;b++)if(r()<.6)ctx.fillRect(i*w+8+a*(w/3.6),H*.11-h+7+b*14,8,8);}});
        para('car',q.road,g0,H*.12,()=>{ctx.fillStyle='#474b55';ctx.fillRect(0,0,W,H*.12);ctx.fillStyle='#c8ccd4';ctx.fillRect(0,0,W,6);ctx.fillStyle='#ffd54a';for(let i=0;i<5;i++)ctx.fillRect(i*W/5+8,H*.055,W/9,5);});
        const rx=W*.32,ry=g0-20;ctx.save();ctx.translate(rx,ry);ctx.rotate(q.crash?-1.5:-q.a*Math.PI/180);
        {const c=spr('moto'+p+(q.crash?1:0),150,130,()=>{ctx.translate(30,105);const cc=q.crash?'#777777':COL[p];ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(26,-14);ctx.lineTo(62,-14);ctx.moveTo(84,0);ctx.lineTo(68,-40);ctx.lineTo(60,-46);ctx.stroke();
            for(const x of[0,84]){circleFlat(x,0,21,INK);circleFlat(x,0,14,'#dfe5ec');circleFlat(x,0,10,'#5a616c');circleFlat(x,0,4,'#fff');}
            ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(-14,-30);ctx.lineTo(16,-34);ctx.lineTo(34,-42);ctx.lineTo(66,-40);ctx.lineTo(74,-20);ctx.lineTo(50,-6);ctx.lineTo(24,-8);ctx.fill();ctx.fillStyle=_lg(0,-42,0,-8,mx(cc,1,.3),mx(cc,0,.1));ctx.beginPath();ctx.moveTo(-9,-28);ctx.lineTo(17,-31);ctx.lineTo(36,-38);ctx.lineTo(63,-36);ctx.lineTo(69,-22);ctx.lineTo(48,-10);ctx.lineTo(26,-12);ctx.fill();
            ctx.strokeStyle=INK;ctx.lineWidth=19;ctx.beginPath();ctx.moveTo(18,-42);ctx.lineTo(32,-64);ctx.stroke();ctx.strokeStyle=mx(cc,0,.2);ctx.lineWidth=13;ctx.stroke();ctx.strokeStyle=INK;ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(34,-62);ctx.lineTo(58,-48);ctx.moveTo(20,-42);ctx.lineTo(42,-34);ctx.lineTo(38,-14);ctx.stroke();
            circleFlat(38,-82,16,INK);circleFlat(38,-82,13,cc);ctx.fillStyle='#bfe8ff';rrect(39,-88,13,10,4);ctx.fill();});ctx.drawImage(c.cv,-30,-105,c.w,c.h);}
        ctx.restore();if(q.crash)E('💥',rx+40,ry-30,56);else{if(q.a>8&&Math.random()<.2){const z=local(p,rx-14,ry+14);puff(z.x,z.y,'#ddd',1);}const dg=q.a>62;bar(W*.62,g0-H*.05,W*.32,12,q.a/88,dg?'#ff5a4a':q.a>45?'#ffd54a':'#7CFC9A');if(dg)TS('¡CUIDADO!',W*.78,g0-H*.075,17,'#ff8a7a');else if(q.a>45)TS('x2',W*.78,g0-H*.075,20,'#ffe066');}ctx.restore();
        TS(`${Math.floor(q.pts)} m`,W/2,H*.56,32,'#1b3a57');TS(q.crash?'¡Caíste!':'Mantén pulsado para levantar la rueda',W/2,H*.62,16,'#1b3a57');TS(`⏱ ${Math.ceil(Math.max(0,TL-t))}`,W-40,H*.56,22,'#1b3a57');});
      ctx.fillStyle='#fff';ctx.fillRect(0,H/2-2,W,4);}
  };
},{help:'Mantén para hacer el caballito'});

/* ---- SNAKES (1 jugador, clásico) ---- */
def('snakes1','Snakes','🐍','#1d1f2b',()=>{
  const C=16;let R,cs,oy,s,dir,nd,food,acc=0,score=0;
  const place=()=>{do food={c:ri(0,C-1),r:ri(0,R-1)};while(s.some(q=>q.c==food.c&&q.r==food.r));};
  return{
    init(){cs=W/C;oy=66;R=Math.floor((H-oy-34)/cs);s=[{c:8,r:R-4},{c:8,r:R-3},{c:8,r:R-2}];dir=nd=[0,-1];place();},
    down(id,x,y){this.o={x,y};},move(id,x,y){const o=this.o;if(!o||Math.hypot(x-o.x,y-o.y)<26)return;this.turn({dx:x-o.x,dy:y-o.y});this.o={x,y};},
    turn(i){const d=swipeDir(i);if(!d)return;const v={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]}[d];if(v[0]!=-dir[0]||v[1]!=-dir[1])nd=v;},
    update(dt){acc+=dt;const step=Math.max(.06,.16-score*.003);if(acc<step)return;acc=0;dir=nd;const h={c:s[0].c+dir[0],r:s[0].r+dir[1]};
      if(h.c<0||h.c>=C||h.r<0||h.r>=R||s.some(q=>q.c==h.c&&q.r==h.r)){endSolo(false,`Puntos: ${score}`);return;}
      s.unshift(h);if(h.c==food.c&&h.r==food.r){score++;spark((h.c+.5)*cs,oy+(h.r+.5)*cs,'#ff6b5a',14,220);beep(700,.05,'sine',.1);place();}else s.pop();},
    draw(){still('jardin',()=>{ctx.fillStyle='#3c7a35';ctx.fillRect(0,0,W,H);for(let r=0;r<R;r++)for(let c=0;c<C;c++){ctx.fillStyle=(r+c)%2?'#9bd65f':'#a8df6c';ctx.fillRect(c*cs,oy+r*cs,cs+.5,cs+.5);}ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(0,oy,W,5);});
      E('🍎',(food.c+.5)*cs,oy+(food.r+.5)*cs,cs*(1.05+.08*Math.sin(performance.now()/180)));{const k=Math.min(1,acc/Math.max(.06,.16-score*.003)),P=s.map((q,i)=>{const n=i?s[i-1]:{c:q.c+nd[0],r:q.r+nd[1]};const m=i?k:Math.min(k,.5);return[(q.c+(n.c-q.c)*m+.5)*cs,oy+(q.r+(n.r-q.r)*m+.5)*cs];});ctx.lineCap='round';ctx.lineJoin='round';for(const[w,cl]of[[.92,'#1f3f8a'],[.76,'#4f86f0'],[.2,'#a9c8ff']]){ctx.strokeStyle=cl;ctx.lineWidth=cs*w;ctx.beginPath();P.forEach((a,i)=>i?ctx.lineTo(...a):ctx.moveTo(...a));ctx.stroke();}const[hx,hy]=P[0];disc(hx,hy,cs*.56,'#1f3f8a');disc(hx,hy,cs*.48,'#5f94f7');const a=Math.atan2(nd[1],nd[0]);for(const e of[-1,1]){const ex=hx+Math.cos(a+e*.8)*cs*.3,ey=hy+Math.sin(a+e*.8)*cs*.3;disc(ex,ey,cs*.17,'#fff');disc(ex+Math.cos(a)*2,ey+Math.sin(a)*2,cs*.09,INK);}}
      TS(`Puntos: ${score}`,W/2,34,26,'#fff');T('Desliza para girar',W/2,H-12,14,'rgba(255,255,255,.5)');}
  };
},{cd:false,solo:true});

/* ---- NUTS AND BOLTS (1 jugador) ---- */
def('nuts','Nuts and bolts','🔩','#2a2238',()=>{
  const CAP=4,CL=['#e74c3c','#2ecc71','#f1c40f','#3498db','#9b59b6','#e67e22','#1abc9c'];persist.nb=persist.nb||{lvl:1};let bolts,sel=-1,nc,moves=0,ini,hist=[];
  const geo=i=>{const n=bolts.length,perRow=Math.min(n,5),rows=Math.ceil(n/perRow),row=Math.floor(i/perRow),col=i%perRow,cnt=Math.min(perRow,n-row*perRow),w=W/(perRow+.5);return{x:W/2+(col-(cnt-1)/2)*w,y:H*.32+row*H*.33,w};};
  const solved=()=>bolts.every(b=>b.length==0||(b.length==CAP&&b.every(c=>c==b[0])));
  return{
    init(){nc=Math.min(3+persist.nb.lvl,7);const all=[];for(let c=0;c<nc;c++)for(let k=0;k<CAP;k++)all.push(c);shuffle(all);bolts=[];for(let i=0;i<nc;i++)bolts.push(all.slice(i*CAP,i*CAP+CAP));bolts.push([],[]);if(solved())this.init();ini=JSON.stringify(bolts);hist=[];},
    down(id,x,y){if(y>H-76){sel=-1;beep(400,.05);if(x<W/2){if(hist.length){bolts=JSON.parse(hist.pop());moves++;}}else{bolts=JSON.parse(ini);hist=[];moves=0;}return;}for(let i=0;i<bolts.length;i++){const g=geo(i);if(Math.abs(x-g.x)<g.w/2&&Math.abs(y-g.y)<H*.15){
      if(sel<0){if(bolts[i].length){sel=i;beep(500,.03);}return;}
      if(i==sel){sel=-1;return;}const pv=JSON.stringify(bolts),a=bolts[sel],b=bolts[i],c=a[a.length-1];let n=0;while(a.length&&a[a.length-1]==c&&b.length<CAP&&(!b.length||b[b.length-1]==c)){b.push(a.pop());n++;}
      sel=-1;if(n){hist.push(pv);moves++;if(b.length==CAP&&b.every(k=>k==c))spark(g.x,g.y,CL[c],22,280);beep(700,.05,'sine',.08);if(solved()){persist.nb.lvl++;endSolo(true,`Nivel ${persist.nb.lvl-1} en ${moves} movimientos`);}}else beep(150,.1,'sawtooth',.05);return;}}},
    draw(){scene('wood','#5a4a6e');TS(`Nivel ${persist.nb.lvl}`,W/2,50,28,'#fff');T('Toca un tornillo y luego otro para mover las tuercas',W/2,84,14,'rgba(255,255,255,.6)');
      bolts.forEach((b,i)=>{const g=geo(i),nh=26,base=g.y+H*.12;{const w=g.w*.9,h=CAP*nh+52,c=spr('perno'+w.toFixed(0),w,h,()=>{const o=w/2,b=h-18;ctx.fillStyle='rgba(0,0,0,.35)';ell(o,b+10,w*.46,8);ctx.fillStyle=_lg(o-7,0,o+7,0,'#8d97a6','#f1f5f9','#7a8493');rrect(o-6,4,12,b,5);ctx.fill();ctx.strokeStyle='rgba(60,70,85,.55)';ctx.lineWidth=2;for(let y=12;y<b;y+=7){ctx.beginPath();ctx.moveTo(o-6,y+3);ctx.lineTo(o+6,y);ctx.stroke();}ctx.fillStyle=_lg(0,b,0,b+14,'#8f9aab','#56606f');rrect(w*.06,b,w*.88,14,6);ctx.fill();});ctx.drawImage(c.cv,g.x-w/2,base-h+18,c.w,c.h);if(i==sel)glow(g.x,base-CAP*nh/2,g.w*.8,'#ffe066',.5);}
        b.forEach((c,k)=>{const lift=(i==sel&&k==b.length-1)?-34:0,w=g.w*.74,q=spr('tuerca'+c+w.toFixed(0),w,nh+2,()=>{const h=nh-1;ctx.fillStyle=mx(CL[c],0,.4);ctx.beginPath();ctx.moveTo(5,1);ctx.lineTo(w-5,1);ctx.lineTo(w,h/2);ctx.lineTo(w-5,h);ctx.lineTo(5,h);ctx.lineTo(0,h/2);ctx.fill();ctx.fillStyle=_lg(0,0,0,h,mx(CL[c],1,.4),CL[c],mx(CL[c],0,.15));ctx.beginPath();ctx.moveTo(6,2.5);ctx.lineTo(w-6,2.5);ctx.lineTo(w-2,h/2);ctx.lineTo(w-6,h-2);ctx.lineTo(6,h-2);ctx.lineTo(2,h/2);ctx.fill();ctx.fillStyle='rgba(0,0,0,.15)';ctx.fillRect(w*.3,2.5,1.5,h-5);ctx.fillRect(w*.68,2.5,1.5,h-5);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(8,4,w-16,3);});ctx.drawImage(q.cv,g.x-w/2,base-(k+1)*nh+lift,q.w,q.h);});});
      btn(W*.06,H-66,W*.42,46,`↶ Deshacer`,hist.length?'#3f8fd2':'#6b7280','#fff',18);btn(W*.52,H-66,W*.42,46,'↻ Reiniciar','#e08a3c','#fff',18);}
  };
},{cd:false,solo:true});

/* ---- Apilar por turnos (Brainrot stack y Animal stack) ---- */
function stackGame(o){return()=>{
  let tower,cur,turn=0,cam=0,falling=[],bh=40,base,pfT=0;
  function spawn(){const t=tower[tower.length-1];cur={x:-t.w,w:t.w,dir:1,e:pick(o.em),y:t.y-bh};}
  return{
    init(){base=H*.75;tower=[{x:W/2-W*.3,w:W*.6,y:base,e:o.base}];spawn();},
    update(dt){pfT-=dt;const sp=(o.speed+tower.length*12);cur.x+=cur.dir*sp*dt;if(cur.x+cur.w>W+20)cur.dir=-1;if(cur.x<-20)cur.dir=1;
      const target=tower[tower.length-1].y-H*.35;cam+=(Math.max(0,base-H*.3-target)-cam)*Math.min(1,dt*4);for(const f of falling){f.vy+=1500*dt;f.y+=f.vy*dt;}},
    down(id,x,y,live){if(!live||sideOf(y)!=turn||ended)return;const t=tower[tower.length-1];let l=Math.max(cur.x,t.x),r=Math.min(cur.x+cur.w,t.x+t.w);
      if(r-l<=4){falling.push({...cur,vy:0});beep(120,.4,'sawtooth',.1);buzz(150);const w=1-turn;later(()=>endRound(w,`¡${NAMES[turn]} tiró la pieza! Altura: ${tower.length-1}`),900);cur.w=0;return;}
      if(cur.x<l)falling.push({x:cur.x,w:l-cur.x,y:cur.y,e:'',vy:0});if(cur.x+cur.w>r)falling.push({x:r,w:cur.x+cur.w-r,y:cur.y,e:'',vy:0});
      const pf=Math.abs(cur.x-t.x)<7;if(pf){l=t.x;r=t.x+t.w;spark(W/2,H*.5,'#ffe066',22,320);pfT=.8;beep(1100,.12,'sine',.1);}else puff(l+(r-l)/2,cur.y+cam+bh,'#fff',4);tower.push({x:l,w:r-l,y:cur.y,e:cur.e,p:turn});beep(300+tower.length*20,.06,'square',.06);turn^=1;spawn();},
    draw(){still('cielo',()=>{ctx.fillStyle=_lg(0,0,0,H,mx(o.bg,0,.2),o.bg,'#fff4dc');ctx.fillRect(0,0,W,H);rays(W/2,H*.75,H,16,'rgba(255,255,255,.07)');});
      {const k=spr('nube',90,52,()=>cloud(45,28,24));ctx.globalAlpha=.85;for(const[x,y,s]of[[.2,.12,.9],[.75,.25,1.2],[.15,.45,.8],[.85,.55,.9],[.4,.75,.85],[.9,.9,.75]]){const yy=(H*y+cam*.5)%(H+60)-30;ctx.drawImage(k.cv,W*x-45*s,yy-26*s,k.w*s,k.h*s);}ctx.globalAlpha=1;}
      ctx.save();ctx.translate(0,cam);if(cam<H){const k=spr('suelo',W,H*.5,()=>{hills(H*.12,mx(o.ground,1,.25),.8,1,1);ctx.fillStyle=_lg(0,H*.1,0,H*.4,o.ground,mx(o.ground,0,.3));ctx.fillRect(0,H*.1,W,H*.4);tufts(H*.13,H*.4,o.ground,24);bush(W*.1,H*.12,22,mx(o.ground,0,.15));bush(W*.9,H*.13,26,mx(o.ground,0,.15));});ctx.drawImage(k.cv,0,base+bh-H*.1,k.w,k.h);}
      const blk=(b,c)=>{if(b.w<=0)return;ctx.fillStyle=mx(c,0,.35);rrect(b.x,b.y,b.w,bh,8);ctx.fill();ctx.fillStyle=c;rrect(b.x+2,b.y+2,Math.max(1,b.w-4),bh-8,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.28)';rrect(b.x+4,b.y+4,Math.max(1,b.w-8),7,4);ctx.fill();if(b.e&&b.w>24)E(b.e,b.x+b.w/2,b.y+bh/2,Math.min(bh*.9,b.w*.8));};
      tower.forEach((b,i)=>blk(b,i==0?'#8a6248':COL[b.p]));for(const f of falling)blk(f,'#999');if(cur.w>0&&!ended){const t=tower[tower.length-1];ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(t.x,cur.y,t.w,bh);}blk(cur,COL[turn]);ctx.restore();
      turnLabels(turn,H*.9,'¡Tu turno! Toca para soltar');for(let p=0;p<2;p++)inHalf(p,()=>{TS(`Altura ${tower.length-1}`,W*.82,H*.96,17,'#fff');if(pfT>0)TS('¡PERFECTO!',W/2,H*.62,34,'#ffe066');});}
  };};}
def('brainrot','Brainrot stack','🦈','#5c6fd6',stackGame({em:['🦈','🐊','🥥','🍌','🐸','🦆','🧃','🛞','🦖','🍝','🐒','☕'],base:'',speed:200,bg:'#6f7fe0',ground:'#3fbf5f'}),{cd:false});

/* ---- BALL RUN (1 jugador) ---- */
def('ballrun','Ball run','🔮','#3a1060',()=>{
  let lane=1,x=0,obs=[],t=0,spd=420,next=0,score=0,pos=0,rec=load('tv_ball',0);const L=3;
  const lx=i=>W/2+(i-1)*W*.28;
  return{
    init(){x=lx(1);},
    down(id,X){if(ended)return;lane=clamp(lane+(X<W/2?-1:1),0,L-1);beep(500,.03);},
    update(dt){t+=dt;spd+=dt*12;pos+=spd*dt;score+=dt*spd/100;x+=(lx(lane)-x)*Math.min(1,dt*14);next-=dt;
      if(next<=0){next=rnd(.45,.9)*420/spd*1.6;const free=ri(0,2);for(let i=0;i<3;i++)if(i!=free&&Math.random()<.7)obs.push({l:i,y:-40});if(Math.random()<.45)obs.push({l:free,y:-40,gem:1});}
      for(const o of obs)o.y+=spd*dt;obs=obs.filter(o=>o.y<H+50);
      for(const o of obs)if(!o.got&&Math.abs(o.y-(H-140))<34&&Math.abs(lx(o.l)-x)<W*.12){if(o.gem){o.got=1;o.y=H+99;score+=25;spark(x,H-140,'#5ff2ff',14,260);beep(1200,.1,'sine',.1);continue;}spark(x,H-140,'#ff7be0',26,400);shake(3);const d=Math.floor(score);if(d>rec)save('tv_ball',d);endSolo(false,`Distancia: ${d} m · Récord: ${Math.max(d,rec)} m`);return;}},
    draw(){still('fondo',()=>{ctx.fillStyle=_lg(0,0,0,H,'#12051f','#3a1160','#1a0a2e');ctx.fillRect(0,0,W,H);const r=seeded(3);for(let i=0;i<70;i++)circleFlat(r()*W,r()*H,r()*1.4+.3,'rgba(255,255,255,.5)');ctx.fillStyle='rgba(20,8,40,.75)';ctx.fillRect(W/2-W*.42,0,W*.84,H);for(let i=0;i<4;i++){const x=W/2+(i-1.5)*W*.28;ctx.strokeStyle=i%3?'rgba(200,120,255,.35)':'#c86bff';ctx.lineWidth=i%3?2:5;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}});
      ctx.strokeStyle='rgba(190,100,255,.28)';ctx.lineWidth=2;ctx.beginPath();for(let y=pos%70;y<H;y+=70){ctx.moveTo(W/2-W*.42,y);ctx.lineTo(W/2+W*.42,y);}ctx.stroke();
      for(const o of obs){if(o.gem){glow(lx(o.l),o.y,30,'#5ff2ff',.8);E('💎',lx(o.l),o.y,32);continue;}const w=W*.23,c=spr('bloq',w,58,()=>{ctx.fillStyle='#7a0f63';rrect(2,10,w-4,46,9);ctx.fill();ctx.fillStyle=_lg(0,0,0,40,'#ff7be0','#ff2bb8');rrect(2,2,w-4,42,9);ctx.fill();ctx.save();ctx.clip();ctx.fillStyle='rgba(255,255,255,.25)';for(let i=-1;i<5;i++){ctx.beginPath();ctx.moveTo(i*26,44);ctx.lineTo(i*26+13,44);ctx.lineTo(i*26+34,2);ctx.lineTo(i*26+21,2);ctx.fill();}ctx.restore();});ctx.drawImage(c.cv,lx(o.l)-w/2,o.y-26,c.w,c.h);}
      for(let i=4;i>0;i--){ctx.globalAlpha=.1*(5-i);disc(x,H-140+i*18,24-i*3,'#5ff2ff');}ctx.globalAlpha=1;glow(x,H-140,58,'#5ff2ff',.75);circle(x,H-140,26,'#38c6f4');{const a=pos/26;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,H-140,25,Math.abs(Math.cos(a))*25,0,0,7);ctx.stroke();}TS(`${Math.floor(score)} m`,W/2,50,30,'#fff');T('Toca izquierda / derecha para cambiar de carril',W/2,H-30,14,'rgba(255,255,255,.6)');}
  };
},{cd:false,solo:true});

/* ---- SLOT CARS = coches de carreras de circuito (ya existe 'cars') ---- */

/* ---- ARCHERY (cada uno su diana) ---- */
def('archery','Archery','🏹','#4f9a3b',()=>{
  let pl,t=0,wind;const ARROWS=5;
  const geo=()=>({cx:W/2,cy:H*.68,R:Math.min(W*.34,H*.15)});
  return{
    init(){wind=rnd(-1,1);pl=[0,1].map(p=>({arrows:[],sc:0,ph:p*1.7}));},
    update(dt){t+=dt;if(pl.every(q=>q.arrows.length>=ARROWS)){const a=pl[0].sc,b=pl[1].sc;endRound(a==b?-1:a>b?0:1,`Azul ${a} – Rojo ${b}`);}},
    down(id,x,y,live){if(!live)return;const p=sideOf(y),q=pl[p];if(q.arrows.length>=ARROWS)return;const g=geo(),k=1+q.arrows.length*.15,
      ax=g.cx+g.R*.8*Math.sin(t*1.7*k+q.ph)+wind*g.R*.25,ay=g.cy+g.R*.8*Math.sin(t*2.3*k+q.ph*2),d=Math.hypot(ax-g.cx,ay-g.cy)/g.R,pts=d>1?0:10-Math.floor(d*10);
      q.arrows.push({x:ax,y:ay});q.sc+=pts;q.last=pts;q.lt=t;{const z=local(p,ax,ay);spark(z.x,z.y,pts>=9?'#ffe066':'#fff',pts>=9?18:6,220);}beep(pts>=9?1000:500,.06);},
    draw(){for(let p=0;p<2;p++)inHalf(p,()=>{const q=pl[p],g=geo();{const k=spr('campo',W,H/2,()=>{ctx.translate(0,-H/2);ctx.fillStyle=_lg(0,H/2,0,H*.62,'#8fd0f5','#dff3ff');ctx.fillRect(0,H/2,W,H*.12);ctx.save();ctx.translate(0,H*.54);hills(H*.08,'#7fbf8f',.6,1,2);ctx.restore();ctx.fillStyle=_lg(0,H*.6,0,H,'#8fd36a','#5da844');ctx.fillRect(0,H*.6,W,H*.4);tufts(H*.62,H,'#74bd55',40);for(const x of[.06,.94])bush(W*x,H*.62,24,'#3f9048');ctx.strokeStyle='#7a5230';ctx.lineWidth=11;ctx.lineCap='round';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(g.cx+s*g.R*.35,g.cy);ctx.lineTo(g.cx+s*g.R*.8,g.cy+g.R*1.35);ctx.stroke();}});ctx.drawImage(k.cv,0,H/2,k.w,k.h);}bull(g.cx,g.cy,g.R*1.04,['#c99a5a']);bull(g.cx,g.cy,g.R,['#ffffff','#f0f0f0','#2a2a30','#3a3a42','#4a90e2','#3b7fd0','#ef5350','#e23c3c','#ffd740','#ffc400']);
        for(const a of q.arrows){ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(a.x+13,a.y+24);ctx.stroke();ctx.strokeStyle=COL[p];ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(a.x+11,a.y+20);ctx.lineTo(a.x+15,a.y+29);ctx.stroke();}
        if(q.arrows.length<ARROWS){const k=1+q.arrows.length*.15,ax=g.cx+g.R*.8*Math.sin(t*1.7*k+q.ph)+wind*g.R*.25,ay=g.cy+g.R*.8*Math.sin(t*2.3*k+q.ph*2);ring(ax,ay,12,COL[p],3);ctx.strokeStyle=COL[p];ctx.beginPath();ctx.moveTo(ax-20,ay);ctx.lineTo(ax+20,ay);ctx.moveTo(ax,ay-20);ctx.lineTo(ax,ay+20);ctx.stroke();}
        if(q.lt!=null&&t-q.lt<.9)TS(q.last?'+'+q.last:'¡Fuera!',g.cx,g.cy-g.R*1.12-(t-q.lt)*14,30,q.last>=9?'#ffe066':'#fff');TS(`${q.sc} pts · flechas ${ARROWS-q.arrows.length}`,W/2,H*.53,20,'#1d3b12');TS(`Viento ${wind>0?'→':'←'} · toca para disparar`,W/2,H*.96,15,'#1d3b12');});
      ctx.fillStyle='#fff';ctx.fillRect(0,H/2-2,W,4);}
  };
},{help:'5 flechas · más puntos gana'});

/* ---- ANIMAL STACK ---- */
def('animalstack','Animal stack','🐄','#1aa0d8',stackGame({em:['🐄','🐨','🐬','🐆','🐒','🐘','🐷','🦒','🐻','🐧','🦁','🐑'],base:'',speed:170,bg:'#7fd0f5',ground:'#6cc24a'}),{cd:false});

/* ---- Corredores en su mitad (Stampede y Gravity run) ---- */
function runnerGame(o){return()=>{
  let pl,t=0,rng,next=0,obs=[],dist=0;const GY=()=>H*.9;
  return{
    init(){rng=seeded(ri(1,1e9));pl=[0,1].map(()=>({y:0,vy:0,lives:3,inv:0,g:1}));},
    down(id,x,y,live){if(!live)return;const q=pl[sideOf(y)];if(q.lives<=0)return;if(o.flip){q.g*=-1;beep(600,.04);}else if(q.y>=0){q.vy=-640;beep(500,.04);}},
    update(dt){t+=dt;const spd=260+t*8;next-=dt;if(next<=0){next=Math.max(.85,1.1-t*.004)+rng()*1.0;obs.push({x:W+30,top:o.flip?rng()<.5:false});}
      dist+=spd*dt;for(const b of obs)b.x-=spd*dt;obs=obs.filter(b=>b.x>-40);const hh=H/2-80;
      pl.forEach(q=>{if(q.lives<=0)return;q.inv-=dt;if(o.flip){q.vy+=q.g*2200*dt;q.y+=q.vy*dt;if(q.y>0){q.y=0;q.vy=0;}if(q.y<-hh){q.y=-hh;q.vy=0;}}
        else{q.vy+=1900*dt;q.y+=q.vy*dt;if(q.y>0){q.y=0;q.vy=0;}}
        for(const b of obs)if(Math.abs(b.x-W*.25)<24&&q.inv<=0){const onTop=q.y<-hh+40;if((!b.top&&q.y>-40)||(b.top&&onTop)){q.lives--;q.inv=1.2;{const P=pl.indexOf(q),z=local(P,W*.25,GY()+q.y);spark(z.x,z.y,'#ff7a5a',16,280);}beep(120,.3,'sawtooth',.08);buzz(100);}}});
      const a=pl[0].lives<=0,b=pl[1].lives<=0;if(a||b)endRound(a&&b?-1:a?1:0,`Tiempo: ${Math.floor(t)} s`);},
    draw(){const hh=H/2-80;for(let p=0;p<2;p++)inHalf(p,()=>{const q=pl[p];const px=dist;ctx.save();ctx.beginPath();ctx.rect(0,H/2,W,H/2);ctx.clip();const g0=GY()+20,F=o.flip;
        {const k=spr('cie',W,H/2,()=>{ctx.fillStyle=F?_lg(0,0,0,H/2,'#20304f','#3d5a80','#20304f'):_lg(0,0,0,H*.4,'#f5803a','#ffc46b','#ffe9b8');ctx.fillRect(0,0,W,H/2);if(!F)circleFlat(W*.72,H*.2,38,'#fff3cf');else for(let i=0;i<40;i++)circleFlat((i*97)%W,(i*53)%(H/2),1.2,'rgba(255,255,255,.5)');});ctx.drawImage(k.cv,0,H/2,k.w,k.h);}
        para('mon',px*.15,g0-H*.16,H*.16,()=>{if(F){hills(H*.16,'rgba(90,130,180,.35)',.6,2,1);}else{ctx.fillStyle='#e09a55';for(const[x,w,h]of[[.05,.22,.7],[.45,.16,.5],[.72,.2,.85]]){ctx.beginPath();ctx.moveTo(W*x,H*.16);ctx.lineTo(W*(x+.03),H*.16*(1-h));ctx.lineTo(W*(x+w-.03),H*.16*(1-h));ctx.lineTo(W*(x+w),H*.16);ctx.fill();}}});
        para('arb',px*.4,g0-H*.1,H*.1,()=>{for(const[x,s]of[[.15,1],[.55,.75],[.85,.9]]){const X=W*x,h=H*.1;if(F){ctx.fillStyle='rgba(120,170,220,.45)';ctx.beginPath();ctx.moveTo(X-18*s,h);ctx.lineTo(X,h-60*s);ctx.lineTo(X+18*s,h);ctx.fill();}else{ctx.strokeStyle='#8a5a30';ctx.lineWidth=5*s;ctx.beginPath();ctx.moveTo(X,h);ctx.lineTo(X+4,h-42*s);ctx.stroke();ctx.fillStyle='#7d9a3c';ell(X+4,h-46*s,34*s,11*s);ell(X-10,h-40*s,20*s,8*s);}}});
        const gd=()=>{ctx.fillStyle=_lg(0,0,0,H*.1,mx(o.ground,1,.2),o.ground,mx(o.ground,0,.25));ctx.fillRect(0,0,W,H*.12);ctx.fillStyle=F?'#6fd08c':'#f0c878';ctx.fillRect(0,0,W,7);const r=seeded(5);for(let i=0;i<18;i++){ctx.fillStyle='rgba(0,0,0,.14)';ell(r()*W,14+r()*H*.08,3+r()*7,2+r()*3);}};para('sue',px,g0,H*.12,gd);if(F){ctx.save();ctx.translate(0,g0-40-hh);ctx.scale(1,-1);para('sue',px,0,H*.12,gd);ctx.restore();}
        for(const b of obs){const by=b.top?GY()-hh-10:GY()-6;if(F){const c=spr('pin',52,40,()=>{for(const i of[0,1,2]){ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(i*15+2,38);ctx.lineTo(i*15+11,2);ctx.lineTo(i*15+20,38);ctx.fill();ctx.fillStyle=_lg(i*15+4,0,i*15+18,0,'#ff9a8a','#d8392f');ctx.beginPath();ctx.moveTo(i*15+5,36);ctx.lineTo(i*15+11,9);ctx.lineTo(i*15+17,36);ctx.fill();}});ctx.save();ctx.translate(b.x,b.top?g0-40-hh:g0);if(b.top)ctx.scale(1,-1);ctx.drawImage(c.cv,-26,-38,c.w,c.h);ctx.restore();}else{ctx.fillStyle='rgba(0,0,0,.2)';ell(b.x,g0+4,24,6);E(o.ob,b.x,by+Math.abs(Math.sin(t*9+b.x*.02))*-5,56);}}
        if(q.lives>0&&!(q.inv>0&&Math.floor(t*10)%2)){if(!F){ctx.fillStyle='rgba(0,0,0,.2)';ell(W*.25,g0+4,20*(1+q.y/400),5);}const X=W*.25,Y=GY()-4+q.y+(q.y>=0||(F&&q.y<=-hh)?Math.abs(Math.sin(t*13))*-4*(F&&q.g<0?-1:1):0);ctx.save();ctx.translate(X,Y);ctx.scale(-1,F&&q.g<0?-1:1);disc(0,0,1,COL[p]);E(o.hero,0,0,46);ctx.restore();ctx.fillStyle=COL[p];ctx.beginPath();const s=F&&q.g<0?-1:1;ctx.moveTo(X-7,Y-s*38);ctx.lineTo(X+7,Y-s*38);ctx.lineTo(X,Y-s*28);ctx.fill();}
        ctx.restore();hearts(Math.max(0,q.lives),56,H-22,22);TS(o.tip,W*.62,H-22,15,'#fff');});ctx.fillStyle='#fff';ctx.fillRect(0,H/2-2,W,4);}
  };};}
def('stampede','Stampede','🦬','#d79a3e',runnerGame({hero:'🏃',ob:'🦬',sky:'#f7d9a0',ground:'#c98b42',tip:'Toca para saltar',flip:false}),{help:'Salta los bisontes · 3 vidas'});

/* ---- TOCA EMPAREJA (1 jugador) ---- */
def('tilematch','Toca empareja','🍉','#e0574f',()=>{
  const EM=['🍉','🫐','🍓','🍋','🍇','🍒','🥝','🍑','🍍','🥕','🍄','🌽'].slice(0,4+Math.min(8,((persist.tm||{lvl:1}).lvl-1)*2));let tiles,tray=[],cs,ox,oy,undo=1,last=null;persist.tm=persist.tm||{lvl:1};
  const geo=()=>{cs=Math.min(W/6.6,H*.6/7);ox=(W-cs*6)/2;oy=H*.12;};
  const covered=t=>tiles.some(u=>u.z>t.z&&!u.gone&&Math.abs(u.x-t.x)<cs*.95&&Math.abs(u.y-t.y)<cs*.95);
  return{
    init(){geo();const pool=[];for(let j=0;j<20;j++)for(let k=0;k<3;k++)pool.push(EM[j%EM.length]);shuffle(pool);tiles=[];let k=0;
      for(let r=0;r<5;r++)for(let c=0;c<6;c++)tiles.push({e:pool[k++],x:ox+c*cs,y:oy+r*cs,z:0});
      for(let r=0;r<4;r++)for(let c=0;c<5;c++)tiles.push({e:pool[k++],x:ox+(c+.5)*cs,y:oy+(r+.5)*cs,z:1});for(let i=0;i<10;i++)tiles.push({e:pool[k++],x:ox+(i%5+.5)*cs,y:oy+(Math.floor(i/5)*2+1)*cs,z:2});},resize:geo,
    down(id,x,y){if(tray.length>=7||ended)return;if(y>H-46&&x>W/2-80&&x<W/2+80){if(undo>0&&last&&tray.includes(last.e)){undo--;last.gone=false;tray.splice(tray.lastIndexOf(last.e),1);last=null;beep(400,.06);}return;}const cand=tiles.filter(t=>!t.gone&&x>=t.x&&x<=t.x+cs&&y>=t.y&&y<=t.y+cs&&!covered(t)).sort((a,b)=>b.z-a.z);const t=cand[0];if(!t)return;
      t.gone=true;last=t;let i=tray.map(q=>q).lastIndexOf(t.e);tray.splice(i<0?tray.length:i+1,0,t.e);beep(600,.03);
      const n=tray.filter(e=>e==t.e).length;if(n==3){last=null;spark(W/2,H-cs-60,'#ffe066',18,260);tray=tray.filter(e=>e!=t.e);beep(900,.1,'sine',.1);}
      if(tiles.every(q=>q.gone)&&!tray.length)persist.tm.lvl++,endSolo(true,`¡Nivel ${persist.tm.lvl-1} superado!`);else if(tray.length>=7)endSolo(false,'La bandeja se llenó');},
    draw(){scene('felt','#e8a08a');T('Junta 3 iguales',W/2,34,24,'#7a2f22');
      for(const t of tiles.slice().sort((a,b)=>a.z-b.z)){if(t.gone)continue;const cov=covered(t);card(t.x+2,t.y+2,cs-4,cs-4,cov?'#b9a79b':'#fffaf0',11);ctx.globalAlpha=cov?.5:1;E(t.e,t.x+cs/2,t.y+cs/2,cs*.6);ctx.globalAlpha=1;}
      const ty=H-cs-72,tw=W/7.3;ctx.fillStyle='#7b3b2b';rrect(10,ty-8,W-20,tw+16,14);ctx.fill();for(let i=0;i<7;i++){ctx.fillStyle='#a5584a';rrect(14+i*(W-28)/7,ty,(W-28)/7-4,tw,8);ctx.fill();if(tray[i])card(14+i*(W-28)/7+2,ty+2,(W-28)/7-8,tw-8,'#fffaf0',8);if(tray[i])E(tray[i],14+i*(W-28)/7+((W-28)/7-4)/2,ty+tw/2,tw*.6);}btn(W/2-80,H-44,160,36,`↶ Deshacer (${undo})`,undo&&last?'#3f8fd2':'#8a6a5e','#fff',16);}
  };
},{cd:false,solo:true});

/* ---- TARGET PRACTICE ---- */
def('target','Target practice','🎯','#2e8b3d',()=>{
  let tg=[[],[]],sc=[0,0],t=0,next=0,rng;const TL=30;
  return{score:()=>sc,
    init(){rng=seeded(ri(1,1e9));},
    update(dt){t+=dt;next-=dt;if(next<=0){next=.5+rng()*.5;const y=H*(.56+rng()*.34),dir=rng()<.5?1:-1,sp=80+rng()*120,life=2.2;for(let p=0;p<2;p++)tg[p].push({x:dir>0?-30:W+30,y,dir,sp,life,r:tvAge()==1?38:31});}
      for(const a of tg)for(const q of a){q.x+=q.dir*q.sp*dt;q.life-=dt;}for(let p=0;p<2;p++)tg[p]=tg[p].filter(q=>q.life>0&&!q.hit);
      if(t>=TL){endRound(sc[0]==sc[1]?-1:sc[0]>sc[1]?0:1,`${sc[0]} – ${sc[1]}`);}},
    down(id,x,y,live){if(!live)return;const p=sideOf(y),l=local(p,x,y);for(const q of tg[p]){const d=Math.hypot(l.x-q.x,l.y-q.y);if(d<q.r){q.hit=true;{const z=local(p,q.x,q.y);spark(z.x,z.y,d<q.r*.35?'#ffe066':'#ff7a6a',d<q.r*.35?22:10,280);}const pts=d<q.r*.35?3:1;sc[p]+=pts;beep(pts==3?1100:700,.05);return;}}sc[p]=Math.max(0,sc[p]-1);beep(150,.05);},
    draw(){for(let p=0;p<2;p++)inHalf(p,()=>{{const k=spr('feria',W,H/2,()=>{ctx.fillStyle=_lg(0,0,0,H/2,'#7cc6ee','#c9ecfa','#8fd07a');ctx.fillRect(0,0,W,H/2);ctx.save();ctx.translate(0,H*.18);hills(H*.12,'#6bbf6b',.5,1,2);ctx.restore();ctx.fillStyle='#5aae58';ctx.fillRect(0,H*.3,W,H*.2);tufts(H*.31,H*.5,'#5aae58',22);const s=W/10;for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#fff':COL[p];ctx.fillRect(i*s,0,s,H*.028);ctx.beginPath();ctx.arc(i*s+s/2,H*.028,s/2,0,Math.PI);ctx.fill();}});ctx.drawImage(k.cv,0,H/2,k.w,k.h);}
        for(const q of tg[p]){bull(q.x,q.y,q.r,['#e53935','#ffffff','#e53935','#ffe066']);}
        TS(`${sc[p]} pts`,50,H*.97-6,24,COL[p]);TS(`⏱ ${Math.ceil(Math.max(0,TL-t))}`,W-40,H*.97-6,22,'#1d3b12');});ctx.fillStyle='#fff';ctx.fillRect(0,H/2-2,W,4);}
  };
},{help:'Centro = 3 · fallar resta 1'});

def('gravity','Gravity run','🙃','#22b5e8',runnerGame({hero:'🥷',ob:'🔺',sky:'#7fd6f5',ground:'#6b4a2b',tip:'Toca para invertir la gravedad',flip:true}),{help:'Toca para cambiar suelo/techo'});

/* ---- BRICK BLAST ---- */
def('brick','Brick blast','🧱','#222a35',()=>{
  let px=[0,0],balls,bricks,sc=[0,0],pw;const BR=10,hue=['#ff6b6b','#ffa94d','#ffd43b','#69db7c','#4dabf7','#9775fa'];let t=0;
  const py=p=>p==0?H-60:60;
  return{
    init(){pw=W*.24;px=[W/2,W/2];bricks=[];const cols=7,bw=W/cols,bh=22;for(let r=0;r<6;r++)for(let c=0;c<cols;c++)bricks.push({x:c*bw+3,y:H/2-3*bh+r*bh+2,w:bw-6,h:bh-4});
      balls=[0,1].map(p=>({x:W/2,y:p==0?H-90:90,vx:rnd(-150,150),vy:p==0?-380:380,p}));},
    down(id,x,y){px[sideOf(y)]=clamp(x,pw/2,W-pw/2);},move(id,x,y){px[sideOf(y)]=clamp(x,pw/2,W-pw/2);},
    update(dt){t+=dt;if(t>75){endRound(sc[0]==sc[1]?-1:sc[0]>sc[1]?0:1,`¡Tiempo! ${sc[0]} – ${sc[1]}`);return;}const N=4,h=dt/N;for(let s=0;s<N;s++)for(const b of balls){b.x+=b.vx*h;b.y+=b.vy*h;if(b.x<BR||b.x>W-BR)b.vx*=-1,b.x=clamp(b.x,BR,W-BR);
      for(let p=0;p<2;p++){const yy=py(p),dir=p==0?1:-1;if(b.vy*dir>0&&Math.abs(b.y-yy)<BR+8&&Math.abs(b.x-px[p])<pw/2+BR){const off=(b.x-px[p])/(pw/2),sp=Math.min(Math.hypot(b.vx,b.vy)*1.03,900);b.vx=off*sp*.7;b.vy=-dir*Math.sqrt(Math.max(sp*sp-b.vx*b.vx,100));b.p=p;beep(500,.03);}}
      for(let i=bricks.length-1;i>=0;i--){const k=bricks[i];if(b.x>k.x-BR&&b.x<k.x+k.w+BR&&b.y>k.y-BR&&b.y<k.y+k.h+BR){bricks.splice(i,1);spark(k.x+k.w/2,k.y+k.h/2,hue[Math.floor((k.y-(H/2-66))/22)%6]||'#fff',7,200);sc[b.p]++;b.vy*=-1;beep(800,.03,'sine',.08);break;}}
      if(b.y>H+20||b.y<-20){const loser=b.y>H?0:1;sc[loser]=Math.max(0,sc[loser]-2);b.x=px[loser];b.y=py(loser)+(loser?30:-30);b.vx=rnd(-150,150);b.vy=loser?380:-380;b.p=loser;beep(150,.2,'sawtooth',.06);}}
      if(!bricks.length)endRound(sc[0]==sc[1]?-1:sc[0]>sc[1]?0:1,`${sc[0]} – ${sc[1]}`);},
    draw(){scene('neon','#1f2a4a');
      bricks.forEach(k=>{const c=hue[Math.floor((k.y-(H/2-66))/22)%6]||'#aaaaaa',q=spr('lad'+c,k.w+2,k.h+4,()=>{ctx.fillStyle=mx(c,0,.45);rrect(1,3,k.w,k.h,5);ctx.fill();ctx.fillStyle=_lg(0,0,0,k.h,mx(c,1,.3),c);rrect(1,1,k.w,k.h-1,5);ctx.fill();ctx.fillStyle='rgba(255,255,255,.4)';rrect(5,3,k.w-8,3,2);ctx.fill();});ctx.drawImage(q.cv,k.x-1,k.y-1,q.w,q.h);});
      for(let p=0;p<2;p++){btn(px[p]-pw/2,py(p)-10,pw,20,'',COL[p]);}for(const b of balls){glow(b.x,b.y,26,COL[b.p],.9);circle(b.x,b.y,BR,mx(COL[b.p],1,.35));}
      scoreSide(sc);if(t>65)for(let p=0;p<2;p++)TP(p,`⏱ ${Math.ceil(75-t)}`,H*.7,30,'#ffe066');}
  };
},{help:'Rompe más ladrillos · si se te escapa, −2'});

/* ---- BLOQUES (1 jugador) ---- */
def('blocks','Bloques','🟧','#6a3f2e',()=>{
  const SH=[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],[[0,0],[1,0],[2,0],[2,1],[2,2]],[[0,0],[0,1],[0,2],[1,2],[2,2]]];
  const CL=['#f59e0b','#ef4444','#22c55e','#3b82f6','#a855f7','#ec4899'];let b,pieces,drag=null,score=0,cs,ox,oy;
  const rec=load('tv_blk',0);const cub=(x,y,s,c)=>{const k=spr('cub'+c+s.toFixed(1),s,s,()=>{ctx.fillStyle=mx(c,0,.35);rrect(1,1,s-2,s-2,s*.16);ctx.fill();ctx.fillStyle=_lg(0,0,s,s,mx(c,1,.35),c,mx(c,0,.1));rrect(1.5,1.5,s-3,s-5,s*.15);ctx.fill();ctx.fillStyle='rgba(255,255,255,.3)';rrect(s*.18,s*.14,s*.64,s*.14,s*.07);ctx.fill();});ctx.drawImage(k.cv,x,y,k.w,k.h);};
  const geo=()=>{cs=Math.min(W*.94/8,H*.5/8);ox=(W-cs*8)/2;oy=H*.14;};
  const fits=(s,c,r)=>s.every(([x,y])=>c+x>=0&&c+x<8&&r+y>=0&&r+y<8&&b[(r+y)*8+c+x]<0);
  const deal=()=>{pieces=[0,1,2].map(i=>({s:pick(SH),c:ri(0,CL.length-1),i}));};
  const slot=i=>({x:W*(.18+i*.32),y:H*.8});
  const anyFit=()=>pieces.some(p=>p&&[...Array(64).keys()].some(k=>fits(p.s,k%8,Math.floor(k/8))));
  return{
    init(){geo();b=Array(64).fill(-1);deal();},resize:geo,
    down(id,x,y){for(const p of pieces){if(!p)continue;const q=slot(p.i);if(Math.abs(x-q.x)<W*.15&&Math.abs(y-q.y)<H*.1){drag={p,x,y};return;}}},
    move(id,x,y){if(drag){drag.x=x;drag.y=y;}},
    up(){if(!drag)return;const p=drag.p,c=Math.round((drag.x-ox)/cs-1),r=Math.round((drag.y-H*.1-oy)/cs-1);
      if(fits(p.s,c,r)){p.s.forEach(([x,y])=>b[(r+y)*8+c+x]=p.c);score+=p.s.length;pieces[p.i]=null;beep(500,.04);
        const full=[];for(let i=0;i<8;i++){if([...Array(8).keys()].every(k=>b[i*8+k]>=0))for(let k=0;k<8;k++)full.push(i*8+k);if([...Array(8).keys()].every(k=>b[k*8+i]>=0))for(let k=0;k<8;k++)full.push(k*8+i);}
        if(full.length){new Set(full).forEach(i=>{spark(ox+(i%8+.5)*cs,oy+(Math.floor(i/8)+.5)*cs,CL[b[i]],4,240);b[i]=-1;});score+=full.length*2;beep(900,.12,'sine',.1);}
        if(pieces.every(q=>!q))deal();if(!anyFit()){if(score>rec)save('tv_blk',score);endSolo(false,`Puntos: ${score} · Récord: ${Math.max(rec,score)}`);}}
      drag=null;},
    draw(){scene('wood','#6a4030');TS(`Puntos: ${score}`,W/2,H*.055,28,'#fff');T(`Récord: ${Math.max(rec,score)}`,W/2,H*.055+28,15,'#ffe0b0');still('tab',()=>{ctx.fillStyle='rgba(0,0,0,.35)';rrect(ox-6,oy-2,cs*8+12,cs*8+14,12);ctx.fill();ctx.fillStyle='#3a2016';rrect(ox-6,oy-6,cs*8+12,cs*8+12,12);ctx.fill();for(let i=0;i<64;i++){ctx.fillStyle='#543427';rrect(ox+(i%8)*cs+2,oy+Math.floor(i/8)*cs+2,cs-4,cs-4,6);ctx.fill();}});
      for(let i=0;i<64;i++){const x=ox+(i%8)*cs,y=oy+Math.floor(i/8)*cs;if(b[i]>=0)cub(x,y,cs,CL[b[i]]);}
      for(const p of pieces){if(!p||(drag&&drag.p==p))continue;const q=slot(p.i),s=cs*.5;p.s.forEach(([x,y])=>{cub(q.x-s+x*s,q.y-s+y*s,s,CL[p.c]);});}
      if(drag){const p=drag.p,c=Math.round((drag.x-ox)/cs-1),r=Math.round((drag.y-H*.1-oy)/cs-1);if(fits(p.s,c,r)){ctx.globalAlpha=.45;p.s.forEach(([x,y])=>cub(ox+(c+x)*cs,oy+(r+y)*cs,cs,CL[p.c]));ctx.globalAlpha=1;}p.s.forEach(([x,y])=>cub(drag.x-cs+x*cs,drag.y-H*.1-cs+y*cs,cs,CL[p.c]));}
      T('Arrastra las piezas al tablero',W/2,H*.95,15,'rgba(255,255,255,.6)');}
  };
},{cd:false,solo:true});

/* ---- TENNIS ---- */
def('tennis','Tennis','🎾','#2f8f46',()=>{
  let pl,ball,sc=[0,0],wait=1,serve=0;const PTS=5,PR=34;
  function srv(){ball={x:W/2,y:serve==0?H*.7:H*.3,vx:0,vy:0,z:0};wait=.8;}
  return{
    init(){pl=[{x:W/2,y:H*.85,tx:W/2,ty:H*.85},{x:W/2,y:H*.15,tx:W/2,ty:H*.15}];srv();},
    down(id,x,y){const p=sideOf(y);pl[p].tx=x;pl[p].ty=p==0?clamp(y,H/2+40,H-20):clamp(y,20,H/2-40);},move(id,x,y){this.down(id,x,y);},
    update(dt){for(const q of pl){q.sw=(q.sw||0)-dt;q.x+=clamp(q.tx-q.x,-600*dt,600*dt);q.y+=clamp(q.ty-q.y,-600*dt,600*dt);}
      if(wait>0){wait-=dt;if(wait<=0){ball.vy=serve==0?-420:420;ball.vx=rnd(-120,120);}return;}
      ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;if(ball.x<12||ball.x>W-12){ball.vx*=-1;ball.x=clamp(ball.x,12,W-12);}
      for(let p=0;p<2;p++){const q=pl[p],dir=p==0?1:-1;if(ball.vy*dir>0&&Math.hypot(ball.x-q.x,ball.y-q.y)<PR+10){const sp=Math.min(Math.hypot(ball.vx,ball.vy)*1.05+20,950);ball.vx=(ball.x-q.x)*8+rnd(-60,60);ball.vy=-dir*Math.sqrt(Math.max(sp*sp-ball.vx*ball.vx,90000));q.sw=.2;puff(ball.x,ball.y,'#fff',2);beep(600,.04,'square',.06);}}
      if(ball.y>H+15||ball.y<-15){const w=ball.y>H?1:0;sc[w]++;serve=1-w;beep(w?330:660,.2,'triangle',.08);if(sc[w]>=PTS){wait=99;later(()=>endRound(w,`${sc[0]} – ${sc[1]}`),500);}else srv();}},
    draw(){still('pista',()=>{ctx.fillStyle='#2f6f8f';ctx.fillRect(0,0,W,H);const r=seeded(3);for(let i=0;i<500;i++){ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(r()*W,r()*H,2,2);}const x=W*.08,w=W*.84;ctx.fillStyle=_lg(0,20,0,H-20,'#d5733f','#c4622f','#d5733f');ctx.fillRect(x,20,w,H-40);for(let i=0;i<500;i++){ctx.fillStyle=r()<.5?'rgba(255,220,180,.12)':'rgba(90,30,0,.1)';ctx.fillRect(x+r()*w,20+r()*(H-40),2,2);}ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeRect(x,20,w,H-40);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W/2,H*.3);ctx.lineTo(W/2,H*.7);ctx.moveTo(x,H*.3);ctx.lineTo(x+w,H*.3);ctx.moveTo(x,H*.7);ctx.lineTo(x+w,H*.7);ctx.moveTo(W*.18,20);ctx.lineTo(W*.18,H-20);ctx.moveTo(W*.82,20);ctx.lineTo(W*.82,H-20);ctx.stroke();
        ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(0,H/2+4,W,9);ctx.fillStyle='#20242c';ctx.fillRect(0,H/2-6,W,12);ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<W;i+=7){ctx.moveTo(i,H/2-6);ctx.lineTo(i,H/2+6);}ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(0,H/2-7,W,3);});
      pl.forEach((q,p)=>{const mv=Math.hypot(q.tx-q.x,q.ty-q.y)>3,s=p?-1:1,sw=Math.max(0,q.sw||0);person(q.x,q.y,p?Math.PI/2:-Math.PI/2,23,COL[p],{hat:'#ffffff',step:mv?performance.now()/60:0});ctx.save();ctx.translate(q.x+s*20,q.y-s*16);ctx.rotate((p?Math.PI:0)+.5-sw*7);ctx.strokeStyle=INK;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-14);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.55)';ell(0,-28,11,15);ctx.strokeStyle='#ffd54a';ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(0,-28,11,15,0,0,7);ctx.stroke();ctx.restore();});
      {const k=Math.min(1,Math.abs(ball.y-H/2)/(H*.35)),z=16*(1-k)+2;disc(ball.x+z*.7,ball.y+z,8,'rgba(0,0,0,.25)');circle(ball.x,ball.y,8+z*.2,'#d9f542');}scoreSide(sc);for(let p=0;p<2;p++)inHalf(p,()=>T('Mueve el dedo: devuelves la bola al tocarla',W/2,H-8,13,'rgba(255,255,255,.8)'));}
  };
},{help:'Muévete para devolver la bola'});
