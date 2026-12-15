/* ================= TIROS LIBRES =================  x lateral, y hacia el arco, z altura */
let F=null;const GX=3.66,GZ=2.44,WD=9.15;
/* lugares desde donde se patea: [lateral, metros a la línea de fondo, nivel mínimo] */
const SPOTS=[[1.5,19,0],[-5,19,0],[5.5,19,0],[-9.5,18,0],[9.5,18,0],[-2,23,0],[-13,17.5,1],[13,17.5,1],[7,23,1],[-7.5,24,1],[0,27,1],[16,18,2],[-16,18,2],[-11,24,2],[11,25,2],[3,30,2]];
let spotBag=[];const spotNext=lv=>{spotBag=spotBag.filter(p=>p[2]<=lv);if(!spotBag.length)spotBag=SPOTS.filter(p=>p[2]<=lv).sort(()=>Math.random()-.5);const[x,y]=spotBag.pop();return{bx:x+rnd(-.8,.8),D:y+rnd(-.6,.6)}};
const spotName=()=>Math.round(hyp(F.bx,F.D))+' metros, '+(Math.abs(F.bx)<3.2?'de frente':(F.bx<0?'desde la izquierda':'desde la derecha'));
/* cámara detrás de la pelota, girada hacia el arco */
const fkP=(x,y,z)=>{const c=F.cam,a=x-c.x,b=y-c.y,d=Math.max(.5,a*c.fx+b*c.fy),k=816*VH/280/d;return[VW/2+(a*c.fy-b*c.fx)*k,F.hz+(c.h-z)*k,k]};
const fkAt=(a,b)=>[F.bx+F.cam.fy*a+F.cam.fx*b,-F.cam.fx*a+F.cam.fy*b];
const wallS=b=>(b.x-F.bx)*F.wn[0]+b.y*F.wn[1];
/* o: {t equipo que patea, r rival, lv 0..10, human, sup} */
function newFK(o){const lv=o.lv||0,sp=o.D?o:spotNext(2),D=sp.D,bx=sp.bx,n=o.n??(o.easy?2:clamp(3+(lv/3|0),3,5));
 const side=bx>=0?1:-1,tx=side*GX*.52-bx,th=hyp(tx,D),wn=[tx/th,D/th],dg=hyp(bx,D);// la barrera tapa el palo más cercano
 F={o,lv,D,bx,wn,wall:Array.from({length:n},(_,i)=>{const l=(i-(n-1)/2)*.56;return{l,x:bx+wn[0]*WD+wn[1]*l,y:wn[1]*WD-wn[0]*l,hit:0,j:rnd(.9,1.1)}}),ph:'aim',t:0,ax:-side*2.6,az:1.5,sx:0,sy:0,pw:0,ch:0,b:{x:bx,y:0,z:.11,rot:0},k:{x:-side*-2.1,z:0,v:0,vx:0,an:'ready',at:0,d:0},res:null,sup:o.sup||0,useS:0,trail:[],bon:o.target?{x:pick([-1,1])*rnd(2.2,3),z:rnd(.6,1.9)}:null,tf:o.tf||0,par:[]};
 F.k.x=side*-.5;F.k.x0=F.k.x;
 const wk=kitOf(o.r,clash(o.t,o.r));F.sq=squad(o.r,clash(o.t,o.r),1);F.me=squad(o.t,false,0)[3];
 const fx=-bx/dg,fy=D/dg;F.cam={h:3.1,fx,fy,x:bx-fx*12,y:-fy*12};F.hz=VH*.2;F.kd=Math.atan2(fy,fx);
 F.rx=side>0?1:-1;if(!o.human)F.ai={t:rnd(1,1.6)};F.bg=null;F.cr=[mkCrowdFK(o.t,o.r,0),mkCrowdFK(o.t,o.r,1)];return F}
