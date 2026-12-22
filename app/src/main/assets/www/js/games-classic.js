"use strict";
/* Juegos clásicos (primera versión) */
/* 1. TRES EN RAYA */
def('ttt','Tres en raya','❌','#ef5b55',()=>{
  const ps=persist.ttt=persist.ttt||{s:0};
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  let b,turn,line=null,lock=false,s,ox,oy,c;
  const geo=()=>{s=Math.min(W*.9,H*.5);ox=(W-s)/2;oy=(H-s)/2;c=s/3;};
  const cen=i=>[ox+(i%3+.5)*c,oy+(Math.floor(i/3)+.5)*c];
  return{
    init(){geo();b=Array(9).fill(-1);turn=ps.s;ps.s^=1;},resize:geo,update(){},
    draw(){
      ctx.fillStyle='#4b3427';ctx.fillRect(0,0,W,H);
      ctx.strokeStyle=INK;ctx.lineWidth=13;ctx.lineCap='round';ctx.beginPath();
      for(let i=1;i<3;i++){ctx.moveTo(ox+i*c,oy+14);ctx.lineTo(ox+i*c,oy+s-14);ctx.moveTo(ox+14,oy+i*c);ctx.lineTo(ox+s-14,oy+i*c);}
      ctx.stroke();
      for(let i=0;i<9;i++){const v=b[i];if(v<0)continue;const[x,y]=cen(i),r=c*.28;for(const[lw,cl]of[[20,INK],[11,COL[v]]]){ctx.lineWidth=lw;ctx.strokeStyle=cl;ctx.beginPath();
        if(v==0){ctx.moveTo(x-r,y-r);ctx.lineTo(x+r,y+r);ctx.moveTo(x+r,y-r);ctx.lineTo(x-r,y+r);}else ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();}}
      if(line){const[a1,a2]=cen(line[0]),[b1,b2]=cen(line[2]);ctx.strokeStyle='#fff';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(a1,a2);ctx.lineTo(b1,b2);ctx.stroke();}
      const my=H/2+s/2+(H/2-s/2)/2;
      if(!lock)for(let p=0;p<2;p++)TP(p,turn==p?(p==0?'¡Tu turno! ✕':'¡Tu turno! ◯'):'Espera...',my,turn==p?30:20,turn==p?'#fff':'rgba(255,255,255,.4)');
    },
    down(id,x,y){
      if(lock||x<ox||x>=ox+s||y<oy||y>=oy+s)return;
      const i=Math.min(2,Math.floor((y-oy)/c))*3+Math.min(2,Math.floor((x-ox)/c));
      if(b[i]>=0)return;b[i]=turn;beep(turn?520:660,.06);
      for(const l of L)if(l.every(k=>b[k]==turn)){line=l;lock=true;const w=turn;later(()=>endRound(w),800);return;}
      if(b.every(v=>v>=0)){lock=true;later(()=>endRound(-1),600);return;}
      turn^=1;
    }
  };
},{cd:false});

