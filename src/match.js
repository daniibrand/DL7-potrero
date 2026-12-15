/* ================= PARTIDO 3 vs 3 =================
   metros; x = largo, y = ancho (hacia la cámara), z = altura */
const L=38,W=19,CY=W/2,RC=3.2,GW=4.2,GH=2.25,BR=.16,G=9.8;
const IN={x:0,y:0,run:0,b:[0,0,0],hit:[0,0,0],rel:[0,0,0],mode:[null,null,null]};
/* 0 principiante, 1 avanzado, 2 difícil, 3 final de copa en difícil */
const DIFF=[{sp:.66,think:1.05,steal:.08,gk:.46,err:2.4,press:.2,sh:.5,rc:.62},{sp:.79,think:.6,steal:.28,gk:.68,err:1.7,press:.38,sh:.55,rc:.8},{sp:1.01,think:.2,steal:1.6,gk:1.15,err:.6,press:1.05,sh:1,rc:1},{sp:1.07,think:.15,steal:2.2,gk:1.35,err:.45,press:1.2,sh:1,rc:1}];
const MYG=[{gk:1.35},{gk:1.15},{gk:.95},{gk:.88}];let M=null;const SFX={play(){}};
function newMatch(o){
 const alt=o.alt!=null?o.alt:clash(o.a,o.b),sq=[squad(o.a,false,0),squad(o.b,alt,1)];
 M={o,t:[o.a,o.b],human:o.human??0,diff:o.diff??1,half:1,time:o.dur||75,dur:o.dur||75,score:[0,0],sup:[.15,.15],P:[],ball:{x:L/2,y:CY,z:0,vx:0,vy:0,vz:0,sp:0,rot:0},
  owner:null,last:0,lastP:null,passTo:null,state:'kick',st:0,ctrl:0,ctrlT:0,chg:-1,buf:null,fx:[],shake:0,rec:[],golden:0,stats:[{sh:0,ps:0,st:0},{sh:0,ps:0,st:0}],cine:null,frozen:[0,0],shot:null,tick:0,ev:[]};
 sq.forEach((s,t)=>s.forEach((q,i)=>{const[ve,at,de]=TEAMS[M.t[t]].st,b=q.star?1:0;
  M.P.push({...q,t,i,x:0,y:0,vx:0,vy:0,dir:t?Math.PI:0,h:t?Math.PI:0,ph:Math.random(),anim:'idle',at:0,al:0,lock:0,cd:0,sta:1,z:0,touch:0,think:rnd(.3),sp:.9+ve*.025+b*.05,atk:.5+at*.08+b*.14,def:.5+de*.09,pw:0,pk:null,act:null,hold:0,nx:rnd(-1,1),ny:rnd(-1,1),slideHit:0,react:0})}));
 kickoff(o.first??(Math.random()*2|0));return M}
const teamP=t=>M.P.filter(p=>p.t==t),goalX=t=>t?0:L,sgn=t=>t?-1:1,ownX=t=>t?L:0;
function kickoff(t){const f=[[.7,CY],[10,CY-3.5],[12,CY+4.5],[15.5,CY-1]];M.P.forEach(p=>{let[x,y]=f[p.i];if(p.t==t&&p.star){x=L/2-.55;y=CY-.1}if(p.t==t&&p.i==2){x=L/2-2.5;y=CY+3.4}
  p.x=p.t?L-x:x;p.y=p.t&&p.i?W-y:y;p.vx=p.vy=0;p.dir=p.h=p.t?Math.PI:0;p.anim='idle';p.lock=p.cd=p.z=0;p.act=null;p.pw=0;p.hold=0;p.slideHit=0});
 Object.assign(M.ball,{x:L/2,y:CY,z:0,vx:0,vy:0,vz:0,sp:0,in:0});M.owner=null;M.passTo=null;M.shot=null;M.buf=null;M.chg=-1;M.state='kick';M.st=1.1;M.koT=t;M.last=t;M.frozen=[0,0];M.ghost=0;
 const me=teamP(M.human<0?0:M.human);if(M.human>=0)M.ctrl=M.P.indexOf(me[t==M.human?3:2])}
const say=(k,d)=>M.ev.push([k,d]);
function setAnim(p,a,len){p.anim=a;p.at=0;p.al=len;p.lock=len}
/* pared más cercana: devuelve la normal hacia afuera si (x,y) está a menos de m metros */
function wallAt(x,y,m){const cx=x<RC?RC:x>L-RC?L-RC:x,cy=y<RC?RC:y>W-RC?W-RC:y,dx=x-cx,dy=y-cy,r=hyp(dx,dy);return r>RC-m?[dx/r,dy/r,r-(RC-m)]:null}
/* ---- movimiento con inercia: frena para girar, abre la curva cuando pica ---- */
function steer(p,dx,dy,run,dt){
 const has=M.owner==p;let m=Math.min(1,hyp(dx,dy));
 // contra la pared no empuja: se desliza a lo largo
 const wl=p.gk||Math.abs(p.y-CY)<GW/2-.2&&(p.x<2||p.x>L-2)?null:wallAt(p.x,p.y,has?.78:.45);if(wl){const c=dx*wl[0]+dy*wl[1];if(c>0){dx-=c*wl[0];dy-=c*wl[1];const t=hyp(dx,dy);if(t<.22*m)m=dx=dy=0;else{const k=m*Math.sqrt(t/m);dx*=k/t;dy*=k/t;m=k}}const v=p.vx*wl[0]+p.vy*wl[1];if(v>0){p.vx-=v*wl[0];p.vy-=v*wl[1];if(hyp(p.vx,p.vy)>.6)p.h=Math.atan2(p.vy,p.vx)}}
 const s=hyp(p.vx,p.vy);
 if(run&&m>.3&&p.sta>0&&!p.tired){p.sta-=dt*(p.pw&&p.pk=='turbo'?0:has?.2:.24)*(p.t==M.human&&!M.diff?.6:1);if(p.sta<=0){p.sta=0;p.tired=1}}else{p.sta=Math.min(1,p.sta+dt*(s<2?.22:.13));run=0;if(p.sta>.25)p.tired=0}
 p.run=run;let top=(run?7.9:5.3)*p.sp*(has?.93:1)*(p.gk?.9:1);if(p.pw)top*=p.pk=='turbo'?1.65:1.2;if(p.t!=M.human&&!p.gk&&M.human>=0)top*=DIFF[M.diff].sp;
 const want=Math.atan2(dy,dx);let tgt=top*m;
 if(m<.08){const n=Math.max(0,s-15*dt);if(s>.01){p.vx*=n/s;p.vy*=n/s}}
 else if(s<1){const a=13*dt;const c=s*Math.max(0,Math.cos(angd(p.h,want)));p.h=want;const n=Math.min(tgt,c+a);p.vx=Math.cos(want)*n;p.vy=Math.sin(want)*n}
 else{const d=angd(p.h,want),ad=Math.abs(d);let n=s;
  if(ad>2.15&&s>2.6){n=s-26*dt;p.brake=.12}
  else{const rate=lerp(13,has?4.4:5,clamp(s/8,0,1))*(p.pw?1.6:1);p.h+=clamp(d,-rate*dt,rate*dt);tgt*=1-.42*Math.min(1,ad/1.7);n=s<tgt?Math.min(tgt,s+lerp(12,3.6,s/8)*dt):Math.max(tgt,s-17*dt)}
  p.vx=Math.cos(p.h)*n;p.vy=Math.sin(p.h)*n}
 p.brake=Math.max(0,(p.brake||0)-dt);
 const face=m>.08?(s>1?p.h:want):Math.atan2(M.ball.y-p.y,M.ball.x-p.x);p.dir+=clamp(angd(p.dir,face),-11*dt,11*dt)}
