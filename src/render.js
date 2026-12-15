/* ================= DIBUJO DEL PARTIDO ================= */
const PX=20,YS=.56,ZS=18,MX=156,TOPY=74;let VW=480,VH=280,ctx,cam={x:L/2,y:0};
const sxW=x=>x*PX+MX,syW=(y,z=0)=>y*PX*YS-z*ZS+TOPY;
const COURTS=[{n:'Sintético',a:'#4fb07c',b:'#45a271',c:'#3f9868',l:'#f4fbf0',w1:'#f2f0ff',w2:'#ff8a72',z:'#57b8c8'},{n:'Parquet',a:'#e2ab6c',b:'#d89f60',c:'#cc9254',l:'#fffaf0',w1:'#fff2dc',w2:'#5a86d8',z:'#6aa4e0'},{n:'Playón',a:'#7f9bdc',b:'#7591d4',c:'#6c88cc',l:'#ffffff',w1:'#ffeef4',w2:'#ffb8d0',z:'#f0a0b8'}];
let court=null,crowdC=null;
function mkCrowd(ca,cb){const mk=f=>{const c=mkc(L*PX+MX*2,TOPY),g=c.getContext('2d');g.fillStyle='#2b2350';g.fillRect(0,0,c.width,c.height);let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let r=0;r<5;r++){const y=3+r*13;g.fillStyle=css(q9([52+r*9,40+r*8,96+r*10]));g.fillRect(0,y+9,c.width,13);for(let x=(r&1)*5-3;x<c.width;x+=10){const a=R(),b=R(),d=R();if(a<.08)continue;const up=f&&b<.45?-2:0,k=(x<c.width/2)==(d<.86)?ca:cb,col=a<.5?k[0]:a<.72?k[1]:pick2(a),Y=y+up+(b*2|0);const sk=SK[(b*5)|0];
  g.fillStyle='#221a44';g.fillRect(x-1,Y-1,9,13);g.fillStyle=css(ramp(col)[1]);g.fillRect(x,Y+5,7,8);g.fillStyle=css(ramp(col)[0]);g.fillRect(x,Y+5,3,2);g.fillStyle=css(ramp(sk)[1]);g.fillRect(x+2,Y,4,5);g.fillStyle='#3a2430';g.fillRect(x+2,Y-1,4,2);if(up){g.fillStyle=css(ramp(sk)[1]);g.fillRect(x-1,Y+1,2,5);g.fillRect(x+6,Y+1,2,5)}}}return c};
 const pal=['#ffd95e','#ff9ad0','#86c5ff','#7fe0c0'],pick2=a=>pal[(a*37|0)%4];crowdC=[mk(0),mk(1)]}