/* 2. CONECTA 4 */
def('c4','4 en raya','🔴','#33465e',()=>{
  const ps=persist.c4=persist.c4||{s:0};
  const CO=7,RO=6;let b,turn,fall=null,lock=false,cs,ox,oy,winCells=null;
  const geo=()=>{cs=Math.min(W*.94/CO,H*.52/RO);ox=(W-cs*CO)/2;oy=(H-cs*RO)/2;};
  const at=(c,r)=>c>=0&&c<CO&&r>=0&&r<RO?b[r*CO+c]:-2;
  function check(c,r,p){for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const cells=[[c,r]];for(const sg of[1,-1]){let k=1;while(at(c+dx*k*sg,r+dy*k*sg)==p){cells.push([c+dx*k*sg,r+dy*k*sg]);k++;}}if(cells.length>=4)return cells;}return null;}
  return{
    init(){geo();b=Array(CO*RO).fill(-1);turn=ps.s;ps.s^=1;},resize:geo,
    update(dt){
      if(!fall)return;fall.vy+=3200*dt;fall.y+=fall.vy*dt;const ty=oy+(fall.r+.5)*cs;
      if(fall.y>=ty){const f=fall;fall=null;b[f.r*CO+f.c]=f.p;beep(300,.06,'sine',.12);
        const w=check(f.c,f.r,f.p);
        if(w){winCells=w;lock=true;later(()=>endRound(f.p),900);}
        else if(b.every(v=>v>=0)){lock=true;later(()=>endRound(-1),600);}
        else turn^=1;}
    },
    draw(){
      halves();
      if(fall)circle(ox+(fall.c+.5)*cs,fall.y,cs*.4,COL[fall.p]);
      ctx.fillStyle='#475569';rrect(ox-8,oy-8,cs*CO+16,cs*RO+16,18);ctx.fill();
      for(let r=0;r<RO;r++)for(let c=0;c<CO;c++){const v=b[r*CO+c];circle(ox+(c+.5)*cs,oy+(r+.5)*cs,cs*.4,v<0?'#0f172a':COL[v]);}
      if(winCells){ctx.strokeStyle='#fff';ctx.lineWidth=5;for(const[c,r]of winCells){ctx.beginPath();ctx.arc(ox+(c+.5)*cs,oy+(r+.5)*cs,cs*.4,0,Math.PI*2);ctx.stroke();}}
      const my=H/2+cs*RO/2+(H/2-cs*RO/2)/2;
      if(!lock)for(let p=0;p<2;p++)TP(p,turn==p?'¡Tu turno! Toca una columna':'Espera...',my,turn==p?24:18,turn==p?'#fff':'rgba(255,255,255,.4)');
    },
    down(id,x,y){
      if(lock||fall)return;const inBoard=y>=oy&&y<=oy+RO*cs;if(!inBoard&&sideOf(y)!=turn)return;
      const c=Math.floor((x-ox)/cs);if(c<0||c>=CO)return;
      let r=-1;for(let k=RO-1;k>=0;k--)if(b[k*CO+c]<0){r=k;break;}
      if(r<0)return;fall={c,r,p:turn,y:oy-cs*.5,vy:0};
    }
  };
},{cd:false});

/* 3. AIR HOCKEY */
def('hockey','Hockey de aire','🏒','#2368b8',()=>{
  let pk,m,sc,pr,mr,gw,wait=0;const GOALS=5;
  const geo=()=>{pr=Math.min(W,H)*.045;mr=Math.min(W,H)*.08;gw=W*.42;};
  const resetPuck=p=>{pk={x:W/2,y:p==0?H*.62:p==1?H*.38:H/2,vx:0,vy:0};};
  function setT(p,x,y){const k=m[p];k.tx=clamp(x,mr,W-mr);k.ty=p==0?clamp(y,H/2+mr,H-mr):clamp(y,mr,H/2-mr);}
  function goal(p){sc[p]++;beep(p?400:700,.25,'sawtooth',.06);buzz(80);
    if(sc[p]>=GOALS){later(()=>endRound(p,`${sc[0]} – ${sc[1]}`),500);wait=99;}else{resetPuck(1-p);wait=.7;}}
  return{
    init(){geo();sc=[0,0];m=[{x:W/2,y:H*.85,tx:W/2,ty:H*.85,vx:0,vy:0,id:null},{x:W/2,y:H*.15,tx:W/2,ty:H*.15,vx:0,vy:0,id:null}];resetPuck(-1);},
    resize:geo,
    down(id,x,y){const p=sideOf(y);if(m[p].id==null){m[p].id=id;setT(p,x,y);}},
    move(id,x,y){for(let p=0;p<2;p++)if(m[p].id===id)setT(p,x,y);},
    up(id){for(const k of m)if(k.id===id)k.id=null;},
    update(dt){
      const N=6,h=dt/N;if(wait>0)wait-=dt;
      for(let s=0;s<N;s++){
        for(const k of m){let dx=k.tx-k.x,dy=k.ty-k.y;const d=Math.hypot(dx,dy),mx=2600*h;if(d>mx){dx*=mx/d;dy*=mx/d;}k.x+=dx;k.y+=dy;k.vx=dx/h;k.vy=dy/h;}
        if(wait>0)continue;
        pk.x+=pk.vx*h;pk.y+=pk.vy*h;const f=Math.pow(.72,h);pk.vx*=f;pk.vy*=f;
        if(pk.x<pr){pk.x=pr;pk.vx=Math.abs(pk.vx)*.9;}
        if(pk.x>W-pr){pk.x=W-pr;pk.vx=-Math.abs(pk.vx)*.9;}
        const inGoal=Math.abs(pk.x-W/2)<gw/2-pr*.3;
        if(pk.y<pr&&!inGoal){pk.y=pr;pk.vy=Math.abs(pk.vy)*.9;}
        if(pk.y>H-pr&&!inGoal){pk.y=H-pr;pk.vy=-Math.abs(pk.vy)*.9;}
        if(pk.y<-pr){goal(0);break;}
        if(pk.y>H+pr){goal(1);break;}
        for(const k of m){const dx=pk.x-k.x,dy=pk.y-k.y,d=Math.hypot(dx,dy),md=pr+mr;
          if(d<md&&d>0){const nx=dx/d,ny=dy/d;pk.x=k.x+nx*md;pk.y=k.y+ny*md;const rv=(pk.vx-k.vx)*nx+(pk.vy-k.vy)*ny;
            if(rv<0){pk.vx-=1.9*rv*nx;pk.vy-=1.9*rv*ny;beep(900,.03,'sine',.08);}}}
        pk.x=clamp(pk.x,pr,W-pr);
        const sp=Math.hypot(pk.vx,pk.vy),MX=2800;if(sp>MX){pk.vx*=MX/sp;pk.vy*=MX/sp;}
      }
    },
    draw(){
      const g=10;ctx.fillStyle='#23426b';ctx.fillRect(0,0,W,H);ctx.fillStyle=INK;rrect(g-8,g-8,W-2*g+16,H-2*g+16,26);ctx.fill();ctx.fillStyle='#f4f4f0';rrect(g,g,W-2*g,H-2*g,20);ctx.fill();
      ctx.fillStyle='#e9e9e2';for(let y=40;y<H;y+=60)ctx.fillRect(g,y,W-2*g,2);
      ctx.fillStyle='#d9cf55';ctx.fillRect(g,H/2-4,W-2*g,8);ring(W/2,H/2,W*.14,'#d9cf55',5);
      ctx.fillStyle='#23426b';ctx.fillRect(W/2-gw/2,0,gw,g+2);ctx.fillRect(W/2-gw/2,H-g-2,gw,g+2);
      scoreSide(sc);
      circle(pk.x,pk.y+3,pr,'rgba(0,0,0,.2)');circle(pk.x,pk.y,pr,INK);circle(pk.x,pk.y,pr*.62,'#3a3a44');
      m.forEach((k,p)=>{circle(k.x,k.y+4,mr,'rgba(0,0,0,.25)');circle(k.x,k.y,mr,INK);circle(k.x,k.y,mr*.9,COL[p]);circle(k.x,k.y,mr*.62,'#fff');circle(k.x,k.y,mr*.45,COL[p]);ring(k.x,k.y,mr*.45,INK,3);});
    }
  };
});