/* ---- pelota ---- */
function ballStep(dt){const b=M.ball;if(b.sp){const s=hyp(b.vx,b.vy)||1,nx=-b.vy/s,ny=b.vx/s;b.vx+=nx*b.sp*dt;b.vy+=ny*b.sp*dt;b.sp*=1-.35*dt}
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const s=hyp(b.vx,b.vy);b.rot+=s*dt*2.2;
 if(b.z>0||b.vz>0){b.vz-=G*dt;if(b.z<=0&&b.vz<0){b.z=0;if(b.vz<-1.6){b.vz*=-.56;b.vx*=.9;b.vy*=.9;if(Math.abs(b.vz)>1.5)say('bounce',s)}else b.vz=0}}
 else if(s>0){const n=Math.max(0,s-(.9+.32*s)*dt);b.vx*=n/s;b.vy*=n/s}
 const inY=Math.abs(b.y-CY)<GW/2-BR&&b.z<GH-.1,ow=M.owner&&!M.owner.gk,re=ow?0:1,hit=f=>{if(f>1&&!ow&&M.state=='play'){M.shot=null}if(f>3&&!ow){say('wall',f);b.sp=0}};
 if(b.in){// dentro de la red
  const X=b.in==1?L:0,d=b.in==1?1:-1;if((b.x-X)*d>1.15){b.x=X+d*1.15;b.vx*=-.15}if((b.x-X)*d<.2){b.x=X+d*.2;b.vx=Math.abs(b.vx)*d*.2}if(Math.abs(b.y-CY)>GW/2-.2){b.y=CY+Math.sign(b.y-CY)*(GW/2-.2);b.vy*=-.2}if(b.z>GH-.2){b.z=GH-.2;b.vz=0}b.vx*=1-2*dt;b.vy*=1-2*dt;return}
 for(const[X,d]of[[0,-1],[L,1]]){const o=(b.x-X)*d;if(o>-BR){if(inY||(o>.05&&b.z<GH)){if(o>.2&&M.state=='play'){b.in=d;goal(d==1?0:1)}else if(M.state!='play'&&o>.2)b.in=d}
   else{const ay=Math.abs(Math.abs(b.y-CY)-GW/2);if((ay<.17&&b.z<GH)||(Math.abs(b.z-GH)<.17&&Math.abs(b.y-CY)<GW/2)){say('post');M.shake=.15;b.vy+=rnd(-3,3)}else hit(Math.abs(b.vx));b.x=X-d*BR;b.vx=-d*Math.abs(b.vx)*.72*re}}}
 if(b.y<BR){b.y=BR;hit(Math.abs(b.vy));b.vy=Math.abs(b.vy)*.74*re}if(b.y>W-BR){b.y=W-BR;hit(Math.abs(b.vy));b.vy=-Math.abs(b.vy)*.74*re}
 for(const cx of[RC,L-RC])for(const cy of[RC,W-RC]){const dx=b.x-cx,dy=b.y-cy;if((cx==RC?dx<0:dx>0)&&(cy==RC?dy<0:dy>0)){const r=hyp(dx,dy);if(r>RC-BR){const nx=dx/r,ny=dy/r,v=b.vx*nx+b.vy*ny;b.x=cx+nx*(RC-BR);b.y=cy+ny*(RC-BR);if(v>0){hit(v);b.vx-=(1+.74*re)*v*nx;b.vy-=(1+.74*re)*v*ny}}}}
 if(b.z>5){b.z=5;b.vz=-Math.abs(b.vz)*.4}}
function inside(p){p.x=clamp(p.x,.35,L-.35);p.y=clamp(p.y,.35,W-.35);for(const cx of[RC,L-RC])for(const cy of[RC,W-RC]){const dx=p.x-cx,dy=p.y-cy;if((cx==RC?dx<0:dx>0)&&(cy==RC?dy<0:dy>0)){const r=hyp(dx,dy);if(r>RC-.35){p.x=cx+dx/r*(RC-.35);p.y=cy+dy/r*(RC-.35)}}}}
/* ---- acciones ---- */
const own=p=>{const b=M.ball;if(M.owner&&M.owner!=p&&M.owner.t!=p.t){M.stats[p.t].st++;addSup(p.t,.07)}M.owner=p;M.last=p.t;M.lastP=p;M.passTo=null;M.shot=null;b.sp=0;p.touch=0;if(b.z<.4){b.vz=0;b.z=0}if(M.human==p.t&&!p.gk)setCtrl(p)};
const setCtrl=p=>{const i=M.P.indexOf(p);if(i!=M.ctrl){M.ctrl=i;M.ctrlT=.35}};
const addSup=(t,v)=>{const o=M.sup[t];M.sup[t]=Math.min(1,o+v*(v>.005?.5:1)*(M.human<0?1:t==M.human?[1.35,1,.68,.6][M.diff]:[.4,.95,1.5,1.7][M.diff]));if(o<1&&M.sup[t]>=1&&t==M.human)say('ready')};
function launch(p,tx,ty,tz,v,sp=0){const b=M.ball,dx=tx-b.x,dy=ty-b.y,d=hyp(dx,dy)||.01,T=d/v;b.vx=dx/T;b.vy=dy/T;b.z=Math.max(b.z,.05);b.vz=(tz-b.z)/T+.5*G*T;b.sp=sp;if(sp){const s=hyp(b.vx,b.vy),nx=-b.vy/s,ny=b.vx/s;b.vx-=nx*sp*T*.5;b.vy-=ny*sp*T*.5}
 M.owner=null;M.last=p.t;M.lastP=p;p.cd=.3}
