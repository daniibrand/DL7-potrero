/* ================= INTRO: dura tres compases, sincronizada con la música ================= */
const ILEN=BAR*3,IST=[0,2,1,12];let intro=null;
const iOut=x=>1-(1-x)**3;
function iFig(t,an,f,dir,ppm,x,y){const p=squad(t,false,0)[3];spr(sprite({...p,id:p.id+'in'},an,f,dir,ppm,.35,.97),x,y)}
function introBack(lit,dim){const g=ctx,fy=VH*.62|0;g.fillStyle='#1d1738';g.fillRect(0,0,VW,VH);if(!crowdC||introBack.k!=1){mkCrowd(['#7cc4f0','#ffffff'],['#ffe04a','#ff7a68']);introBack.k=1}
 const cr=crowdC[(gT*4|0)&1],ox=-((cr.width-VW)/2|0);g.drawImage(cr,ox,fy-TOPY-18);g.fillStyle=`rgba(29,23,56,${dim})`;g.fillRect(0,0,VW,fy-18);
 g.fillStyle='#f2f0ff';g.fillRect(0,fy-20,VW,20);g.fillStyle='#ff8a72';g.fillRect(0,fy-20,VW,3);const ad=i=>{const k=(i%6+6)%6;return ptext(k==1?'GOLAZO MORATT':ADS[k],['#d8303e','#2d448e','#2a7a48','#5b4aa8'][k%4],8)};let n=1,x=(VW/2|0)-82-ad(1).width;while(x>0)x-=ad(--n).width+18;for(;x<VW;n++){const t=ad(n);g.drawImage(t,x,fy-13);x+=t.width+18}
 for(let i=0;i<16;i++){g.fillStyle=i&1?'#4ca674':'#58b880';const h=VH-fy;g.beginPath();const a=VW/2+(i-8)*VW/9,b=VW/2+(i-8)*VW/4;g.moveTo(a,fy);g.lineTo(a+VW/9+1,fy);g.lineTo(b+VW/4+1,fy+h);g.lineTo(b,fy+h);g.fill()}
 g.fillStyle=`rgba(29,23,56,${dim*.85})`;g.fillRect(0,fy-20,VW,VH-fy+20);
 for(let i=0;i<4;i++){const X=VW*(.14+i*.24)|0,on=lit>i;g.fillStyle='#4a3f8c';g.fillRect(X-1,14,3,fy-TOPY-18>14?fy-TOPY-30:10);for(let r=0;r<2;r++)for(let c=0;c<5;c++){g.fillStyle='#2b2350';g.fillRect(X-17+c*7,4+r*7,6,6);g.fillStyle=on?'#fffbe0':'#5a4f9c';g.fillRect(X-16+c*7,5+r*7,4,4)}
  if(on){g.fillStyle='rgba(255,248,200,.09)';for(const k of[1,.6]){g.beginPath();g.moveTo(X-14,14);g.lineTo(X+14,14);g.lineTo(X+(VW/2-X)*.5+95*k,VH);g.lineTo(X+(VW/2-X)*.5-95*k,VH);g.fill()}}}}
function drawIntro(t){const g=ctx,B4=BAR/4,fy=VH*.86;
 if(t<0){introBack(0,.55);ell(VW/2,fy,15,3,'rgba(20,12,50,.5)');g.drawImage(ballSpr(13,1),VW/2-14|0,fy-27|0);return}
 if(t<BAR){const n=Math.floor(t/B4)+1;introBack(n,.5-n*.12);const k=iOut(clamp(t/(BAR*.8),0,1));iFig(0,k<.97?'run':'idle',k<.97?(t*1.9)%1:(t*.8)%1,k<.97?.35:1.2,VH*.3|0,lerp(-70,VW/2-30,k),fy+6);const bx=lerp(-20,VW/2+14,k),s=Math.abs(Math.sin(t/B4*Math.PI))*(1-k)*40;ell(bx,fy+10,11,2,'rgba(20,12,50,.45)');g.drawImage(ballSpr(12,t*14),bx-13|0,fy-16-s|0);return}
 if(t<BAR*2){const q=(t-BAR)/B4,i=Math.min(3,q|0),f=q-i,T=IST[i],C=TEAMS[T],P=POW[C.star.pw],d=i&1?-1:1;g.fillStyle=C.sh=='#ffffff'||C.sh=='#f6f6fa'?C.b:C.sh;g.fillRect(0,0,VW,VH);g.fillStyle='rgba(29,23,56,.55)';g.fillRect(0,0,VW,VH);
  const w=VW*.62,e=iOut(Math.min(1,f*3.2)),x0=d>0?lerp(-w,VW*.02,e):lerp(VW,VW*.36,e);g.fillStyle=C.a;g.beginPath();g.moveTo(x0+40,0);g.lineTo(x0+w,0);g.lineTo(x0+w-40,VH);g.lineTo(x0,VH);g.fill();
  g.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<16;k++){const X=((k*97+t*900)%(VW+120))-60;g.fillRect(d>0?VW-X:X,(k*53)%VH,56,2)}
  iFig(T,'sprint',(t*2.3)%1,d>0?.45:Math.PI-.45,VH*.5|0,x0+w*.5+f*18*d,VH*.97);
  const nm=ptext(starName(T).toUpperCase(),'#ffffff',16),pw=ptext(P.n.toUpperCase(),P.c,8),fx=d>0?VW-Math.max(nm.width,pw.width)-16-f*6:16+f*6;g.fillStyle='#1d1738';g.fillRect(d>0?fx-10:0,VH*.36|0,d>0?VW:Math.max(nm.width,pw.width)+fx+10,46);g.drawImage(flag(T),fx|0,(VH*.36|0)-22,30,20);g.drawImage(nm,fx|0,(VH*.36|0)+7);g.drawImage(pw,fx|0,(VH*.36|0)+29);return}
 const u=t-BAR*2,hit=BAR*.5;introBack(4,.08);const px=VW*.36,k=clamp(u/hit,0,1);
 iFig(0,u<hit*.7?'run':'kick',u<hit*.7?(u*2.2)%1:clamp((u-hit*.7)/(hit*.75),0,.99),.5,VH*.5|0,lerp(px-130,px,iOut(k)),fy+14);
 if(u<hit)g.drawImage(ballSpr(17,1),px+44|0,fy-16|0);else{const z=clamp((u-hit)/(BAR*.5),0,1),R=17+z*z*z*VW*.75,bx=lerp(px+61,VW/2,z),by=lerp(fy+1,VH/2,z);for(let i=0;i<18;i++){const a=i/18*TAU+.2,r=R+14+z*60;g.fillStyle=i&1?'#ffe066':'#ff7a68';g.fillRect(bx+Math.cos(a)*r-2|0,by+Math.sin(a)*r-2|0,5,5)}const b=ballSpr(24,u*12);g.drawImage(b,bx-R,by-R,R*2,R*2);if(z>.86){g.fillStyle=`rgba(255,244,220,${(z-.86)/.14})`;g.fillRect(0,0,VW,VH)}}}