/* 4. PING PONG */
def('pong','Pimpón','🏓','#f4b63a',()=>{
  let pw,ph,px,ball,sc,wait=0,serveTo=0;const PTS=5,BR=11;
  const geo=()=>{pw=W*.27;ph=16;};
  const padY=p=>p==0?H-64:64;
  function serve(){const sp=H*.55,a=rnd(-.5,.5);ball={x:W/2,y:H/2,vx:Math.sin(a)*sp,vy:(serveTo==0?1:-1)*Math.cos(a)*sp,sp};wait=.8;}
  function point(p){sc[p]++;beep(p?330:660,.2,'triangle',.08);buzz(60);serveTo=1-p;
    if(sc[p]>=PTS){wait=99;later(()=>endRound(p,`${sc[0]} – ${sc[1]}`),500);}else serve();}
  return{
    init(){geo();sc=[0,0];px=[W/2,W/2];serveTo=ri(0,1);serve();},resize:geo,
    down(id,x,y){px[sideOf(y)]=clamp(x,pw/2,W-pw/2);},move(id,x,y){px[sideOf(y)]=clamp(x,pw/2,W-pw/2);},
    update(dt){
      if(wait>0){wait-=dt;return;}
      const N=5,h=dt/N;
      for(let s=0;s<N;s++){
        ball.x+=ball.vx*h;ball.y+=ball.vy*h;
        if(ball.x<BR){ball.x=BR;ball.vx=Math.abs(ball.vx);}if(ball.x>W-BR){ball.x=W-BR;ball.vx=-Math.abs(ball.vx);}
        for(let p=0;p<2;p++){const py=padY(p),dir=p==0?1:-1;
          if(ball.vy*dir>0&&Math.abs(ball.y-py)<ph/2+BR&&Math.abs(ball.x-px[p])<pw/2+BR){
            const off=clamp((ball.x-px[p])/(pw/2),-1,1),a=off*1.05;ball.sp=Math.min(ball.sp*1.07,H*2.2);
            ball.vx=Math.sin(a)*ball.sp;ball.vy=-dir*Math.cos(a)*ball.sp;ball.y=py-dir*(ph/2+BR);beep(p?500:600,.04,'square',.06);}}
        if(ball.y>H+BR){point(1);return;}if(ball.y<-BR){point(0);return;}
      }
    },
    draw(){
      ctx.fillStyle='#3d3b24';ctx.fillRect(0,0,W,H);const tx=W*.1,ty=H*.1;ctx.fillStyle=INK;rrect(tx-8,ty-8,W-2*tx+16,H-2*ty+16,10);ctx.fill();ctx.fillStyle='#6b4a36';ctx.fillRect(tx,ty,W-2*tx,H-2*ty);
      ctx.fillStyle='#8a6a52';ctx.fillRect(W/2-2,ty,4,H-2*ty);ctx.fillStyle=INK;ctx.fillRect(tx-14,H/2-5,W-2*tx+28,10);
      scoreSide(sc);
      for(let p=0;p<2;p++){ctx.fillStyle=INK;rrect(px[p]-pw/2-4,padY(p)-ph/2-4,pw+8,ph+8,10);ctx.fill();ctx.fillStyle=COL[p];rrect(px[p]-pw/2,padY(p)-ph/2,pw,ph,8);ctx.fill();}
      circle(ball.x,ball.y,BR+3,INK);circle(ball.x,ball.y,BR,'#f4f1ea');
    }
  };
});