const laneOpp=(p,x,y,r=.9)=>{const b=M.ball,dx=x-b.x,dy=y-b.y,d=hyp(dx,dy)||1;let w=9;for(const q of M.P)if(q.t!=p.t&&!q.gk&&q.lock<=.2){const k=((q.x-b.x)*dx+(q.y-b.y)*dy)/d;if(k>.3&&k<d){w=Math.min(w,Math.abs((q.x-b.x)*dy-(q.y-b.y)*dx)/d)}}return w};
function bestMate(p,a,use){let B=null,s=-9;const wn=use&&wallAt(p.x,p.y,4.5),lim=wn&&Math.cos(a)*wn[0]+Math.sin(a)*wn[1]>.6?.45:1.15;for(const q of M.P)if(q.t==p.t&&q!=p&&!q.gk){const d=hyp(q.x-p.x,q.y-p.y),df=Math.abs(angd(a,Math.atan2(q.y-p.y,q.x-p.x))),v=-df*(use?2.2:.7)-d*.03+Math.min(1.2,laneOpp(p,q.x,q.y))*.7+(use?0:(q.x-p.x)*sgn(p.t)*.05);if(v>s&&!(use&&df>lim)){s=v;B=q}}return B&&{q:B,s}}
function doPass(p,a,use,to){const b=M.ball,m=to?{q:to}:bestMate(p,a,use);addSup(p.t,.035);M.stats[p.t].ps++;
 if(!m){launch(p,b.x+Math.cos(a)*10,b.y+Math.sin(a)*10,0,13);b.vz=0;b.z=0;M.free=p.t;const ms=teamP(p.t).filter(q=>!q.gk&&q.lock<=.3||q==p).map(q=>({q,t:meet(q).t+(q==p?.25:0)})).sort((u,v)=>u.t-v.t)[0];M.passTo=ms?ms.q:null;M.passT=2.2;if(p.t==M.human&&ms)setCtrl(ms.q);say('pass');return}
 const q=m.q,d=hyp(q.x-b.x,q.y-b.y),blk=laneOpp(p,q.x,q.y)<.75&&d>4.5;let v=clamp(7.5+d*.62,9,18),T=d/v*1.1;const tx=clamp(q.x+q.vx*T*.8,.8,L-.8),ty=clamp(q.y+q.vy*T*.8,.8,W-.8);
 if(blk){launch(p,tx,ty,.1,clamp(d*1.05,6.5,12.5))}else{launch(p,tx,ty,0,v);b.z=0;b.vz=0}
 M.passTo=q;M.passT=1.8;if(p.t==M.human)setCtrl(q);say('pass')}
function doShoot(p,pw,ay,kind){if(p.t==M.human&&!M.diff&&!kind){pw=clamp(pw,.3,.86);const k=M.P[p.t?0:4];if(Math.abs(ay)<.5)ay=k.y>CY+.05?-.85:k.y<CY-.05?.85:rnd()<.5?-.85:.85}const b=M.ball,D=DIFF[M.diff],g=goalX(p.t),d=hyp(g-b.x,CY-b.y),hum=p.t==M.human;M.stats[p.t].sh++;addSup(p.t,.08);
 const e=(hum?[.55,.95,1,1][M.diff]:D.err)*(1.4-p.atk)*(.5+d*.05)*(hyp(p.vx,p.vy)>6.3?1.35:1);let ty=CY+clamp(ay,-1,1)*(GW/2-.35)+rnd(-e,e),tz=lerp(.25,2,clamp(pw,0,.9))+(pw>.93?rnd(.1,1.1):0)+rnd(-e,e)*.35,v=lerp(15,27,pw)*(.82+p.atk*.2),sp=0;
 if(kind=='canon'){v=36;tz=1.1;ty=CY+clamp(ay,-.7,.7)*1.6}
 if(kind=='comba'){v=19;sp=(b.y<CY?-1:1)*sgn(p.t)*26;tz=1.95;ty=CY+(ay?Math.sign(ay):b.y<CY?1:-1)*1.72}
 if(kind=='fantasma'){v=23;tz=1.2;ty=CY+clamp(ay,-.9,.9)*1.8;M.ghost=1.6}
 launch(p,g,ty,Math.max(.15,tz),v,sp);M.shot={t:p.t,p,age:0,kind,d};M.passTo=null;say(kind?'super':'shoot',pw);M.fx.push({k:'puff',x:b.x,y:b.y,t:0});if(kind)M.trail=kind}
function startKick(p,type,arg){const z=M.ball.z;p.act={type,arg,t:type=='pass'?.07:.13};setAnim(p,type=='pass'?'pass':z>1.25?'header':z>.5?'volley':'kick',type=='pass'?.26:.42);if(arg&&arg.a!=null)p.dir=p.h=type=='pass'?arg.a:p.dir;if(type=='shoot')p.dir=Math.atan2(CY-p.y,goalX(p.t)-p.x)}
function slide(p){if(p.lock>0||p.sta<.06)return;p.sta-=.1;setAnim(p,'slide',.62);p.slideHit=1;const s=Math.max(7.4,hyp(p.vx,p.vy)+1.6);p.h=p.dir;p.vx=Math.cos(p.dir)*s;p.vy=Math.sin(p.dir)*s;say('slide')}
function fall(p,t=1){if(p.pw||p.anim=='down')return;if(M.owner==p){M.owner=null;p.cd=.9}p.act=null;setAnim(p,'down',t);p.slideHit=0;M.fx.push({k:'puff',x:p.x,y:p.y,t:0})}
function useSuper(p){const k=p.kk=TEAMS[M.t[p.t]].star.pw;M.sup[p.t]=0;M.cine={t:1.05,p,k};say('cine',k)}
function fireSuper(p,k){p.pk=k;const R=q=>q.t!=p.t;
 if(k=='gambeta')p.pw=4.2;else if(k=='turbo'){p.pw=4;p.sta=1;p.tired=0}
 else if(k=='terremoto'){M.shake=.6;M.fx.push({k:'ring',x:p.x,y:p.y,t:0});M.P.filter(q=>R(q)&&!q.gk&&hyp(q.x-p.x,q.y-p.y)<9).forEach(q=>fall(q,1.9));p.pw=1.2;say('boom')}
 else if(k=='hielo'){M.frozen[1-p.t]=2.3;say('ice')}
 else startKick(p,'shoot',{pw:.8,ay:p.t==M.human&&Math.abs(IN.y)>.25?Math.sign(IN.y)*.9:rnd()<.5?-.9:.9,kind:k})}
