const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,
rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],
angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d},hyp=Math.hypot;
/* ---------- paleta de 9 bits, como la Mega Drive ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),
q9=c=>c.map(v=>Math.round(clamp(v,0,255)/255*7)/7*255|0),css=c=>`rgb(${c.join()})`;
const rampC={},ramp=h=>rampC[h]||(rampC[h]=[q9(mix(hex(h),[255,250,225],.42)),q9(hex(h)),q9(mix(hex(h),[30,16,76],.42))]);
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* ---------- poses: ángulos del esqueleto ---------- */
function runPose(f,k){const A=lerp(.42,.95,k),B=lerp(.7,1.75,k),L=i=>f*TAU+i*Math.PI,
 th=[0,1].map(i=>A*Math.sin(L(i))+.1+k*.12),kn=[0,1].map(i=>.22+B*Math.max(0,Math.cos(L(i)-.25))),
 ar=[0,1].map(i=>[-A*.95*Math.sin(L(i)),.22,lerp(.5,1.5,k)]);
 return{lean:lerp(.08,.34,k),th,kn,ar,hz:.07*k*Math.abs(Math.sin(f*TAU)),ab:[.02,.02]}}
const seq=(f,ks)=>{const n=ks.length-1,x=clamp(f,0,.999)*n,i=x|0,t=x-i,a=ks[i],b=ks[i+1]||a;return a.map((v,j)=>lerp(v,b[j],t))};
const ANIM={
 idle:[4,f=>{const s=Math.sin(f*TAU);return{lean:.12+s*.03,th:[.2,-.02],kn:[.28,.2],ab:[.14,.14],ar:[[.05,.3+s*.03,.6],[.05,.3+s*.03,.6]]}}],
 walk:[8,f=>runPose(f,0)],run:[10,f=>runPose(f,.55)],sprint:[10,f=>runPose(f,1)],
 kick:[7,f=>{const[a,b,l]=seq(f,[[-.5,.9,.1],[-1.05,1.7,.2],[.35,.5,-.02],[1.25,.1,-.22],[.9,.3,-.1],[.3,.3,.08]]);return{lean:l,th:[a,-.1],kn:[b,.3],ar:[[-a*.8,.5,.4],[a*.9,.9,.3]]}}],
 pass:[5,f=>{const[a,b]=seq(f,[[-.4,.7],[.1,.35],[.7,.1],[.2,.3]]);return{lean:.14,th:[a,0],kn:[b,.25],ab:[.2,.05],ar:[[-a*.6,.35,.5],[a*.6,.5,.5]]}}],
 slide:[2,f=>({pitch:-1.12,lean:.35,th:[.12,1.0],kn:[.05,1.7],ar:[[-.5,1.1,.2],[-.7,.8,.4]]})],
 down:[3,f=>f<.34?{pitch:.8,lean:.3,th:[-.5,.3],kn:[1,.7],ar:[[1.8,.4,.2],[1.6,.5,.2]]}:{pitch:1.45,lean:.05,th:[.1,-.12],kn:[f<.67?.9:.15,.3],ar:[[2.2,.5,.6],[1.5,.7,.9]]}],
 getup:[2,f=>({lean:.7-.3*f,th:[1.3-f,-.2],kn:[1.7-f,1.1-f*.6],ar:[[.6,.2,.4],[.2,.3,.5]]})],
 header:[4,f=>{const[p,h]=seq(f,[[-.25,.25],[-.3,.55],[.4,.55],[.2,.15]]);return{lean:p,th:[-.4,.2],kn:[1,.6],hz:h,ar:[[-.4,.9,.8],[.4,.9,.8]]}}],
 volley:[5,f=>{const[a,r,h]=seq(f,[[-.6,.1,0],[.2,.5,.2],[1.5,.75,.35],[.8,.4,.1]]);return{lean:-.2,roll:-r,th:[a,-.1],kn:[.3,.5],hz:h,ar:[[-.5,1.2,.2],[.3,1.4,.2]]}}],
 ready:[4,f=>{const s=Math.sin(f*TAU);return{lean:.36,th:[.55,.5],kn:[.95+s*.1,.9+s*.1],ab:[.32,.32],ar:[[.5,.75,.7],[.5,.75,.7]]}}],
 shuffle:[6,f=>{const s=Math.sin(f*TAU);return{lean:.34,th:[.5,.45],kn:[.9,.85],ab:[.3+s*.28,.3-s*.28],ar:[[.5,.8,.7],[.5,.8,.7]]}}],
 diveR:[5,f=>dive(f,1)],diveL:[5,f=>dive(f,-1)],
 hold:[2,f=>({lean:.12,th:[.1,-.05],kn:[.2,.2],ar:[[.75,-.25,1.3],[.75,-.25,1.3]]})],
 cele:[8,f=>{const s=Math.sin(f*TAU);return{lean:-.08,th:[.2+s*.5,.2-s*.5],kn:[.4+Math.max(0,s)*1.1,.4+Math.max(0,-s)*1.1],hz:.28*Math.abs(s),ar:[[.1,2.6+s*.2,.1],[.1,2.6-s*.2,.1]]}}],
 sad:[2,f=>({lean:.45,th:[.15,0],kn:[.25,.15],ar:[[.4,-.05,.1],[.4,-.05,.1]]})],
 wall:[2,f=>({lean:.06,th:[.06,-.02],kn:[.1,.1],ab:[.05,.05],ar:[[.42,-.22,.35],[.42,-.22,.35]]})],
 jump:[2,f=>({lean:.02,th:[-.1,.05],kn:[.5,.65],hz:0,ar:[[.42,-.22,.35],[.42,-.22,.35]]})]};