/* 5. SERPIENTES */
def('snake','Serpientes','🐍','#5b4370',()=>{
  let ch,S,grid,gt,gw,gh,trail,tctx,t=0,held=new Map(),done=false;const CS=4,TH=6;
  function mark(x,y,p){const cx=Math.floor(x/CS),cy=Math.floor(y/CS);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=cx+i,b=cy+j;if(a<0||b<0||a>=gw||b>=gh)continue;const k=b*gw+a;if(grid[k]===0||grid[k]===p+1){grid[k]=p+1;gt[k]=t;}}}
  function hit(x,y,p){if(x<TH/2||x>W-TH/2||y<ch+TH/2||y>H-ch-TH/2)return true;const k=Math.floor(y/CS)*gw+Math.floor(x/CS),v=grid[k];if(!v)return false;if(v===p+1&&t-gt[k]<.35)return false;return true;}
  return{
    init(){
      ch=Math.max(76,H*.11);gw=Math.ceil(W/CS);gh=Math.ceil(H/CS);grid=new Uint8Array(gw*gh);gt=new Float32Array(gw*gh);
      trail=document.createElement('canvas');trail.width=W*DPR;trail.height=H*DPR;tctx=trail.getContext('2d');tctx.setTransform(DPR,0,0,DPR,0,0);tctx.lineCap='round';tctx.lineWidth=TH;
      S=[{x:W*.3,y:H-ch-50,a:-Math.PI/2},{x:W*.7,y:ch+50,a:Math.PI/2}].map(s=>Object.assign(s,{gap:0,next:rnd(1.5,3.5),dead:false}));
    },
    down(id,x,y){if(y>H-ch)held.set(id,{p:0,d:x<W/2?-1:1});else if(y<ch)held.set(id,{p:1,d:x>W/2?-1:1});},
    move(id,x,y){if(held.has(id))this.down(id,x,y);},
    up(id){held.delete(id);},
    update(dt){
      if(done)return;t+=dt;const sp=95+t*2.5,tr=3.1;const turn=[0,0];for(const v of held.values())turn[v.p]+=v.d;
      const N=3,h=dt/N;
      for(let s=0;s<N;s++){
        for(let p=0;p<2;p++){const k=S[p];k.a+=clamp(turn[p],-1,1)*tr*h;const ox=k.x,oy=k.y;k.x+=Math.cos(k.a)*sp*h;k.y+=Math.sin(k.a)*sp*h;
          if(k.gap>0)k.gap-=h;else{k.next-=h;if(k.next<=0){k.gap=.22;k.next=rnd(1.8,4);}
            if(hit(k.x,k.y,p))k.dead=true;else{mark(k.x,k.y,p);tctx.strokeStyle=COL[p];tctx.beginPath();tctx.moveTo(ox,oy);tctx.lineTo(k.x,k.y);tctx.stroke();}}
          if(k.gap>0&&(k.x<0||k.x>W||k.y<ch||k.y>H-ch))k.dead=true;}
        if(S[0].dead||S[1].dead){done=true;buzz(150);beep(150,.4,'sawtooth',.08);const w=S[0].dead&&S[1].dead?-1:S[0].dead?1:0;later(()=>endRound(w,w<0?'¡Choque doble!':'¡'+NAMES[1-w]+' se ha chocado!'),900);break;}
      }
    },
    draw(){
      ctx.fillStyle='#0b1020';ctx.fillRect(0,0,W,H);ctx.drawImage(trail,0,0,W,H);
      S.forEach((k,p)=>{ctx.save();ctx.shadowColor=COL[p];ctx.shadowBlur=18;circle(k.x,k.y,TH*1.25,k.gap>0?'#fde047':'#fff');ctx.restore();circle(k.x+Math.cos(k.a)*2,k.y+Math.sin(k.a)*2,2.2,COL[p]);if(k.dead){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(k.x,k.y,16,0,Math.PI*2);ctx.stroke();}});
      for(let p=0;p<2;p++)inHalf(p,()=>{ctx.fillStyle=DARK[p];ctx.fillRect(0,H-ch,W,ch);ctx.strokeStyle=COL[p];ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W/2,H-ch+10);ctx.lineTo(W/2,H-10);ctx.moveTo(0,H-ch);ctx.lineTo(W,H-ch);ctx.stroke();
        T('◀ GIRA',W*.25,H-ch/2,26,COL[p]);T('GIRA ▶',W*.75,H-ch/2,26,COL[p]);});
    }
  };
});