function goal(t){M.score[t]++;M.state='goal';M.st=2.6;M.scorer=M.lastP&&M.lastP.t==t?M.lastP:null;M.gt=t;M.shake=.35;addSup(1-t,.25);M.P.forEach(p=>{p.act=null;p.pw=0;if(p.lock<=0||p.t==t&&!p.gk){p.lock=0}});M.recEnd=M.rec.length;M.shot=null;M.frozen=[0,0];say('goal',t)}
/* ---- arquero automático ---- */
function keeper(p,dt){const b=M.ball,g=ownX(p.t),d=sgn(p.t),D=M.human<0?DIFF[2]:p.t==M.human?MYG[M.diff]:DIFF[M.diff],bd=hyp(b.x-g,b.y-CY);
 if(M.owner==p){p.hold-=dt;p.anim='hold';p.dir+=clamp(angd(p.dir,d>0?0:Math.PI),-8*dt,8*dt);p.vx*=.8;p.vy*=.8;b.x=p.x+Math.cos(p.dir)*.35;b.y=p.y+Math.sin(p.dir)*.35;b.z=1.02;b.vx=b.vy=b.vz=0;
  const me=p.t==M.human&&p.hold<1.1&&IN.hit[0];if(p.hold<=0||me){const a=me&&hyp(IN.x,IN.y)>.3?Math.atan2(IN.y,IN.x):p.dir,m=bestMate(p,a,me&&hyp(IN.x,IN.y)>.3)||bestMate(p,p.dir,0);b.z=0;setAnim(p,'pass',.3);doPass(p,a,0,m.q)}return}
 const sh=M.shot&&M.shot.t!=p.t?M.shot:null,toG=(b.vx*d<-5);
 if(toG&&(!M.owner)){// anticipa el remate
  const tt=(p.x-b.x)/b.vx;if(tt>-.05&&tt<1.1){p.react+=dt;const rt=(sh&&sh.kind=='fantasma'?.42:sh&&sh.kind=='comba'?.36:.13)/D.gk;
   if(p.react>rt||sh==null){const t=Math.max(0,tt),cur=b.sp?b.sp*.5*t*t*(b.vx>0?1:-1)*.7:0,py=b.y+b.vy*t+cur,pz=b.z+b.vz*t-.5*G*t*t,dy=py-p.y;
    if(Math.abs(py-CY)<GW/2+.8){if(Math.abs(dy)>.62&&t<.46&&p.lock<=0){const sd=Math.sign(dy),right=sd*Math.cos(p.dir)>0;setAnim(p,right?'diveR':'diveL',.78);p.vy=clamp(dy/Math.max(.16,t)*.82,-5.6*D.gk,5.6*D.gk);p.vx=0;p.dv=sd;p.dz=pz;return}
     if(p.lock<=0){p.vy=clamp(dy*9,-4.4,4.4);p.vx=0;p.y+=p.vy*dt;p.anim=Math.abs(p.vy)>.6?'shuffle':'ready';p.ph+=dt*2.6;p.dir+=clamp(angd(p.dir,Math.atan2(b.y-p.y,b.x-p.x)),-9*dt,9*dt);return}}}}}
 else p.react=0;
 if(p.lock>0)return;
 const near=!M.owner&&bd<6&&hyp(b.vx,b.vy)<9&&M.P.every(q=>q==p||q.gk||hyp(q.x-b.x,q.y-b.y)>hyp(p.x-b.x,p.y-b.y)-.3);
 if(near||(M.owner&&M.owner.t!=p.t&&bd<4.2)){const a=Math.atan2(b.y-p.y,b.x-p.x);steer(p,Math.cos(a),Math.sin(a),1,dt);moveAnim(p,dt);return}
 const out=clamp(.75+bd*.085*D.gk,.8,2.3),tx=g+d*out,ty=CY+clamp((b.y-CY)*clamp(out/Math.max(2,bd)*1.5+.1,0,.5),-1.5,1.5),dx=tx-p.x,dy=ty-p.y,q=hyp(dx,dy);
 const v=Math.min(4.2*D.gk,q*6);p.vx=q>.05?dx/q*v:0;p.vy=q>.05?dy/q*v:0;p.anim=v>.7?'shuffle':'ready';p.ph+=dt*(v>.7?2.4:.9);p.dir+=clamp(angd(p.dir,Math.atan2(b.y-p.y,b.x-p.x)),-9*dt,9*dt)}
function gkTouch(p){const b=M.ball;if(p.cd>0||M.owner==p||M.state!='play')return;const D=M.human<0?DIFF[2]:p.t==M.human?MYG[M.diff]:DIFF[M.diff],dv=p.anim=='diveL'||p.anim=='diveR',dy=b.y-p.y,s=hyp(b.vx,b.vy),sh=M.shot&&M.shot.t!=p.t?M.shot:null;
 if(M.passTo&&M.passTo.t==p.t&&M.last==p.t&&!b.vx*sgn(p.t)<0)return;
 if(Math.abs(b.x-p.x)>.5+s*.008||b.z>(dv?2.15:2.2))return;const r=dv?(Math.sign(dy)==p.dv?1.5*clamp(p.at/.18,.5,1):.4):.66;if(Math.abs(dy)>r*(D.rc||1))return;
 if(M.owner&&M.owner.t!=p.t){const o=M.owner;if(o.pw&&rnd()<.7){p.cd=.8;fall(p,.9);return}o.cd=.6}
 const k=sh&&sh.kind,pf=k=='canon'?.78:k=='fantasma'?.45:k=='comba'?.5:clamp((s-18)*.03+(Math.abs(dy)>1.1?.16:0)+(b.z>1.7?.12:0),0,.55)/D.gk/D.gk;const far=sh&&k?clamp(1.35-sh.d/26,.2,1)/Math.max(.9,D.gk):1;
 p.cd=.35;if(sh&&!sh.dec){sh.dec=1;if(rnd()<pf*far){if(k=='canon'){p.vx=-sgn(p.t)*3;setAnim(p,'down',1.2);M.shake=.3;say('save')}return}}
 M.passTo=null;M.shot=null;
 if(sh&&(s>19||dv&&rnd()<.5)){b.vx=sgn(p.t)*rnd(3,8);b.vy=(Math.sign(dy)||1)*rnd(3,8);b.vz=rnd(1,4.5);b.sp=0;M.last=p.t;M.owner=null;say('save');M.fx.push({k:'star',x:b.x,y:b.y,z:b.z,t:0});addSup(p.t,.08)}
 else{own(p);p.hold=1.5;say(sh?'save':'catch');M.trail=null}}
