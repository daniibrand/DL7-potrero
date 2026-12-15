/* ================= MÚSICA DEL MENÚ (original, 4 canales + percusión) ================= */
const BPM=132,S16=60/BPM/4,BAR=S16*16;let musOn=true;try{musOn=localStorage.getItem('sp_music')!='0'}catch(e){}
const N={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11},nt=s=>s=='-'?0:N[s.slice(0,-1)]+12*(+s.slice(-1)+1),fq=m=>440*2**((m-69)/12);
/* nota:duración en semicorcheas; cada renglón es un compás */
const LEAD=`E5:2 A5:2 A5:1 B5:1 C6:2 B5:2 A5:2 E5:4
F5:2 A5:2 A5:1 G5:1 F5:2 A5:4 C6:4
C6:2 G5:2 G5:1 A5:1 G5:2 E5:4 G5:4
D5:2 G5:2 B5:2 D6:2 B5:4 -:4
E5:2 A5:2 A5:1 B5:1 C6:2 B5:2 A5:2 E5:4
F5:2 A5:2 C6:2 F6:2 E6:4 C6:4
D6:3 B5:3 G5:2 B5:4 D6:4
E6:2 D6:2 B5:2 G#5:2 E5:4 -:4
A5:3 C6:3 F6:2 E6:2 D6:2 C6:4
B5:3 D6:3 G6:2 F6:2 E6:2 D6:4
E6:4 C6:2 G5:2 E6:4 D6:2 C6:2
A5:2 B5:2 C6:2 E6:2 A5:4 -:4
A5:3 C6:3 F6:2 E6:2 D6:2 C6:4
B5:3 D6:3 G6:2 F6:2 E6:2 D6:4
E6:2 E6:2 D6:2 B5:2 G#5:2 B5:2 E6:4
A5:2 -:2 A5:2 -:2 A5:4 -:4`.split('\n').map(l=>l.split(' ').map(x=>{const[a,b]=x.split(':');return[nt(a),+b]}));
const CH={Am:['A2','A4','C5','E5'],F:['F2','A4','C5','F5'],C:['C3','G4','C5','E5'],G:['G2','G4','B4','D5'],E:['E2','G#4','B4','E5']},
 PROG='Am F C G Am F G E F G C Am F G E Am'.split(' ').map(c=>CH[c].map(nt));
/* bajo y bombo con platillo, con aire de murga */
const BASS=[1,0,0,1,0,0,1,0,2,0,0,1,0,0,2,0],KICK='x..x..x.x..x..x.',SNR='....x.......x.x.',HAT='x.x.x.x.x.x.x.xx',PLT='x...............';
let mus=null;
function mNote(m,t,d,v,type,out){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=fq(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.linearRampToValueAtTime(v*.6,t+Math.min(.09,d*.5));g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02);return o}
function mHit(t,d,v,fr,type,out){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseB;f.type=type;f.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(out);s.start(t,Math.random());s.stop(t+d+.02)}
function mKick(t,v,out){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(out);o.start(t);o.stop(t+.22)}
/* bar < 0: tres compases de intro; después da vueltas a los 16 */
function mBar(bar,t,out){const intro=bar<0,b=intro?0:bar%16,c=PROG[intro?[0,1,7][bar+3]:b],lv=intro?bar+3:3;
 for(let i=0;i<16;i++){const T=t+i*S16;if(KICK[i]=='x')mKick(T,.42,out);if(HAT[i]=='x'&&lv>0)mHit(T,.04,.07,7500,'highpass',out);
  const roll=bar==-1&&i>=8;if(SNR[i]=='x'&&lv>0||roll)mHit(T,.11,roll?.06+i*.011:.2,1700,'bandpass',out);
  if(PLT[i]=='x'&&(b%4==0||intro))mHit(T,.5,.09,4200,'highpass',out);
  if(BASS[i])mNote(c[0]+(BASS[i]==2?12:0),T,S16*(BASS[i]==2?1.6:2.4),.3,'triangle',out);
  if(lv>0&&(i%2==0||b>7))mNote(c[1+(i%4==3?1:i%4)%3]+(b>7&&i%8>5?12:0),T,S16*.9,.032,'square',out)}
 if(bar==-1)[64,68,71,76].forEach((m,i)=>mNote(m+12,t+(8+i*2)*S16,S16*1.8,.07,'square',out));
 if(!intro){let k=0;for(const[m,d]of LEAD[b]){const T=t+k*S16;if(m){mNote(m,T,d*S16*.92,.075,'square',out);mNote(m-(b>7?12:5+(b%4==2?0:0)),T,d*S16*.9,b>7?.04:0,'sawtooth',out);if(d>=4)mNote(m,T+S16*1.5,d*S16*.6,.022,'square',out)}k+=d}}}
function musicStart(withIntro){if(!AC||mus)return;const g=AC.createGain();g.gain.value=muted||!musOn?0:.8;g.connect(AC.destination);mus={g,bar:withIntro?-3:0,t:AC.currentTime+.06}}
function musicStop(f=.5){if(!mus)return;const m=mus;mus=null;m.g.gain.cancelScheduledValues(0);m.g.gain.setTargetAtTime(0,AC.currentTime,f/4);setTimeout(()=>m.g.disconnect(),f*1500+200)}
function musicVol(){if(mus)mus.g.gain.value=muted||!musOn?0:.8}
function musicTick(){if(!mus||AC.state!='running')return;if(mus.t<AC.currentTime-.2)mus.t=AC.currentTime+.05;while(mus.t<AC.currentTime+.35){mBar(mus.bar++,mus.t,mus.g);mus.t+=BAR}}
if(typeof setInterval!='undefined')setInterval(musicTick,80);