/* 6. TIRA Y AFLOJA */
def('tug','Tira de la cuerda','💪','#18b48a',()=>{
  let b,taps=[0,0],done=false,flash=[0,0];
  return{
    init(){b=H/2;},
    down(id,x,y,live){if(!live||done)return;const p=sideOf(y);taps[p]++;flash[p]=.08;b+=(p==0?-1:1)*H*.022;beep(p?300:420,.03,'square',.04);
      if(b<=H*.07||b>=H*.93){done=true;const w=b<=H*.07?0:1;later(()=>endRound(w,'¡Qué dedos más rápidos!'),300);}},
    update(dt){flash[0]-=dt;flash[1]-=dt;},
    draw(){
      ctx.fillStyle=flash[1]>0?'#ff6b6b':RED;ctx.fillRect(0,0,W,b);ctx.fillStyle=flash[0]>0?'#5b9bff':BLUE;ctx.fillRect(0,b,W,H-b);
      ctx.fillStyle='#fff';ctx.fillRect(0,b-3,W,6);
      inHalf(0,()=>T('¡TOCA RÁPIDO!',W/2,(b+H)/2,32,'rgba(255,255,255,.9)'));
      inHalf(1,()=>T('¡TOCA RÁPIDO!',W/2,(H-b+H)/2,32,'rgba(255,255,255,.9)'));
      ctx.strokeStyle='rgba(255,255,255,.5)';ctx.setLineDash([8,8]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,H*.07);ctx.lineTo(W,H*.07);ctx.moveTo(0,H*.93);ctx.lineTo(W,H*.93);ctx.stroke();ctx.setLineDash([]);
    }
  };
});

/* 7. DUELO DEL OESTE */
def('duel','Duelo del Oeste','🤠','#b5652f',()=>{
  let st='wait',tw,goT=0,t=0,winner=-1;
  return{
    init(){tw=rnd(1.8,5);},
    update(dt){t+=dt;if(st=='wait'&&t>=tw){st='go';goT=t;beep(1000,.25,'square',.08);buzz(40);}},
    down(id,x,y){if(st=='end')return;const p=sideOf(y);
      if(st=='wait'){st='end';winner=1-p;beep(120,.3,'sawtooth',.08);later(()=>endRound(1-p,`¡${NAMES[p]} disparó antes de tiempo!`),700);}
      else if(st=='go'){st='end';winner=p;const ms=Math.round((t-goT)*1000);beep(200,.15,'sawtooth',.1);later(()=>endRound(p,`Reacción: ${ms} ms`),700);}},
    draw(){
      const go=st=='go';halves(go?'#14532d':'#3b2f1e',go?'#14532d':'#3b2f1e');
      ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(0,H/2-2,W,4);
      for(let p=0;p<2;p++){
        if(st=='wait'){TP(p,'🤠',H*.68,70,'#fff');TP(p,'Espera la señal...',H*.82,26,'#fde68a');TP(p,'¡No toques antes!',H*.88,18,'rgba(255,255,255,.6)');}
        else if(go)TP(p,'¡¡DISPARA!!',H*.75,54,'#fff');
        else TP(p,winner==p?'💥 ¡Bang!':'💀',H*.75,48,'#fff');
      }
    }
  };
},{cd:false});