function moveAnim(p,dt){const s=hyp(p.vx,p.vy);if(s<.5){p.anim='idle';p.ph=(p.ph+dt*.8)%1}else{p.anim=s<2.6?'walk':s<6?'run':'sprint';p.ph=(p.ph+dt*s/(s<2.6?1.7:s<6?2.5:3.1))%1}}
/* ---- inteligencia de los que no manejás ---- */
function aiField(p,dt){const b=M.ball,D=p.t==M.human?DIFF[1]:M.human<0?DIFF[2]:DIFF[M.diff],d=sgn(p.t),o=M.owner,att=o?o.t==p.t:M.last==p.t&&(M.passTo||M.free==p.t);
 p.think-=dt;const go=(x,y,run,stop=.25)=>{const dx=x-p.x,dy=y-p.y,q=hyp(dx,dy);if(q<stop)steer(p,0,0,0,dt);else{const m=Math.min(1,q/.9);steer(p,dx/q*m,dy/q*m,run&&q>1.5,dt)}};
 if(o==p){carrier(p,D,dt);return}
 if(M.passTo==p){const c=meet(p);go(c.x,c.y,c.r,.1);return}
 if(att){// apoyo: uno atrás, dos abiertos
  if(p.think<=0){p.think=rnd(.7,1.6);p.nx=rnd(-1,1);p.ny=rnd(-1,1)}
  const me=teamP(p.t).filter(q=>!q.gk&&q!=o&&q!=M.passTo).sort((u,v)=>(v.x-u.x)*d),first=me[0]==p,bx=(b.x-(p.t?L:0))*d;let x,y;const sd=b.y<CY?1:-1;
  if(first){x=clamp(bx+6+p.nx*1.6,8,L-3.6);y=CY+sd*(3.6+p.ny*1.8)}else{x=clamp(bx-2.5+p.nx*2.5,5,L-8);y=CY-sd*(2+p.ny*3);if(Math.abs(y-b.y)<3)y=b.y+(b.y<CY?4.5:-4.5)}
  for(const q of M.P)if(q.t!=p.t&&!q.gk){const e=hyp(q.x-p.x,q.y-p.y);if(e<2){y+=(p.y-q.y)/e*1.6}}
  go(p.t?L-x:x,clamp(y,1.2,W-1.2),Math.abs((p.t?L-x:x)-p.x)>4);return}
 // defensa
 const mates=teamP(p.t).filter(q=>!q.gk&&q.lock<=0.3),hum=p.t==M.human;const dist=q=>hyp(q.x-b.x,q.y-b.y)+(((q.x-b.x)*d>0)?1.5:0),ch=mates.slice().sort((u,v)=>dist(u)-dist(v))[0],uc=M.P[M.ctrl];
 if(o&&o.gk){go(clamp(o.x-sgn(o.t)*-1*(p.i==3?9:13),4,L-4),CY+(p.i-2)*4,0);return}
 if(!o&&ch==p&&!(hum&&uc!=p&&hyp(uc.x-b.x,uc.y-b.y)<hyp(p.x-b.x,p.y-b.y)+.5)){const c=meet(p);go(c.x,c.y,1,.05);return}
 if(o&&ch==p&&!(hum&&M.human>=0)){press(p,o,D,dt);return}
 if(o&&!hum&&D.press>=.9&&(goalX(o.t)-b.x)*sgn(o.t)<15&&mates.filter(q=>q!=ch).sort((u,v)=>hyp(u.x-goalX(o.t),u.y-CY)-hyp(v.x-goalX(o.t),v.y-CY))[0]==p){const k=clamp(.34*D.press,0,.5);go(lerp(b.x,goalX(o.t),k),lerp(b.y,CY,k),1,.15);return}
 const opp=M.P.filter(q=>q.t!=p.t&&!q.gk&&q!=o),un=mates.filter(q=>q!=ch&&!(hum&&q==uc));let mk=opp.slice().sort((u,v)=>hyp(u.x-p.x,u.y-p.y)-hyp(v.x-p.x,v.y-p.y))[0];
 const ot=un.find(q=>q!=p);if(ot&&mk){const m2=opp.find(q=>q!=mk);if(m2){const A=hyp(mk.x-p.x,mk.y-p.y)+hyp(m2.x-ot.x,m2.y-ot.y),B=hyp(m2.x-p.x,m2.y-p.y)+hyp(mk.x-ot.x,mk.y-ot.y);if(B<A-.5)mk=m2}}
 if(!mk){steer(p,0,0,0,dt);return}
 const gx=ownX(p.t);let x=lerp(mk.x,gx,.16),y=lerp(mk.y,CY,.2);x=lerp(x,b.x,.14);y=lerp(y,b.y,.14);if(o&&hum&&ch==p){x=lerp(o.x,gx,.25);y=lerp(o.y,CY,.25)}
 go(x,y,hyp(x-p.x,y-p.y)>3,.35)}
/* dónde alcanza la pelota: simula el recorrido con los mismos rebotes que la física */
function meet(p){const b=M.ball;let x=b.x,y=b.y,vx=b.vx,vy=b.vy,z=b.z,vz=b.vz,t=0;const h=.04,run=6.1*p.sp;for(;t<2.2;t+=h){if(z<1.1&&hyp(x-p.x,y-p.y)<.35+t*run)break;x+=vx*h;y+=vy*h;if(z>0||vz>0){z+=vz*h;vz-=G*h;if(z<0){z=0;vz=vz<-1.6?-vz*.56:0}}else{const s=hyp(vx,vy),k=s>.01?Math.max(0,s-(.9+.32*s)*h)/s:0;vx*=k;vy*=k}
  const w=wallAt(x,y,BR);if(w){x-=w[0]*w[2];y-=w[1]*w[2];const v=vx*w[0]+vy*w[1];if(v>0){vx-=1.74*v*w[0];vy-=1.74*v*w[1]}}}
 const q=wallAt(x,y,.4);if(q){x-=q[0]*q[2];y-=q[1]*q[2]}return{x,y,t,r:hyp(x-p.x,y-p.y)>1.5}}