function perim(fn){const s=.04;for(let a=0;a<=Math.PI/2;a+=s/RC)fn(RC-Math.cos(a)*RC,RC-Math.sin(a)*RC,-Math.cos(a),-Math.sin(a));for(let x=RC;x<=L-RC;x+=s)fn(x,0,0,-1);for(let a=0;a<=Math.PI/2;a+=s/RC)fn(L-RC+Math.sin(a)*RC,RC-Math.cos(a)*RC,Math.sin(a),-Math.cos(a))}
const ADS=['YERBA LA SURGENTE','GOLAZO COLA','RADIO TRIBUNA','PASTAS DON TITO','POTRERO TV','BOTINES RAYO'];
function mkCourt(i,ta,tb){const C=COURTS[i],w=L*PX+MX*2,h=W*PX*YS+TOPY+26,c=mkc(w,h),g=c.getContext('2d');
 g.fillStyle='#3a3068';g.fillRect(0,TOPY-30,w,h);
 const floor=(x,y)=>{if(x<0||x>L||y<0||y>W)return 0;const cx=x<RC?RC:x>L-RC?L-RC:x,cy=y<RC?RC:y>W-RC?W-RC:y;return cx==x||cy==y||hyp(x-cx,y-cy)<=RC};
 const line=(x,y)=>{const t=.07,e=(a,b)=>Math.abs(a-b)<t;if(e(x,L/2))return 1;const r=hyp(x-L/2,y-CY);if(e(r,2.9)||r<.2)return 1;for(const X of[x,L-x]){if(X<.12&&Math.abs(y-CY)<GW/2)return 1;const dy=Math.max(0,Math.abs(y-CY)-1.6),d=hyp(X,dy);if(e(d,5.2))return 1;if(hyp(X-7.6,y-CY)<.16)return 1}return 0};
 const im=g.getImageData(0,0,w,h|0),D=im.data,put=(k,col)=>{D[k]=col[0];D[k+1]=col[1];D[k+2]=col[2];D[k+3]=255};const ca=q9(hex(C.a)),cb=hex(C.b),cc=hex(C.c),cl=hex(C.l),cz=hex(C.z);
 for(let py=0;py<(h|0);py++)for(let px=0;px<w;px++){const x=(px-MX)/PX,y=(py-TOPY)/(PX*YS);if(!floor(x,y))continue;const k=(py*w+px)*4;let col;
  if(line(x,y))col=cl;else{const X=Math.min(x,L-x),dy=Math.max(0,Math.abs(y-CY)-1.6),za=hyp(X,dy)<5.2,cen=hyp(x-L/2,y-CY)<2.9;
   if(i==0){const s=(Math.floor(x/2.375)&1);col=s?cb:ca;const n=(px*73+py*151+(px*py)%17)%23;if(n==0)col=cc;if(n==9)col=mix(col,[255,255,220],.18)}
   else if(i==1){const r=py>>2,q=(px+(r*r*19+r*31)%46)%46;col=(py&3)==3||q==0?cc:((r*7+((px+(r*r*19+r*31)%46)/46|0)*5+r*r)%3)?ca:cb;if(za||cen)col=mix(col,cz,.72)}
   else{col=((px*31+py*57)%29)==0?cc:ca;if(za||cen)col=mix(cz,col,(px*17+py*13)%31==0?.25:0)}
   if(y<.55)col=mix(col,[30,20,70],.28)}
  put(k,col)}
 g.putImageData(im,0,0);
 // pared del fondo (con publicidad)
 const c1=css(q9(hex(C.w1))),c2=css(q9(hex(C.w2))),H=22;perim((x,y,nx,ny)=>{const X=Math.round(sxW(x)),Y=Math.round(syW(y)),sh=Math.abs(nx)>.5;g.fillStyle=sh?css(mix(hex(C.w1),[60,40,110],.3)):c1;g.fillRect(X,Y-H,1,H);g.fillStyle=c2;g.fillRect(X,Y-H,1,4);g.fillStyle='#2b2350';g.fillRect(X,Y-H-1,1,1);g.fillRect(X,Y-1,1,1);if((X%26)==0){g.fillStyle='rgba(43,35,80,.25)';g.fillRect(X,Y-H+4,1,H-5)}
  g.fillStyle='rgba(190,230,255,.16)';g.fillRect(X,Y-H-24,1,23);if(X%52==0){g.fillStyle='#9d93cf';g.fillRect(X,Y-H-25,2,24)}g.fillStyle='#c9c2ee';g.fillRect(X,Y-H-25,1,1)});
 let ax=sxW(RC)+14;ADS.forEach((s,n)=>{const t=ptext(s,['#d8303e','#2d448e','#2a7a48','#5b4aa8'][n%4],8);if(ax+t.width<sxW(L-RC)){g.drawImage(t,ax,TOPY-14);ax+=t.width+16}});
 // laterales cortos
 for(const s of[0,1]){const X=s?sxW(L):sxW(0)-6;for(const[y0,y1]of[[RC*.9,CY-GW/2],[CY+GW/2,W-RC*.9]]){const a=syW(y0)-H,b=syW(y1);g.fillStyle=c1;g.fillRect(X,a,6,b-a);g.fillStyle=c2;g.fillRect(s?X:X+3,a,3,b-a-2);g.fillStyle='#2b2350';g.fillRect(s?X+6:X-1,a,1,b-a);g.fillRect(X,b,6,1)}}
 court={c,i};mkCrowd([TEAMS[ta].a,TEAMS[ta].b],[TEAMS[tb].a,TEAMS[tb].b])}