function dive(f,s){const[r,h,b]=seq(f,[[.35,.02,1.6],[.9,.35,2.5],[1.3,.5,2.9],[1.42,.25,2.9],[1.5,0,2.8]]);
 return{lean:.05,roll:r*s,th:[.1,.35],kn:[.25,.7],hz:h,ar:[[.15,b,.1],[.15,b,.1]]}}
/* ---------- rasterizador: cápsulas 3D -> sprite de pixeles ---------- */
const DIG=['757','262','717','717','551','747','747','711','757','757'];
const DIGITS=[[7,5,5,5,7],[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],[7,4,7,1,7],[7,4,7,5,7],[7,1,2,2,2],[7,5,7,5,7],[7,5,7,1,7]];
function fig(look,kit,P,dir,ppm,YS=.5,UZ=.92){
 const S=Math.ceil(ppm*3),ox=S/2,oy=S*.68,N=S*S,dep=new Float32Array(N).fill(-99),px=new Uint8ClampedArray(N*4),own=new Uint8Array(N);
 const cr=Math.cos(P.pitch||0),sr=Math.sin(P.pitch||0),co=Math.cos(P.roll||0),so=Math.sin(P.roll||0),ca=Math.cos(dir),sa=Math.sin(dir);
 const rot=([f,s,u])=>{const f1=f*cr+u*sr,u1=u*cr-f*sr;return[f1,s*co+u1*so,u1*co-s*so]};
 const ln=P.lean||0,ab=P.ab||[.05,.05],J={};
 const pelv=[0,0,0],chest=[Math.sin(ln)*.4,0,Math.cos(ln)*.4],head=[Math.sin(ln)*.7+.02,0,Math.cos(ln)*.7+.02];
 const legs=[0,1].map(i=>{const g=i?-1:1,t=P.th[i],k=P.kn[i],h=[0,g*.095,-.02],c=Math.cos(ab[i]),kn=[h[0]+Math.sin(t)*.4*c,h[1]+g*Math.sin(ab[i])*.4,h[2]-Math.cos(t)*.4*c],
  a=t-k,an=[kn[0]+Math.sin(a)*.41,kn[1]+g*Math.sin(ab[i])*.25,kn[2]-Math.cos(a)*.41],to=[an[0]+Math.cos(a)*.17,an[1],an[2]+Math.sin(a)*.17];return[h,kn,an,to]});
 const arms=[0,1].map(i=>{const g=i?-1:1,[a,b,e]=P.ar[i],sh=[chest[0],g*.21,chest[2]+.04],cb=Math.cos(b),sb=Math.sin(b),
  el=[sh[0]+Math.sin(a)*cb*.26,sh[1]+g*sb*.26,sh[2]-Math.cos(a)*cb*.26],ha=[el[0]+Math.sin(a+e)*cb*.25,el[1]+g*sb*.2,el[2]-Math.cos(a+e)*cb*.25];return[sh,el,ha]});
 let lo=9;[...legs.flat(),head,chest,...arms.map(a=>a[2])].forEach(p=>{const r=rot(p);if(r[2]<lo)lo=r[2]});const up=-lo+.07+(P.hz||0);
 const pr=p=>{const[f,s,u0]=rot(p),u=u0+up,x=f*ca-s*sa,y=f*sa+s*ca;return[ox+x*ppm,oy+y*YS*ppm-u*ppm*UZ,y+u*.25]};
 let id=0;
 const put=(i,c)=>{px[i*4]=c[0];px[i*4+1]=c[1];px[i*4+2]=c[2];px[i*4+3]=255};
 function cap(A,B,r0,r1,col,fn,sh=-.12){id++;const a=pr(A),b=pr(B),R0=Math.max(r0*ppm,.85),R1=Math.max(r1*ppm,.85),R=Math.max(R0,R1),dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1e-6;
  for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1])-R));y<=Math.min(S-1,Math.ceil(Math.max(a[1],b[1])+R));y++)
  for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0])-R));x<=Math.min(S-1,Math.ceil(Math.max(a[0],b[0])+R));x++){
   const t=clamp(((x+.5-a[0])*dx+(y+.5-a[1])*dy)/L,0,1),r=lerp(R0,R1,t),ex=x+.5-a[0]-dx*t,ey=y+.5-a[1]-dy*t,d=ex*ex+ey*ey;if(d>r*r)continue;
   const nz=Math.sqrt(r*r-d)/r,z=lerp(a[2],b[2],t)+nz*r/ppm,i=y*S+x;if(z<dep[i])continue;
   const nx=ex/r,ny=ey/r,l=-nx*.45-ny*.65+nz*.35;let c=col;if(fn)c=fn(nx,ny,nz,t,x,y)||col;
   dep[i]=z;own[i]=id;put(i,ramp(c)[l>.62?0:l>sh?1:2])}}
 const m3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),skin=look.skin;
 legs.forEach(([h,k,a,t])=>{cap(k,a,.07,.058,skin);cap(h,k,.095,.07,skin);cap(h,m3(h,k,.62),.125,.12,kit.sh);cap(m3(k,a,.22),a,.074,.064,kit.so);cap(a,t,.062,.055,look.boot||'#2a2440')});
 const pat=g=>(nx,ny,nz,t)=>{const s=g*.085+(-nx*sa+nz*ca)*.14;
  if(kit.pat=='str')return (Math.floor((s+.045)/.09)&1)?kit.b:kit.a;
  if(kit.pat=='chk')return ((Math.floor((s+.05)/.1)+Math.floor(t*4.2))&1)?kit.b:kit.a;
  if(kit.pat=='band')return t>.5&&t<.72?kit.b:kit.a;
  if(kit.pat=='yoke')return t>.8?kit.b:kit.a;
  if(kit.pat=='half')return s>0?kit.b:kit.a;return kit.a};
 [1,-1].forEach(g=>cap([0,g*.075,.02],[chest[0],g*.095,chest[2]+.01],.125,.135,kit.a,pat(g)));
 arms.forEach(([s,e,h])=>{cap(s,e,.058,.052,skin);cap(e,h,.052,.045,skin);cap(s,m3(s,e,.62),.085,.08,kit.slv||kit.a);cap(h,h,.06,.06,kit.glove||skin)});
 cap([chest[0],0,chest[2]],head,.06,.06,skin);
 const hr=look.hair,hc=look.hc,H=(hr=='afro'?.2:.168);
 const hf=(nx,ny,nz)=>{const u=-ny*.95+nz*.2,f=nx*ca+nz*sa;
  if(look.beard&&f>.1&&u<-.28)return hc;
  if(look.band&&u>.3&&u<.55)return look.band;
  if(hr=='bald')return skin;if(hr=='mohawk')return u>.45&&Math.abs(-nx*sa+nz*ca)<.4?hc:u>.5&&f<.3?null||skin:skin;
  if(hr=='long')return u>.36||f<.12?hc:skin;if(hr=='afro')return u>.2||f<.25?hc:skin;
  return u>.42||(f<-.05&&u>-.45)?hc:skin};
 cap(head,head,H,H,skin,hf,ppm>30?-.5:-.12);
 if(hr=='bun'){cap([head[0]-.15,0,head[2]+.13],[head[0]-.15,0,head[2]+.13],.07,.07,hc)}
 if(hr=='long')cap([head[0]-.1,0,head[2]-.02],[head[0]-.13,0,head[2]-.2],.12,.08,hc);
 // ojos
 const es=Math.max(1,Math.round(ppm*.035));[1,-1].forEach(g=>{const p=pr([head[0]+.16,g*.07,head[2]+.005]),c=pr(head);if(sa*.9+ca*0>-.15&&p[2]>c[2]+.02||Math.abs(ca)>.9&&g*ca>0){const x=p[0]|0,y=p[1]|0;if(ppm>30){const w=es+Math.max(1,es*.5|0),h=es+Math.max(1,es*.5|0),y0=y-(ppm*.03|0),R=(X,Y,W,H,c)=>{for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(Y+j)*S+X+i;if(px[k*4+3]&&hyp(X+i-c0[0],Y+j-c0[1])<H0)put(k,c)}},c0=c,H0=.16*ppm,x0=Math.round(p[0]-w/2);R(x0,y0,w,h,[255,255,255]);R(x0+(ca>.25?w-es:ca<-.25?0:(w-es)>>1),y0+h-es,es,es,[36,24,56]);R(x0,y0-Math.max(2,es*.7|0)-1,w,Math.max(1,es*.4|0),ramp(hr=='bald'?'#3a2430':hc)[2]);return}for(let j=0;j<es+(ppm>30?1:0);j++)for(let i=0;i<es;i++){const k=(y+j)*S+x+i;if(px[k*4+3])put(k,[36,24,56])}}});
 // número en la espalda (solo en grande)
 if(kit.num!=null&&ppm>34&&sa<-.5){const c=pr([chest[0]-.1,0,chest[2]-.06]),k=Math.max(1,Math.round(ppm/26)),s=String(kit.num),w=s.length*4*k-k;[...s].forEach((d,n)=>DIGITS[d].forEach((row,r)=>{for(let b=0;b<3;b++)if(row>>(2-b)&1)for(let j=0;j<k;j++)for(let i=0;i<k;i++)put(Math.round(c[1]-k*2+r*k+j)*S+Math.round(c[0]-w/2+n*4*k+b*k+i),q9(hex(kit.nc||'#ffffff')))}))}
 // contorno y pliegues
 const out=[],O=[32,20,52];for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const i=y*S+x;if(!px[i*4+3]){if(px[i*4-1]||px[i*4+7]||px[(i-S)*4+3]||px[(i+S)*4+3])out.push(i)}
  else for(const j of[i-1,i+1,i-S,i+S])if(px[j*4+3]&&own[j]!=own[i]&&dep[j]-dep[i]>.13){out.push(-i);break}}
 out.forEach(i=>{if(i>=0)put(i,O);else{i=-i;put(i,[px[i*4]*.5,px[i*4+1]*.45,px[i*4+2]*.62])}});
 const c=mkc(S,S);c.getContext('2d').putImageData(new ImageData(px,S,S),0,0);return{c,ox,oy}}