/* 8. DUELO MATEMÁTICO */
def('math','Duelo matemático','➗','#3a8fd8',()=>{
  let q,sc=[0,0],locked=[false,false],wait=0,flash=null,bw,bh,by;const PTS=5;
  const geo=()=>{bw=W*.28;bh=Math.min(80,H*.09);by=H*.8;};
  function newQ(){const op=['+','−','×'][ri(0,2)];let a,b,r;
    if(op=='+'){a=ri(3,49);b=ri(2,49);r=a+b;}else if(op=='−'){a=ri(10,60);b=ri(1,a);r=a-b;}else{a=ri(2,12);b=ri(2,10);r=a*b;}
    const opts=new Set([r]);while(opts.size<3){const d=r+ri(-10,10);if(d!=r&&d>=0)opts.add(d);}
    q={txt:`${a} ${op} ${b}`,r,opts:[...opts].sort(()=>Math.random()-.5)};locked=[false,false];flash=null;}
  const bx=i=>W/2+(i-1)*(bw+W*.04)-bw/2;
  return{score:()=>sc,
    init(){geo();newQ();},resize:geo,
    update(dt){if(wait>0){wait-=dt;if(wait<=0){if(Math.max(...sc)>=PTS){const w=sc[0]>sc[1]?0:1;endRound(w,`${sc[0]} – ${sc[1]}`);}else newQ();}}},
    down(id,x,y,live){if(!live||wait>0)return;const p=sideOf(y);if(locked[p])return;const l=local(p,x,y);
      if(l.y<by-bh/2||l.y>by+bh/2)return;for(let i=0;i<3;i++)if(l.x>=bx(i)&&l.x<=bx(i)+bw){
        if(q.opts[i]==q.r){sc[p]++;flash={p,i,ok:true};wait=.9;beep(880,.12,'sine',.1);}
        else{locked[p]=true;flash={p,i,ok:false};beep(160,.2,'sawtooth',.07);buzz(60);if(locked[0]&&locked[1])wait=.9;}
        return;}},
    draw(){
      halves();ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(0,H/2-1,W,2);
      for(let p=0;p<2;p++)inHalf(p,()=>{
        T(q.txt+' = ?',W/2,H*.62,46,'#fff');T(`Puntos: ${sc[p]} / ${PTS}`,W/2,H*.93,18,'rgba(255,255,255,.6)');
        for(let i=0;i<3;i++){let c=locked[p]?'#475569':'#f8fafc';
          if(wait>0&&q.opts[i]==q.r)c='#22c55e';else if(flash&&flash.p==p&&flash.i==i&&!flash.ok)c='#ef4444';
          ctx.fillStyle=c;rrect(bx(i),by-bh/2,bw,bh,14);ctx.fill();T(String(q.opts[i]),bx(i)+bw/2,by,32,c=='#f8fafc'?'#0f172a':'#fff');}
        if(locked[p]&&wait<=0)T('¡Fallaste! Espera...',W/2,H*.7,18,'#fca5a5');
      });
    }
  };
});