function mkCrowdFK(a,b,f){if(!crowdC||mkCrowdFK.k!=a+'_'+b){mkCrowd([TEAMS[a].a,TEAMS[a].b],[TEAMS[b].a,TEAMS[b].b]);mkCrowdFK.k=a+'_'+b}return crowdC[f]}
function fkShoot(pw,S){if(F.ph!='aim')return;F.ph='run';F.t=0;F.pw=pw;F.useS=S?1:0;F.ay0=F.az}
function fkLaunch(){const b=F.b,p=F.pw,S=F.useS,acc=TEAMS[F.o.t].st[1];let x=F.ax,z=F.az,v=S?35:18.5+p*13;const e=(F.o.human?.22:lerp(.9,.35,F.o.lv/10))*(1.2-acc*.08);x+=rnd(-e,e);z+=rnd(-e,e)*.4;if(p>.86&&!S){const o=(p-.86)/.14;z+=o*rnd(.5,1.9);x+=rnd(-1,1)*o*.8}if(p<.3&&!S)z*=.6;
 const T=hyp(x-b.x,F.D)/v;b.vx=(x-b.x)/T;b.vy=F.D/T;b.vz=(z-b.z)/T+.5*9.8*T;b.cx=F.sx*11*(S?.5:1);b.cz=F.sy*8;F.ph='fly';F.t=0;F.T=T;F.err=rnd(-1,1)*lerp(.85,.3,Math.min(1,F.lv/9));say2('shoot',p);say2(S?'super':'kick')}