function press(p,o,D,dt,auto){const b=M.ball,g=ownX(p.t),e=hyp(b.x-p.x,b.y-p.y);let t=e>2.2?.3:.05,x=b.x+o.vx*t,y=b.y+o.vy*t;if((p.x-o.x)*sgn(p.t)>.3){x=lerp(x,g,.2);y=lerp(y,CY,.2)}else if(e>1.3){x=lerp(x,g,.07)}
 const a=Math.atan2(y-p.y,x-p.x),m=auto?1:D.press<.4&&e<1.9?.5:D.press>1||e>1.6?1:.9;steer(p,Math.cos(a)*m,Math.sin(a)*m,e>2.4||auto&&e>1.2||(D.press>=1&&hyp(o.vx,o.vy)>5.5),dt);
 if(!auto&&e<1.9&&e>.8&&rnd()<dt*.55*D.press&&Math.abs(angd(p.dir,Math.atan2(b.y-p.y,b.x-p.x)))<.5)slide(p)}
function carrier(p,D,dt){const b=M.ball,g=goalX(p.t),d=sgn(p.t),gd=hyp(g-p.x,CY-p.y);let pr=9,pq;for(const q of M.P)if(q.t!=p.t&&!q.gk&&q.lock<=.2){const e=hyp(q.x-p.x,q.y-p.y);if(e<pr){pr=e;pq=q}}
 if(p.act)return;
 if(p.think<=0){p.think=D.think*rnd(.7,1.4);const ay=(rnd()<.5?-1:1)*rnd(.55,1),ln=laneOpp(p,g,CY+ay*1.6);
  if(M.sup[p.t]>=1&&p.star&&!p.pw&&M.human!=p.t){const k=TEAMS[M.t[p.t]].star.pw;if((/canon|comba|fantasma/.test(k)?gd<17:gd<22||pr<3)&&rnd()<.5){useSuper(p);return}}
  if((gd<13&&ln>.7&&rnd()<(gd<6?.95:gd<9?.6:.22)*(D.sh||1))||gd<3.6){startKick(p,'shoot',{pw:clamp(gd/14+rnd(-.15,.25),.2,.9),ay});return}
  if(!p.pw){const m=bestMate(p,p.dir,0);if(m){const open=Math.min(...M.P.filter(q=>q.t!=p.t&&!q.gk).map(q=>hyp(q.x-m.q.x,q.y-m.q.y))),fw=(m.q.x-p.x)*d;
   if((pr<1.9&&rnd()<.62&&open>1.2)||(fw>3&&open>2.2&&rnd()<.4)||(M.sup[p.t]>=1&&m.q.star&&rnd()<.5)){startKick(p,'pass',{a:Math.atan2(m.q.y-p.y,m.q.x-p.x),to:m.q});return}}}
  let best=-9,ba=0;const base=Math.atan2(CY-p.y,g-p.x);for(let i=-4;i<=4;i++){const a=base+i*.36,x=p.x+Math.cos(a)*2.6,y=p.y+Math.sin(a)*2.6;let s=-Math.abs(i)*.2;if(y<1||y>W-1)s-=2;if(x<1||x>L-1)s-=2;for(const q of M.P)if(q.t!=p.t&&!q.gk){const e=hyp(q.x+q.vx*.25-x,q.y+q.vy*.25-y);if(e<2.4)s-=(2.4-e)*(p.pw?.1:.8)}if(s>best){best=s;ba=a}}p.ca=ba}
 const a=p.ca??0;steer(p,Math.cos(a),Math.sin(a),p.pw||pr>2.2&&gd>8&&p.sta>.4||pr<1.4&&p.sta>.5,dt)}
/* ---- conducción: toques adelante, la pelota rueda suelta entre toque y toque ---- */
function dribble(p,dt){const b=M.ball,s=hyp(p.vx,p.vy),dx=b.x-p.x,dy=b.y-p.y,e=hyp(dx,dy);p.touch-=dt;
 if(b.z>.5){if(e>1.5){M.owner=null;return}b.vx=p.vx;b.vy=p.vy;return}
 if(e>(s>6.5?2.2:1.6)){M.owner=null;return}
 const a=p.h,run=s>6,pg=p.pw&&p.pk=='gambeta';
 if(s<1.2){let tx=p.x+Math.cos(p.dir)*.42,ty=p.y+Math.sin(p.dir)*.42;const w=wallAt(tx,ty,.24);if(w&&Math.abs(ty-CY)>GW/2-.3){tx-=w[0]*w[2];ty-=w[1]*w[2]}b.vx=(tx-b.x)*9;b.vy=(ty-b.y)*9;p.touch=0;return}
 const turn=Math.abs(angd(Math.atan2(b.vy,b.vx),a));
 if(p.touch<=0||(turn>.38&&e<1.05)||pg){const T=pg?.08:run?.4:.25,ld=pg?.5:run?1.2:.66;let tx=p.x+p.vx*T+Math.cos(a)*ld,ty=p.y+p.vy*T+Math.sin(a)*ld;if(Math.abs(ty-CY)>GW/2-.3||tx>1&&tx<L-1){const w=wallAt(tx,ty,.32);if(w){tx-=w[0]*w[2];ty-=w[1]*w[2]}}const k=1+.16*T;b.vx=(tx-b.x)/T*k;b.vy=(ty-b.y)/T*k;const bs=hyp(b.vx,b.vy),mx=s*1.5+2.4;if(bs>mx){b.vx*=mx/bs;b.vy*=mx/bs}if(p.touch<=0)say('touch');p.touch=T}}