/* 9. HIPOPÓTAMOS HAMBRIENTOS */
def('hippo','Tragabolas','🦛','#1b5fae',()=>{
  let balls,hp,sc=[0,0],t=0,done=false,top,bot;const BR=12,NB=18;
  return{score:()=>sc,
    init(){top=H*.16;bot=H*.84;balls=[];for(let i=0;i<NB;i++){const a=rnd(0,Math.PI*2),s=rnd(110,190);balls.push({x:W/2+rnd(-30,30),y:H/2+rnd(-30,30),vx:Math.cos(a)*s,vy:Math.sin(a)*s});}
      hp=[0,1].map(p=>({ext:0,st:0,ph:p?Math.PI:0}));},
    down(id,x,y,live){if(!live||done)return;const h=hp[sideOf(y)];if(h.st==0){h.st=1;beep(220,.06,'square',.05);}},
    update(dt){t+=dt;
      for(const h of hp){if(h.st==1){h.ext+=dt/.12;if(h.ext>=1){h.ext=1;h.st=2;}}else if(h.st==2){h.ext-=dt/.2;if(h.ext<=0){h.ext=0;h.st=0;}}}
      for(const b of balls){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<BR){b.x=BR;b.vx=Math.abs(b.vx);}if(b.x>W-BR){b.x=W-BR;b.vx=-Math.abs(b.vx);}
        if(b.y<top+BR){b.y=top+BR;b.vy=Math.abs(b.vy);}if(b.y>bot-BR){b.y=bot-BR;b.vy=-Math.abs(b.vy);}}
      for(let p=0;p<2;p++){const h=hp[p];if(h.ext<.5)continue;const m=this.mouth(p);
        for(let i=balls.length-1;i>=0;i--){const b=balls[i];if(Math.hypot(b.x-m.x,b.y-m.y)<m.r+BR*.5){balls.splice(i,1);sc[p]++;beep(p?600:750,.05,'sine',.1);}}}
      if(!done&&balls.length==0){done=true;const w=sc[0]==sc[1]?-1:sc[0]>sc[1]?0:1;later(()=>endRound(w,`${sc[0]} – ${sc[1]} bolas`),500);}
    },
    mouth(p){const h=hp[p],x=W/2+Math.sin(t*1.25+h.ph)*W*.36,reach=H*.24,r=W*.1;return p==0?{x,y:bot-r*.3-h.ext*reach,r}:{x,y:top+r*.3+h.ext*reach,r};},
    draw(){
      ctx.fillStyle='#0e7490';ctx.fillRect(0,0,W,H);ctx.fillStyle='#155e75';ctx.fillRect(0,top,W,bot-top);
      for(const b of balls){circle(b.x,b.y,BR,'#f8fafc');circle(b.x-3,b.y-3,BR*.35,'#fff');}
      for(let p=0;p<2;p++){const m=this.mouth(p),dir=p==0?1:-1,baseY=p==0?H:0;
        ctx.fillStyle=COL[p];ctx.fillRect(m.x-m.r*.55,Math.min(baseY,m.y),m.r*1.1,Math.abs(baseY-m.y));
        circle(m.x,m.y,m.r,COL[p]);circle(m.x,m.y-dir*m.r*.15,m.r*(.35+hp[p].ext*.35),'#1e1b4b');
        circle(m.x-m.r*.55,m.y+dir*m.r*.55,m.r*.18,'#fff');circle(m.x+m.r*.55,m.y+dir*m.r*.55,m.r*.18,'#fff');
        circle(m.x-m.r*.55,m.y+dir*m.r*.55,m.r*.08,'#000');circle(m.x+m.r*.55,m.y+dir*m.r*.55,m.r*.08,'#000');}
      inHalf(0,()=>{T(String(sc[0]),36,H-30,30,'#fff');T('Toca para comer',W/2,H-18,15,'rgba(255,255,255,.6)');});
      inHalf(1,()=>{T(String(sc[1]),36,H-30,30,'#fff');T('Toca para comer',W/2,H-18,15,'rgba(255,255,255,.6)');});
    }
  };
});