const say2=(k,d)=>F.o.ev&&F.o.ev(k,d);
function fkPath(n,fr){const b={x:F.b.x,y:0,z:.11},v=18.5+.62*13,T=hyp(F.ax-b.x,F.D)/v,vx=(F.ax-b.x)/T,vy=F.D/T,vz=(F.az-b.z)/T+4.9*T,r=[];for(let i=1;i<=n;i++){const t=T*fr*i/n;r.push([b.x+vx*t+.5*F.sx*11*t*t,vy*t,b.z+vz*t+.5*(-9.8+F.sy*8)*t*t])}return r}
function fkEnd(r){if(F.res)return;F.res=r;F.rt=0;say2(r)}
function fkStep(dt){if(!F)return;F.t+=dt;const b=F.b,k=F.k;k.at+=dt;
 if(F.bon)F.bon.p=(F.bon.p||0)+dt;
 if(F.ph=='aim'){if(F.ai&&(F.ai.t-=dt)<=0){const s=F.bx>=0?1:-1,sk=F.o.sk??.6,far=rnd()<sk+.15;F.sx=far?rnd(-.2,.2):s*-1*rnd(.3,.9);F.sy=rnd(-.6,.1);F.ax=(far?-s*rnd(lerp(1.6,2.7,sk),3.35):s*rnd(1.7,3.4))-F.sx*(far?3.4:3);F.az=rnd(.7,2)-F.sy*2.6;F.ai=null;fkShoot(rnd(.5,.82),F.sup>=1&&rnd()<.7)}k.x=F.k.x0+Math.sin(F.t*1.7)*.35;return}
 if(F.ph=='run'){if(F.t>.62)fkLaunch();return}
 const s=dt*.82;F.wt=(F.wt||0)+s;
 if(F.ph=='fly'){
  // barrera
  const oy=b.y,os=wallS(b);b.vx+=b.cx*s;b.vz+=(-9.8+b.cz)*s;b.x+=b.vx*s;b.y+=b.vy*s;b.z+=b.vz*s;b.rot+=s*14;if(b.z<.11&&b.vz<0){b.z=.11;b.vz*=-.5;b.vx*=.85;b.vy*=.9}
  if(F.trail.length<90)F.trail.push([b.x,b.y,b.z]);
  if(os<WD&&wallS(b)>=WD&&!b.back){const lat=(b.x-F.bx)*F.wn[1]-b.y*F.wn[0];const jz=wallJ();for(const w of F.wall)if(Math.abs(lat-w.l)<.31&&b.z<1.76+jz*w.j&&b.z>jz*w.j-.1){if(F.useS){w.hit=1;b.vx+=rnd(-.5,.5)}else{w.hit=.4;b.back=1;b.vy*=-.3;b.vx=-b.vx*.3+rnd(-3,3);b.vz=rnd(1,4);b.cx=b.cz=0;fkEnd('wall');say2('block');break}}}
  // arquero
  const ea=F.o.human?F.o.easy?1:F.o.mid?.6:0:0,vmax=2.1+F.lv*.1-ea*1.1,left=(F.D-.4-b.y)/Math.max(1,b.vy);const react=(F.useS?.5:.42)-F.lv*.013+ea*.2;
  if(!b.back&&F.wt>react&&left>-.02&&!k.out){const seen=clamp(.1+F.lv*.04+(1-left/F.T)*.4,0,1),px=b.x+b.vx*left+.5*b.cx*left*left*seen+F.err*left*2,pz=b.z+b.vz*left+.5*(-9.8+b.cz)*left*left,dx=px-k.x;
   if(!k.d){k.x+=clamp(dx*5,-vmax,vmax)*s;k.an=Math.abs(dx)>.15?'shuffle':'ready';if(left<.36&&Math.abs(dx)>.6&&Math.abs(px)<GX+1.2){k.d=Math.sign(dx);k.an=k.d<0?'diveR':'diveL';k.at=0;k.v=clamp(dx/Math.max(.2,left)*.8,-3.3-F.lv*.12,3.3+F.lv*.12)}else if(left<.2&&pz>1.9&&Math.abs(dx)<=.6&&!k.j){k.j=1;k.an='header';k.at=0}}}
  if(k.d){k.x+=k.v*s;k.v*=1-1.4*s}
  if(oy<F.D-.4&&b.y>=F.D-.4&&!b.back&&!k.out){const dx=b.x-k.x,r=k.d?(Math.sign(dx)==k.d?1.22-ea*.4:.35):.55-ea*.1,hz=k.d?b.z<2.25:b.z<2.3;if(Math.abs(dx)<r&&hz){const pf=F.useS?.85:clamp((F.pw-.62)*.9+(Math.abs(dx)>1?.22:0)+(b.z>1.95?.2:0),.02,.6);if(rnd()>pf){k.out=1;b.back=1;const c=Math.abs(dx)<.5&&F.pw<.6;b.vy=c?0:-b.vy*.22;b.vx=c?0:b.vx*.3+Math.sign(dx)*rnd(3,6);b.vz=c?0:rnd(1,4);b.cx=b.cz=0;if(c){b.held=1}fkEnd('save')}else if(F.useS){k.an='down';k.at=0;k.out=1}}}
  // arco
  if(oy<F.D&&b.y>=F.D&&!b.back){const ix=Math.abs(b.x),po=(Math.abs(ix-GX)<.15&&b.z<GZ+.1)||(Math.abs(b.z-GZ)<.15&&ix<GX+.1);
   if(po){const inn=rnd()<.35&&ix<GX+.04&&b.z<GZ+.04;say2('post');F.sh=.25;if(inn){b.vx*=-.5;b.vz=-2;b.x=clamp(b.x,-GX+.15,GX-.15);b.z=Math.min(b.z,GZ-.15);F.po=1;fkGoal()}else{b.back=1;b.vy*=-.45;b.vx+=rnd(-3,3);b.vz=rnd(-1,3);b.cx=b.cz=0;fkEnd('postout')}}
   else if(ix<GX&&b.z<GZ)fkGoal();else fkEnd('out')}
  if(F.in){if(b.y>F.D+1.6){b.y=F.D+1.6;b.vy*=-.1;b.vx*=.2;F.sh=F.sh||.12}if(Math.abs(b.x)>GX-.12){b.x=Math.sign(b.x)*(GX-.12);b.vx*=-.2}if(b.z>GZ-.1)b.z=GZ-.1;b.cx=b.cz=0}
  if(b.held){b.x=k.x+(k.d||0)*.9;b.y=F.D-.6}
  if(!F.res&&(F.t>3||b.vy<2&&F.t>1))fkEnd('out')}
 if(F.sh)F.sh=Math.max(0,F.sh-dt);if(F.res){F.rt+=dt;if(F.res=='goal'&&F.rt>.5&&!F.cel)F.cel=1}}