function contacts(dt){const b=M.ball,o=M.owner;if(o&&o.gk)return;const s=hyp(b.vx,b.vy);
 let bp=null,bd=9;for(const p of M.P){if(p.cd>0||p==o)continue;const e=hyp(b.x-p.x,b.y-p.y);
  if(p.slideHit&&p.anim=='slide'&&p.at<.45){const fx=p.x+Math.cos(p.dir)*.6,fy=p.y+Math.sin(p.dir)*.6;if(b.z<.6&&hyp(b.x-fx,b.y-fy)<.72&&!(o&&o.pw)&&!(o&&o.t==p.t)){p.slideHit=0;p.cd=.1;if(o){M.stats[p.t].st++;addSup(p.t,.1);o.cd=.55;if(hyp(o.x-p.x,o.y-p.y)<.95&&rnd()<.6)fall(o,.75)}M.owner=null;M.last=p.t;M.passTo=null;M.shot=null;const a=p.dir+rnd(-.35,.35);b.vx=Math.cos(a)*5.6;b.vy=Math.sin(a)*5.6;b.vz=rnd(0,1.4);say('tackle');M.fx.push({k:'puff',x:b.x,y:b.y,t:0});return}
   if(o&&o.t!=p.t&&hyp(o.x-p.x,o.y-p.y)<.6){if(o.pw){p.slideHit=0}else{fall(o,.9);p.slideHit=0;say('tackle')}}continue}
  if(p.lock>0&&p.anim!='pass')continue;if(p.gk){continue}
  if(o){if(o.t==p.t)continue;if(b.z<1&&e<.62){const oe=hyp(b.x-o.x,b.y-o.y);if(o.pw){if(rnd()<dt*5)fall(p,.9);continue}if(o.safe>0)continue;
    const D=p.t==M.human?(p.mark?1.5:1):M.human<0?1:DIFF[M.diff].steal;if(e+.12<oe||rnd()<dt*(p.t==M.human&&p.mark?[4.6,3.1,1.45,1.1][M.diff]:2)*D*p.def*(o.star?.75:1)){o.cd=.5;own(p);p.safe=.7;say('steal');return}}continue}
  if(b.z<1.15&&e<.68&&e<bd){if(M.shot&&M.shot.t==p.t)continue;bd=e;bp=p}
  if(M.shot&&M.shot.t!=p.t&&b.z<1.8&&b.z>=1.15&&e<.45){bd=e;bp=p}}
 if(bp){if(s>15.5&&M.last!=bp.t){const k=M.shot&&M.shot.kind;if(k){fall(bp,1);bp.cd=.6;return}bp.cd=.3;const a=Math.atan2(b.vy,b.vx)+Math.PI+rnd(-1.1,1.1);b.vx=Math.cos(a)*s*.35;b.vy=Math.sin(a)*s*.35;b.vz=rnd(1,4);M.shot=null;M.last=bp.t;M.passTo=null;say('block')}
  else{const bf=M.buf&&bp==M.P[M.ctrl]&&bp.t==M.human?M.buf:null;own(bp);b.vx=lerp(b.vx,bp.vx,.75);b.vy=lerp(b.vy,bp.vy,.75);bp.touch=.1;bp.think=Math.min(bp.think,.15);if(bf){M.buf=null;bf.k=='pass'?startKick(bp,'pass',{a:aimA(bp),use:hyp(IN.x,IN.y)>.3}):startKick(bp,'shoot',{pw:bf.pw,ay:IN.y*1.2})}}}}
const aimA=p=>hyp(IN.x,IN.y)>.3?Math.atan2(IN.y,IN.x):p.dir;
/* ---- el jugador ---- */
function attMode(){const o=M.owner;return o?o.t==M.human:M.last==M.human&&!!M.passTo}
function userCtl(p,dt){const A=attMode(),o=M.owner,H=IN.hit,R=IN.rel,B=IN.b,md=IN.mode;for(let i=0;i<3;i++)if(H[i])md[i]=A?'a':'d';
 const m=hyp(IN.x,IN.y),gkH=o&&o.gk&&o.t==M.human;p.mark=0;
 if(A&&!gkH){
  if(H[0]){if(o==p&&!p.act)startKick(p,'pass',{a:aimA(p),use:m>.3});else M.buf={k:'pass',t:.8}}
  if(H[1])M.chg=0;
  if(H[2]&&M.sup[M.human]>=1){const s=teamP(M.human)[3];if(o==s&&!s.act)useSuper(s);else if(o==p&&!p.act)startKick(p,'pass',{a:Math.atan2(s.y-p.y,s.x-p.x),to:s})}
 }else if(!gkH){if(H[0])slide(p)}
 if(M.chg>=0){if(B[1])M.chg=Math.min(1,M.chg+dt*1.1);if(R[1]||!B[1]||M.chg>=1){const pw=Math.max(.12,M.chg);M.chg=-1;if(o==p&&!p.act)startKick(p,'shoot',{pw,ay:IN.y*1.2});else if(A)M.buf={k:'shoot',pw,t:1}}}
 if(M.buf&&(M.buf.t-=dt)<=0)M.buf=null;
 if(p.lock>0)return;
 const run=IN.run||(B[2]&&md[2]=='d');
 if(B[1]&&md[1]=='d'&&!A){p.mark=1;if(o&&!o.gk){if(m<.25){press(p,o,DIFF[2],dt,1);return}}else if(!o){const c=meet(p),a=Math.atan2(c.y-p.y,c.x-p.x);steer(p,Math.cos(a),Math.sin(a),1,dt);return}}
 if(M.passTo==p&&!o){const c=meet(p),dx=c.x-p.x,dy=c.y-p.y,q=hyp(dx,dy)||1,k=m<.25?1:.62;const x=dx/q*Math.min(1,q/.5)*k+IN.x*(1-k),y=dy/q*Math.min(1,q/.5)*k+IN.y*(1-k);steer(p,x,y,run||c.r&&q>2,dt);return}
 let x=IN.x,y=IN.y;if(p.mark&&o){const a=Math.atan2(M.ball.y-p.y,M.ball.x-p.x);x=x*.55+Math.cos(a)*.45;y=y*.55+Math.sin(a)*.45}
 steer(p,x,y,run,dt)}
function autoCtrl(dt){M.ctrlT-=dt;const o=M.owner,h=M.human;if(o&&o.t==h||M.passTo&&M.last==h)return;const c=M.P[M.ctrl];if(c.lock>0&&c.anim=='slide'||M.ctrlT>0)return;const b=M.ball,f=q=>hyp(q.x-b.x-b.vx*.2,q.y-b.y-b.vy*.2)+((q.x-b.x)*sgn(h)>0?1.2:0)+(q.lock>.2?4:0);
 const best=teamP(h).filter(q=>!q.gk).sort((u,v)=>f(u)-f(v))[0];if(best!=c&&f(best)<f(c)-1.5)setCtrl(best)}