/* 10. CARRERA DE TORTUGAS */
def('turtle','Carrera de tortugas','🐢','#5aa83a',()=>{
  let pos=[0,0],nextF=[0,0],stun=[0,0],done=false,phase=[0,0],bw,bh,by;const STEPS=36;
  const geo=()=>{bw=W*.4;bh=Math.min(110,H*.13);by=H*.83;};
  function turtle(x,y,dir,c,ph){ctx.save();ctx.translate(x,y);ctx.scale(dir,1);const L=Math.sin(ph)*5;
    ctx.fillStyle='#65a30d';for(const[lx,ly]of[[-12,-14],[12,-14],[-12,14],[12,14]]){ctx.beginPath();ctx.arc(lx+(ly>0?L:-L),ly,6,0,Math.PI*2);ctx.fill();}
    circle(24,0,8,'#84cc16');circle(27,-3,2,'#000');ctx.beginPath();ctx.ellipse(0,0,20,15,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,11,8,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  return{
    init(){geo();},resize:geo,
    update(dt){stun[0]-=dt;stun[1]-=dt;},
    down(id,x,y,live){if(!live||done)return;const p=sideOf(y),l=local(p,x,y);if(l.y<by-bh/2||l.y>by+bh/2)return;
      const f=l.x<W/2?0:1;if(stun[p]>0)return;
      if(f==nextF[p]){pos[p]++;nextF[p]^=1;phase[p]+=1.6;beep(f?500:440,.03,'square',.04);
        if(pos[p]>=STEPS){done=true;later(()=>endRound(p,'¡Tortuga ganadora!'),400);}}
      else{stun[p]=.35;beep(120,.12,'sawtooth',.06);buzz(40);}},
    draw(){
      halves('#1e3a1e','#1e3a1e');const x0=40,x1=W-40,ly=[H/2+48,H/2-48];
      ctx.fillStyle='#a16207';ctx.fillRect(0,H/2-90,W,180);ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(0,H/2-1,W,2);
      for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#fff':'#000';ctx.fillRect(x1+8,H/2+i*9,10,9);ctx.fillRect(x0-18,H/2-90+i*9,10,9);}
      turtle(x0+(x1-x0)*pos[0]/STEPS,ly[0],1,BLUE,phase[0]);turtle(x1-(x1-x0)*pos[1]/STEPS,ly[1],-1,RED,phase[1]);
      for(let p=0;p<2;p++)inHalf(p,()=>{
        for(let f=0;f<2;f++){const x=f?W/2+W*.03:W/2-W*.03-bw,on=nextF[p]==f&&stun[p]<=0;ctx.fillStyle=stun[p]>0?'#7f1d1d':on?COL[p]:'#334155';rrect(x,by-bh/2,bw,bh,18);ctx.fill();T(f?'PIE DCHO':'PIE IZQ',x+bw/2,by,22,'#fff');}
        T('Alterna izquierda y derecha',W/2,by-bh/2-22,17,'rgba(255,255,255,.7)');});
    }
  };
});

/* 11. SUMO DE DISCOS */
def('sumo','Sumo','🥋','#f2b134',()=>{
  let R,r,cx,cy,d,joy=[null,null],done=false;const JR=60;
  return{
    init(){cx=W/2;cy=H/2;R=Math.min(W,H)*.43;r=R*.17;d=[{x:cx,y:cy+R*.5,vx:0,vy:0,out:false},{x:cx,y:cy-R*.5,vx:0,vy:0,out:false}];},
    down(id,x,y){const p=sideOf(y);if(!joy[p])joy[p]={id,ax:x,ay:y,x,y};},
    move(id,x,y){for(const j of joy)if(j&&j.id===id){j.x=x;j.y=y;}},
    up(id){for(let p=0;p<2;p++)if(joy[p]&&joy[p].id===id)joy[p]=null;},
    update(dt){if(done)return;
      for(let p=0;p<2;p++){const j=joy[p],k=d[p];if(j){let dx=j.x-j.ax,dy=j.y-j.ay;const l=Math.hypot(dx,dy);if(l>JR){dx*=JR/l;dy*=JR/l;}k.vx+=dx/JR*1100*dt;k.vy+=dy/JR*1100*dt;}
        const f=Math.pow(.35,dt);k.vx*=f;k.vy*=f;k.x+=k.vx*dt;k.y+=k.vy*dt;}
      const a=d[0],b=d[1],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy);
      if(dist<2*r&&dist>0){const nx=dx/dist,ny=dy/dist,ov=2*r-dist;a.x-=nx*ov/2;a.y-=ny*ov/2;b.x+=nx*ov/2;b.y+=ny*ov/2;
        const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const imp=-1.15*rv;a.vx-=imp*nx;a.vy-=imp*ny;b.vx+=imp*nx;b.vy+=imp*ny;beep(180,.06,'square',.08);buzz(25);}}
      for(const k of d)k.out=Math.hypot(k.x-cx,k.y-cy)>R;
      if(a.out||b.out){done=true;const w=a.out&&b.out?-1:a.out?1:0;beep(100,.4,'sawtooth',.08);later(()=>endRound(w,w<0?'¡Los dos fuera!':`¡${NAMES[1-w]} fuera del ring!`),700);}
    },
    draw(){
      halves();circle(cx,cy,R+14,'#78350f');circle(cx,cy,R,'#fef3c7');ctx.strokeStyle='#b45309';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,R*.6,0,Math.PI*2);ctx.stroke();
      d.forEach((k,p)=>{circle(k.x,k.y,r,k.out?'#64748b':COL[p]);circle(k.x,k.y,r*.55,'rgba(255,255,255,.25)');});
      joy.forEach((j,p)=>{if(!j)return;ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(j.ax,j.ay,JR,0,Math.PI*2);ctx.stroke();
        let dx=j.x-j.ax,dy=j.y-j.ay;const l=Math.hypot(dx,dy);if(l>JR){dx*=JR/l;dy*=JR/l;}circle(j.ax+dx,j.ay+dy,22,COL[p]);});
      for(let p=0;p<2;p++)if(!joy[p])TP(p,'Arrastra el dedo para empujar',H-28,17,'rgba(255,255,255,.65)');
    }
  };
});