const wallJ=()=>{if(F.o.easy&&F.o.human)return 0;const t=(F.wt||0)-.16;return t>0&&t<.62?.34*Math.sin(t/.62*Math.PI):0};
function fkGoal(){F.in=1;const b=F.b,cor=(Math.abs(b.x)/GX)**2*.6+(b.z>1.7?.4:b.z<.5?.2:0),cv=Math.min(1,Math.abs(F.sx)),pts=[['Gol',100]];if(cor>.62)pts.push(['Al ángulo',Math.round(cor*10)*10]);if(cv>.35)pts.push(['Con efecto',Math.round(cv*8)*10]);if(F.D>23)pts.push(['De lejos',Math.round(F.D-20)*10]);if(F.po)pts.push(['Pegó en el palo',50]);if(F.bon&&hyp(b.x-F.bon.x,b.z-F.bon.z)<.75)pts.push(['¡Al blanco!',150]);F.pts=pts;F.gz=[b.x,b.z];fkEnd('goal')}
function fkTurf(){const w=Math.ceil(VW),h=Math.ceil(VH),c=mkc(w,h),g=c.getContext('2d'),A=[q9(hex('#58b880')),q9(hex('#4ca674'))],cl=[244,251,240],im=g.createImageData(w,h),D=im.data,f=816*VH/280,C=F.cam,ay=Math.abs(C.fy),ax=Math.abs(C.fx);
 for(let y=Math.ceil(F.hz)+1;y<h;y++){const d=C.h*f/(y-F.hz),k=f/d,t0=Math.max(.07,.9/k),tv=Math.max(.07,d*d/(C.h*f)*.6),tY=tv*ay+t0*ax,tX=t0*ay+tv*ax;for(let x=0;x<w;x++){const l=(x-VW/2)/k,X=C.x+C.fx*d+C.fy*l,Y=C.y+C.fy*d-C.fx*l,yy=F.D-Y,aX=Math.abs(X);let col=A[Math.floor((Y-F.D)/2.75)&1];
   if(((x*73+y*151+(x*y)%19)%17)==0)col=mix(col,[40,110,90],.3);if(yy<-4.2||aX>38)col=[86,74,150];else if(yy<-3||aX>37)col=[200,110,90];
   const e=(a,b,q)=>Math.abs(a-b)<q;if(e(yy,0,tY)&&aX<34||yy>0&&(e(aX,34,tX)||e(yy,16.5,tY)&&aX<20.16||e(yy,5.5,tY)&&aX<9.16||e(aX,20.16,tX)&&yy<16.5||e(aX,9.16,tX)&&yy<5.5||yy>16.5&&e(hyp(X,yy-11),9.15,Math.max(tX,tY))||hyp(X,yy-11)<.25))col=cl;
   const i=(y*w+x)*4;D[i]=col[0];D[i+1]=col[1];D[i+2]=col[2];D[i+3]=255}}g.putImageData(im,0,0);
 // carteles: fondo y costados, columna por columna
 const st=mkc(900,22),q=st.getContext('2d');q.fillStyle='#f2f0ff';q.fillRect(0,0,900,22);q.fillStyle='#ff8a72';q.fillRect(0,0,900,3);{let x=6;for(let i=0;x<900;i++){const t=ptext(ADS[i%6],['#d8303e','#2d448e','#2a7a48','#5b4aa8'][i%4],8);if(x+t.width>895)break;q.drawImage(t,x,8);x+=t.width+18}}
 for(let x=0;x<w;x++){const u=(x-VW/2)/f,vx=C.fx+C.fy*u,vy=C.fy-C.fx*u;let d=1e9,W=0;if(vy>.02){const e=(F.D+4.2-C.y)/vy;d=e;W=C.x+vx*e}for(const X of[-38,38]){const e=(X-C.x)/vx;if(e>0&&e<d){d=e;W=500+(X>0?-1:1)*(C.y+vy*e)}}if(d>400)continue;const k=f/d,y1=F.hz+C.h*k,y0=F.hz+(C.h-.95)*k,tx=(((W*22)%900)+900)%900|0;g.drawImage(st,tx,0,1,22,x,y0|0,1,Math.ceil(y1-y0)+1)}
 F.bg=c;F.bw=VW+'_'+VH}