/* ---- un paso de simulación ---- */
function step(dt){if(!M)return;const b=M.ball;M.tick++;M.shake=Math.max(0,M.shake-dt);M.fx.forEach(f=>f.t+=dt);M.fx=M.fx.filter(f=>f.t<(f.k=='ring'?.6:.4));
 if(M.cine){M.cine.t-=dt;if(M.cine.t<=0){const c=M.cine;M.cine=null;fireSuper(c.p,c.k)}return}
 if(M.state=='replay'||M.state=='end')return;
 if(M.state=='kick'){M.st-=dt;M.P.forEach(p=>{if(p.gk)keeper(p,dt);else moveAnim(p,dt)});if(M.st<=0){M.state='play';say('whistle');const k=teamP(M.koT)[3];own(k);k.think=.25}return}
 if(M.state=='play'){M.time-=dt*(M.golden?-1:1);for(const t of[0,1])addSup(t,dt*.013);
  if(!M.golden&&M.time<=0){M.time=0;const dng=M.shot;if(!dng){say('whistle2');if(M.half==1){M.half=2;M.time=M.dur;M.state='half';M.st=2.2}else if(M.o.ko&&M.score[0]==M.score[1]){M.golden=1;M.time=0;M.state='half';M.st=2.4}else{M.state='over';M.st=2.2}return}}}
 if(M.state=='half'||M.state=='over'){M.st-=dt;M.P.forEach(p=>{p.vx*=.9;p.vy*=.9;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.lock>0){p.lock-=dt;p.at+=dt}else{const w=M.score[p.t]-M.score[1-p.t];if(M.state=='over'&&w>0){p.anim='cele';p.ph+=dt*1.6}else if(M.state=='over'&&w<0)p.anim='sad';else moveAnim(p,dt)}});ballStep(dt);if(M.st<=0){if(M.state=='over')M.state='end';else kickoff(M.golden?Math.random()*2|0:M.o.first?0:1)}return}
 if(M.state=='goal'){M.st-=dt;for(const p of M.P){if(p.lock>0){p.lock-=dt;p.at+=dt;p.vx*=.93;p.vy*=.93}else if(p.t==M.gt&&!p.gk){const s=M.scorer||teamP(M.gt)[3];if(p==s){const a=Math.atan2((p.y<CY?1.5:W-1.5)-p.y,clamp(p.x,6,L-6)+sgn(p.t)*3-p.x);if(M.st>1.4)steer(p,Math.cos(a)*.8,Math.sin(a)*.8,0,dt);else p.vx=p.vy=0}else{const a=Math.atan2(s.y-p.y,s.x-p.x),e=hyp(s.y-p.y,s.x-p.x);e>1.3?steer(p,Math.cos(a),Math.sin(a),0,dt):p.vx=p.vy=0}if(hyp(p.vx,p.vy)<.6||M.st<1.4){p.anim='cele';p.ph+=dt*1.7;p.dir+=clamp(angd(p.dir,Math.PI/2),-6*dt,6*dt)}else moveAnim(p,dt)}else{p.vx*=.9;p.vy*=.9;p.anim='sad'}p.x+=p.vx*dt;p.y+=p.vy*dt;inside(p)}ballStep(dt);record();if(M.st<=0){if(M.golden){M.state='over';M.st=2.2}else{M.state='replay';M.st=0}}return}
 // juego
 for(const t of[0,1])M.frozen[t]=Math.max(0,M.frozen[t]-dt);if(M.ghost)M.ghost=Math.max(0,M.ghost-dt);
 if(M.passTo&&(M.passT-=dt)<=0){M.passTo=null}if(M.shot&&((M.shot.age+=dt)>1.6||hyp(b.vx,b.vy)<5)){M.shot=null}if(!M.shot)M.trail=null;
 if(M.human>=0)autoCtrl(dt);
 for(const p of M.P){p.cd=Math.max(0,p.cd-dt);p.safe=Math.max(0,(p.safe||0)-dt);if(p.pw){p.pw=Math.max(0,p.pw-dt);if(M.owner!=p&&p.pk=='gambeta')p.pw=Math.max(0,p.pw-dt*2)}
  if(M.frozen[p.t]&&!p.gk){p.vx=p.vy=0;continue}
  if(p.act){p.act.t-=dt;if(p.act.t<=0){const a=p.act;p.act=null;if(M.owner==p){if(a.type=='pass')doPass(p,a.arg.a,a.arg.use,a.arg.to);else doShoot(p,a.arg.pw,a.arg.ay,a.arg.kind)}}}
  if(p.lock>0){p.lock-=dt;p.at+=dt;const f=p.anim=='slide'?Math.max(0,1-dt*2.5):p.anim=='down'?1-dt*5:p.anim.startsWith('dive')?1-dt*2.2:1-dt*3.2;p.vx*=f;p.vy*=f;if(p.lock<=0){if(p.anim=='down'||p.anim=='slide'||p.anim.startsWith('dive'))setAnim(p,'getup',p.anim=='slide'?.14:.22);else p.lock=0;p.slideHit=0}
   if(p.gk){p.react+=0}}
  else if(p.gk)keeper(p,dt);
  else{if(p==M.P[M.ctrl]&&p.t==M.human)userCtl(p,dt);else aiField(p,dt);if(p.lock<=0)moveAnim(p,dt)}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(!(p.gk&&p.lock>0))inside(p);else p.y=clamp(p.y,CY-3,CY+3)}
 if(M.human>=0&&M.P[M.ctrl].lock>0&&M.chg>=0&&!IN.b[1])M.chg=-1;
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const p=M.P[i],q=M.P[j];if(p.anim=='down'||q.anim=='down')continue;const dx=q.x-p.x,dy=q.y-p.y,e=hyp(dx,dy)||.01;if(e<.72){const k=(.72-e)/2,a=p.pw?0:1,c=q.pw?0:1;p.x-=dx/e*k*a;p.y-=dy/e*k*a;q.x+=dx/e*k*c;q.y+=dy/e*k*c}}
 if(M.owner&&!M.owner.gk)dribble(M.owner,dt);
 ballStep(dt/2);ballStep(dt/2);if(M.state!='play'){return}
 M.P[0].t==0&&gkTouch(M.P[0]);gkTouch(M.P[4]);contacts(dt);
 // destraba situaciones quietas
 if(!M.owner&&hyp(b.vx,b.vy)<.3){M.idle=(M.idle||0)+dt;if(M.idle>4){M.idle=0;b.vx=(L/2-b.x)*.6;b.vy=(CY-b.y)*.6;b.vz=3}}else M.idle=0;
 record()}
function record(){if(M.tick%2)return;const b=M.ball;M.rec.push([b.x,b.y,b.z,b.rot,M.trail,M.P.map(p=>[p.x,p.y,p.dir,p.anim,frOf(p),p.pw?1:0]),M.ghost]);if(M.rec.length>210)M.rec.shift()}
const frOf=p=>p.lock>0&&p.al?clamp(p.at/p.al,0,.99):p.ph;