function goalBack(s){const g=ctx,X=sxW(s?L:0),d=s?1:-1,dp=1.2*PX*d,y0=syW(CY-GW/2),y1=syW(CY+GW/2),h=GH*ZS;
 g.fillStyle='rgba(30,20,60,.35)';g.fillRect(Math.min(X,X+dp),y0,Math.abs(dp),y1-y0);g.fillStyle='rgba(240,244,255,.5)';
 for(let i=0;i<=6;i++){const yy=lerp(y0,y1,i/6);g.fillRect(X+dp,yy-h*.8,1,h*.8)}for(let j=0;j<5;j++)for(let k=0;k<(y1-y0+0);k+=2)g.fillRect(X+dp,y0+k-j*h*.2,1,1);
 for(let i=0;i<=8;i++)for(let k=0;k<=Math.abs(dp);k+=2){const t=k/Math.abs(dp);g.fillRect(X+k*d,lerp(y0,y1,i/8)-h+t*h*.2,1,1)}for(let k=4;k<24;k+=5)for(let q=0;q<(y1-y0);q+=2)g.fillRect(X+k*d,y0+q-h+k/24*h*.2,1,1);
 post(X,y0,h)}
const post=(X,y,h)=>{ctx.fillStyle='#2b2350';ctx.fillRect(X-2,y-h-1,5,h+2);ctx.fillStyle='#fff';ctx.fillRect(X-1,y-h,3,h);ctx.fillStyle='#c4bce6';ctx.fillRect(X+1,y-h,1,h)};
function goalFront(s){const g=ctx,X=sxW(s?L:0),d=s?1:-1,dp=24,y0=syW(CY-GW/2),y1=syW(CY+GW/2),h=GH*ZS;g.fillStyle='rgba(240,244,255,.55)';for(let k=0;k<=dp;k+=4)for(let q=0;q<h*(1-k/dp*.2);q+=2)g.fillRect(X+k*d,y1-q,1,1);for(let q=0;q<h;q+=5)for(let k=0;k<dp;k+=2)g.fillRect(X+k*d,y1-q*(1-k/dp*.2),1,1);
 g.fillStyle='#2b2350';g.fillRect(X-2,y0-h-1,5,y1-y0+2);g.fillStyle='#fff';g.fillRect(X-1,y0-h,3,y1-y0);post(X,y1,h)}