function fkMap(g){const x=8,y=VH*.035|0,w=64,h=47,m=w/44;g.fillStyle='#1d1738';g.fillRect(x-2,y-2,w+4,h+4);g.fillStyle='#4ca674';g.fillRect(x,y,w,h);g.fillStyle='#f4fbf0';const c=x+w/2,R=(hw,d)=>{g.fillRect(c-hw*m|0,y,1,d*m|0);g.fillRect(c+hw*m|0,y,1,d*m|0);g.fillRect(c-hw*m|0,y+d*m|0,hw*2*m+1|0,1)};R(20.16,16.5);R(9.16,5.5);g.fillRect(x,y,w,1);g.fillRect(c-GX*m|0,y-2,GX*2*m+1|0,3);g.fillStyle='rgba(255,224,102,.65)';for(let i=1;i<8;i++)g.fillRect(lerp(c+F.bx*m,c,i/8)|0,lerp(y+F.D*m,y,i/8)|0,1,1);g.fillStyle='#2b2350';g.fillRect((c+F.bx*m|0)-2,(y+F.D*m|0)-2,5,5);g.fillStyle='#ff7a68';g.fillRect((c+F.bx*m|0)-1,(y+F.D*m|0)-1,3,3)}
function drawFK(dt){const g=ctx;gT+=dt;if(F.bw!=VW+'_'+VH){F.hz=VH*.2;fkTurf()}const sh=F.sh?Math.round(Math.sin(gT*90)*F.sh*8):0;g.save();g.fillStyle='#2b2350';g.fillRect(0,0,VW,VH);g.translate(sh,0);
 const cr=F.cr[(gT*(F.res=='goal'?6:1.6)|0)&1],hz=Math.round(F.hz);for(let x=-90-((F.cam.fx*260|0)+200)%200;x<VW;x+=cr.width)g.drawImage(cr,x,hz-TOPY+8);g.drawImage(F.bg,0,0);
 const bu=F.in?1:0,pl=(A,B,n,fn)=>{for(let i=0;i<=n;i++){const t=i/n;fn(lerp(A[0],B[0],t),lerp(A[1],B[1],t))}},dot=(x,y)=>{if(bu){const[gx,gy]=F.gp||(F.gp=fkP(F.gz[0],F.D+1.7,F.gz[1])),d=hyp(x-gx,y-gy);if(d<26){const q=.35*(1-d/26)*Math.max(0,1-F.rt*1.5);x+=(x-gx)*q;y+=(y-gy)*q}}g.fillRect(x|0,y|0,1,1)},ln=(A,B)=>pl(A,B,Math.max(2,hyp(A[0]-B[0],A[1]-B[1])/2|0),dot);
 const P0=x=>fkP(x,F.D,0),P1=x=>fkP(x,F.D,GZ),Q0=x=>fkP(x,F.D+1.8,0),Q1=x=>fkP(x,F.D+1.3,GZ),mx=(A,B,t)=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t)];
 const net=()=>{const quad=(...p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.fill()};g.fillStyle='rgba(43,35,80,.28)';quad(P0(-GX),P1(-GX),P1(GX),P0(GX));g.fillStyle='rgba(246,248,255,.62)';
  for(let i=0;i<=22;i++){const x=lerp(-GX,GX,i/22);ln(Q1(x),Q0(x));if(i%2==0)ln(P1(x),Q1(x))}for(let j=0;j<=8;j++)ln(mx(Q1(-GX),Q0(-GX),j/8),mx(Q1(GX),Q0(GX),j/8));
  for(const x of[-GX,GX]){for(let i=0;i<=6;i++)ln(mx(P0(x),P1(x),i/6),mx(Q0(x),Q1(x),i/6));for(let i=1;i<3;i++)ln(mx(P0(x),Q0(x),i/3),mx(P1(x),Q1(x),i/3))}};
 const posts=()=>{const S=[[P0(-GX),P1(-GX)],[P0(GX),P1(GX)],[P1(-GX),P1(GX)]];for(const[o,c,z]of[[2,'#2b2350',5],[1,'#ffffff',3]]){g.fillStyle=c;S.forEach(([A,B])=>pl(A,B,Math.ceil(hyp(A[0]-B[0],A[1]-B[1])),(x,y)=>g.fillRect((x|0)-o,(y|0)-o,z,z)))}g.fillStyle='#c4bce6';S.slice(0,2).forEach(([A,B])=>g.fillRect((A[0]|0)+1,B[1]+2,1,A[1]-B[1]))};
 net();const b=F.b,ball=()=>{const p=fkP(b.x,b.y,b.z),q=fkP(b.x,b.y,0),r=Math.max(2,Math.round(.16*p[2]));ell(q[0],q[1],Math.max(2,r),Math.max(1,r*.35|0),'rgba(30,20,70,.4)');
  if(F.ph=='fly'&&!F.res){const c=F.useS?['#fff6d0','#ffb04a','#ff5a3a']:['rgba(255,255,255,.7)','rgba(255,255,255,.4)','rgba(255,255,255,.2)'];F.trail.slice(-14).reverse().forEach((t,i)=>{const a=fkP(...t),z=Math.max(1,Math.round(.13*a[2]*(1-i/15)));g.fillStyle=c[Math.min(2,i/4|0)];g.fillRect(a[0]-z/2|0,a[1]-z/2|0,z,z)})}
  g.drawImage(ballSpr(r,b.rot),Math.round(p[0]-r-1.5),Math.round(p[1]-r-1.5))};
 const man=(p,x,y,z,an,f,dir)=>{const q=fkP(x,y,0),pp=Math.round(q[2]),s=sprite(p,an,f,dir,pp,.22,1);ell(q[0],q[1],pp*.36,Math.max(1,pp*.07|0),'rgba(30,20,70,.36)');spr(s,q[0],q[1]-z*q[2]-1)};
 const kf=()=>{const k=F.k,cy=/dive|down|header/.test(k.an),f=cy?Math.min(.99,k.at/(k.an=='header'?.5:.62)):(gT*(k.an=='shuffle'?2.4:.9))%1;man(F.sq[0],k.x,F.D-.35,0,F.res=='goal'&&!k.d&&!k.out&&F.rt>.5?'sad':k.an,f,F.kd)};
 if(b.y>F.D)ball();posts();if(b.y<=F.D&&b.y>F.D-.4)ball();kf();
 if(F.bon&&!F.res){const p=fkP(F.bon.x,F.D,F.bon.z),r=10+Math.sin(gT*5)*1.5;ring(p[0],p[1],r,r,'#ff6b5e',2);ring(p[0],p[1],r*.55,r*.55,'#ffffff',2);g.fillStyle='#ffe066';g.fillRect(p[0]-1|0,p[1]-1|0,3,3)}
 const past=wallS(b)>WD;if(b.y<=F.D-.4&&past)ball();const jz=wallJ();F.wall.forEach((w,i)=>{if(w.hit==1)man(F.sq[1+i%3],w.x,w.y,0,'down',Math.min(.9,F.t),1.2+i);else man(F.sq[1+i%3],w.x,w.y,jz*w.j,jz>.02?'jump':'wall',0,Math.PI/2)});
 // mira y trayectoria
 const hum=F.o.human;if(F.ph=='aim'&&hum){const n=F.o.easy?18:Math.round(lerp(13,6,Math.min(1,F.lv/10)));fkPath(n,n/18).forEach((q,i)=>{const p=fkP(...q),z=Math.max(2,Math.round(.09*p[2]));g.fillStyle='#2b2350';g.fillRect(p[0]-z/2-1|0,p[1]-z/2-1|0,z+2,z+2);g.fillStyle=(i+(gT*8|0))%3?'#ffffff':'#ffe066';g.fillRect(p[0]-z/2|0,p[1]-z/2|0,z,z)});
  const p=fkP(F.ax,F.D,F.az),X=p[0]|0,Y=p[1]|0;for(const[o,c]of[[1,'#2b2350'],[0,'#ffe066']]){g.fillStyle=c;for(const[x,y,w,h]of[[-9,0,6,1],[4,0,6,1],[0,-9,1,6],[0,4,1,6]])g.fillRect(X+x-o,Y+y-o,w+o*2,h+o*2)}}
 // pateador
 if(!past){const run=F.ph=='run',t=run?clamp(F.t/.5,0,1):F.ph=='aim'?0:1,[kx,ky]=fkAt(lerp(-1.15,-.34,t),lerp(-2.3,-.28,t));if(F.ph=='fly')ball();let an='idle',f=(gT*.8)%1;if(run){an=F.t<.46?'run':'kick';f=F.t<.46?(F.t*2.6)%1:clamp((F.t-.46)/.42,0,.99)}if(F.ph=='fly'){const kt=F.t+.16;an=kt<.42?'kick':'idle';f=kt<.42?kt/.42:(gT*.8)%1}if(F.ph!='fly')ball();man(F.me,kx,ky,0,an,f,-Math.PI/2+.12)}
 if(past&&F.ph=='fly'){const[kx,ky]=fkAt(-.34,-.28);const won=F.res=='goal'&&F.rt>.15;man(F.me,kx,ky,0,won?'cele':F.res&&F.rt>.3?'sad':F.t<.26?'kick':'idle',won?(gT*1.7)%1:F.t<.26?(F.t+.16)/.42:(gT*.8)%1,-Math.PI/2+.12)}
 g.restore();fkMap(g)}