const sprC=new Map();
function sprite(p,anim,f,dir,ppm,ys,uz){const A=ANIM[anim]||ANIM.idle,n=A[0],fr=((Math.floor(f*n)%n)+n)%n,d=((Math.round(dir/TAU*16)%16)+16)%16,k=p.id+anim+fr+'_'+d+'_'+ppm;
 let s=sprC.get(k);if(!s){if(sprC.size>5000)sprC.clear();sprC.set(k,s=fig(p.look,p.kit,A[1](n>1?(anim=='run'||anim=='walk'||anim=='sprint'||anim=='cele'||anim=='idle'||anim=='ready'||anim=='shuffle'?fr/n:fr/(n-1)):0),d/16*TAU,ppm,ys,uz))}return s}
/* ---------- pelota ---------- */
const ballC={};function ballSpr(r,f){const k=r+'_'+(f&7);if(ballC[k])return ballC[k];const S=r*2+3,c=mkc(S,S),g=c.getContext('2d'),a=(f&7)/8*Math.PI;
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=(x-S/2+.5)/r,dy=(y-S/2+.5)/r,d=dx*dx+dy*dy;if(d>1.0){if(d<(1+1.15/r)**2){g.fillStyle='#201434';g.fillRect(x,y,1,1)}continue}
  const z=Math.sqrt(1-d),Y=dy*Math.cos(a)-z*Math.sin(a),Z=dy*Math.sin(a)+z*Math.cos(a);let m=0;
  for(const[vx,vy,vz]of[[0,0,1],[.89,0,.45],[.28,.85,.45],[-.72,.53,.45],[-.72,-.53,.45],[.28,-.85,.45]]){if(Math.abs(dx*vx+Y*vy+Z*vz)>.93)m=1}
  const l=-dx*.5-dy*.6+z*.4;g.fillStyle=m?'#33265a':l>.5?'#ffffff':l>-.15?'#ece6f4':'#a99fc8';g.fillRect(x,y,1,1)}return ballC[k]=c}
/* ---------- texto de pixeles ---------- */
const txtC={};function ptext(s,col,size=8){const k=s+col+size;if(txtC[k])return txtC[k];const f=`${size}px "Press Start 2P",monospace`,t=mkc(1,1).getContext('2d');t.font=f;const w=Math.ceil(t.measureText(s).width)+2,c=mkc(w,size+4),g=c.getContext('2d',{willReadFrequently:true});g.font=f;g.textBaseline='top';g.fillStyle=col;g.fillText(s,1,2);const d=g.getImageData(0,0,w,size+4);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>110?255:0;g.putImageData(d,0,0);return txtC[k]=c}