const ell=(x,y,rx,ry,c)=>{ctx.fillStyle=c;for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(1-(j/(ry+.5))**2));ctx.fillRect(Math.round(x-w),Math.round(y+j),w*2+1,1)}};
const spr=(s,x,y)=>ctx.drawImage(s.c,Math.round(x-s.ox),Math.round(y-s.oy));
function ring(x,y,rx,ry,c,w=2){ctx.fillStyle=c;const n=Math.max(16,rx*5|0);for(let i=0;i<n;i++){const a=i/n*TAU;ctx.fillRect(Math.round(x+Math.cos(a)*rx),Math.round(y+Math.sin(a)*ry),w,w>1?1:1)}}
let gT=0;const parts=[];
function drawMatch(dt,rep){gT+=dt;const g=ctx;let S;
 if(rep){const n=M.recEnd||M.rec.length,i=clamp(rep.i,0,n-1);const r=M.rec[i|0];if(!r)return;S={b:{x:r[0],y:r[1],z:r[2],rot:r[3]},trail:r[4],P:r[5].map((q,k)=>({p:M.P[k],x:q[0],y:q[1],dir:q[2],anim:q[3],f:q[4],pw:q[5]})),ghost:r[6]}}
 else S={b:M.ball,trail:M.trail,P:M.P.map(p=>({p,x:p.x,y:p.y,dir:p.dir,anim:p.anim,f:frOf(p),pw:p.pw})),ghost:M.ghost};
 const b=S.b,lo=M.owner?M.owner.vx*.42:M.ball.vx*.22;cam.l=(cam.l||0)+((rep?0:clamp(lo,-3.4,3.4))-(cam.l||0))*(1-Math.exp(-dt*5));const lx=cam.l,cw=VW/PX/2,tx=clamp(b.x+lx,Math.min(L/2,cw-MX/PX),Math.max(L/2,L-cw+MX/PX)),full=TOPY+W*PX*YS+22,ty=clamp(syW(b.y)-VH*.55,0,Math.max(0,full-VH));
 const k=1-Math.exp(-dt*(rep?5:4.2));cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;
 const sk=M.shake>0?Math.round(Math.sin(gT*90)*M.shake*8):0,ox=Math.round(cam.x*PX+MX-VW/2)+sk,oy=Math.round(cam.y);
 g.fillStyle='#2b2350';g.fillRect(0,0,VW,VH);g.save();g.translate(-ox,-oy);
 const hot=M.state=='goal'||M.state=='over';g.drawImage(crowdC[(gT*(hot?6:1.6)|0)&1],0,0);g.drawImage(court.c,0,0);
 goalBack(0);goalBack(1);
 // sombras
 S.P.forEach(q=>{const ly=/slide|down|dive/.test(q.anim);ell(sxW(q.x),syW(q.y),ly?13:8,ly?4:3,'rgba(30,20,70,.34)')});
 const bx=sxW(b.x),by=syW(b.y);const hid=S.ghost&&((gT*12|0)&1);
 if(!rep){const c=M.P[M.ctrl];if(M.human>=0&&c.t==M.human&&M.state!='goal'){ring(sxW(c.x),syW(c.y),11,5,'#ffffff');ring(sxW(c.x),syW(c.y),10,4,'#ff6b5e',1)}
  if(M.passTo&&M.human>=0&&M.passTo.t==M.human)ring(sxW(M.passTo.x),syW(M.passTo.y),9,4,'#ffe066',1)}
 S.P.forEach(q=>{if(q.pw){const c=POW[TEAMS[M.t[q.p.t]].star.pw].c;ring(sxW(q.x),syW(q.y),9+(gT*20%6),4+(gT*10%3),c,2);if(rnd()<.6)parts.push({x:sxW(q.x)+rnd(-6,6),y:syW(q.y,rnd(0,1.6)),vx:0,vy:-18,t:.35,c})}});
 M.fx.forEach(f=>{if(f.k=='ring'){const r=f.t/.6*9;ring(sxW(f.x),syW(f.y),r*PX,r*PX*YS,'#ffe9c0',3);ring(sxW(f.x),syW(f.y),r*PX*.85,r*PX*YS*.85,'#f0a860',3)}});
 const ds=S.P.map(q=>({y:q.y,f(){const s=sprite(q.p,q.anim,q.f,q.dir,PX,YS,.9),x=sxW(q.x),y=syW(q.y);if(q.pw&&q.anim=='sprint'){g.globalAlpha=.3;spr(s,x-Math.cos(q.dir)*14,y-Math.sin(q.dir)*8);g.globalAlpha=1}spr(s,x,y);if(M.frozen[q.p.t]&&!rep&&!q.p.gk){g.fillStyle='rgba(184,240,255,.6)';g.fillRect(x-9|0,y-38|0,18,40);g.fillStyle='#fff';g.fillRect(x-7|0,y-36|0,2,12);g.fillRect(x-3|0,y-36|0,1,6)}}}));
 ds.push({y:b.y+.02,f(){const x=bx,y=syW(b.y,b.z);ell(bx,by,Math.max(1,3-b.z*.3),1,'rgba(30,20,70,.45)');
  if(S.trail){const c=POW[S.trail].c;for(let i=0;i<3;i++)parts.push({x:x+rnd(-2,2),y:y-3+rnd(-2,2),vx:rnd(-12,12),vy:rnd(-24,4),t:.4,c:i?c:'#fff6d0'})}
  else if(hyp(M.ball.vx,M.ball.vy)>16&&!rep)parts.push({x,y:y-3,vx:0,vy:0,t:.16,c:'#ffffff'});
  const bs=ballSpr(3,b.rot);if(S.ghost)for(const s of[-1,1]){g.globalAlpha=.75;g.drawImage(bs,Math.round(x-4),Math.round(y-7+s*(1.6-S.ghost)*34))}g.globalAlpha=1;if(!hid)g.drawImage(bs,Math.round(x-4),Math.round(y-7))}});
 ds.push({y:CY+GW/2,f(){goalFront(0);goalFront(1)}});ds.sort((a,c)=>a.y-c.y).forEach(d=>d.f());
 for(let i=parts.length;i--;){const p=parts[i];p.t-=dt;if(p.t<=0){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;g.fillStyle=p.c;const z=p.t>.2?3:p.t>.1?2:1;g.fillRect(p.x|0,p.y|0,z,z)}
 M.fx.forEach(f=>{const x=sxW(f.x),y=syW(f.y,f.z||0),r=f.t*30;if(f.k=='puff'){g.fillStyle='#fffaf0';for(let i=0;i<6;i++){const a=i/6*TAU;g.fillRect(x+Math.cos(a)*r|0,y+Math.sin(a)*r*.5-2|0,f.t<.2?3:2,f.t<.2?3:2)}}if(f.k=='star'){g.fillStyle='#ffe066';for(let i=0;i<8;i++){const a=i/8*TAU;g.fillRect(x+Math.cos(a)*r|0,y+Math.sin(a)*r|0,3,3)}}});
 // vidrio de adelante
 {const y=syW(W);g.fillStyle='rgba(190,230,255,.10)';g.fillRect(sxW(RC),y-18,(L-2*RC)*PX,18);for(let x=sxW(RC);x<sxW(L-RC);x+=76){g.fillStyle='rgba(200,194,238,.5)';g.fillRect(x,y-18,1,18)}perim((x,yy)=>{const X=Math.round(sxW(x)),Y=Math.round(syW(W-yy));g.fillStyle='#2b2350';g.fillRect(X,Y-1,1,7);g.fillStyle=COURTS[court.i].w2;g.fillRect(X,Y,1,3);g.fillStyle=COURTS[court.i].w1;g.fillRect(X,Y+3,1,2)})}
 // indicadores
 if(!rep){S.P.forEach(q=>{const p=q.p,x=Math.round(sxW(q.x)),y=Math.round(syW(q.y))-46;if(p.star&&!p.gk){const up=M.sup[p.t]>=1;const R=(X,Y,w,h)=>g.fillRect(x+X,y+Y,w,h);g.fillStyle='#2b2350';R(-5,-2,11,4);R(-2,-5,5,4);R(-4,1,9,5);g.fillStyle=up&&(gT*8|0)&1?'#fff':p.t==(M.human<0?0:M.human)?'#ffe066':'#ff9a8a';R(-4,-1,9,2);R(0,-4,1,3);R(-1,-2,3,4);R(-2,1,5,2);R(-3,3,2,2);R(2,3,2,2)}
   if(p==M.P[M.ctrl]&&p.t==M.human&&M.state!='goal'){const yy=y-7+(gT*4|0)%2;g.fillStyle='#2b2350';g.fillRect(x-5,yy-4,11,3);g.fillRect(x-4,yy-1,9,2);g.fillRect(x-2,yy+1,5,2);g.fillStyle='#ff6b5e';g.fillRect(x-4,yy-3,9,2);g.fillRect(x-2,yy-1,5,2);g.fillRect(x,yy+1,1,1);
    g.fillStyle='#2b2350';g.fillRect(x-12,y+50,25,5);g.fillStyle=p.tired?'#ff6b5e':'#7fe8c0';g.fillRect(x-11,y+51,Math.round(23*p.sta),3);
    if(M.chg>=0){g.fillStyle='#2b2350';g.fillRect(x-17,y-19,35,8);g.fillStyle=M.chg>.93?'#ff4a3a':M.chg>.6?'#ffb04a':'#ffe066';g.fillRect(x-16,y-18,Math.round(33*M.chg),6)}}});
  if(b.z>2.6){}}
 g.restore();
 // pelota fuera de cuadro / cine
 if(M.cine&&!rep){const c=M.cine,t=1.05-c.t,q=POW[c.k];g.fillStyle='rgba(28,16,64,.62)';g.fillRect(0,0,VW,VH);const h=74,y=VH/2-h/2+8,w=Math.min(1,t*6)*VW;g.fillStyle=q.c;g.fillRect(0,y,w,h);g.fillStyle='#2b2350';g.fillRect(0,y+4,w,h-8);g.fillStyle=q.c;for(let i=0;i<14;i++){const X=((i*83+gT*620)%(VW+80))-60;g.globalAlpha=.35;g.fillRect(VW-X,y+8+(i*23)%(h-16),46,2)}g.globalAlpha=1;
  const s=sprite({...c.p,id:c.p.id+'big'},'run',.1,.7,46,.4,.95),x=lerp(-80,VW*.2,Math.min(1,t*4));g.save();g.beginPath();g.rect(0,0,VW,y+h-4);g.clip();spr(s,x,y+h+22);g.restore();const a=ptext(starName(M.t[c.p.t]).toUpperCase(),'#ffffff',8),bb=ptext(q.n.toUpperCase(),q.c,16);if(t>.15){g.drawImage(a,VW*.34|0,y+16);g.drawImage(bb,VW*.34|0,y+34)}}}
