const SK=['#f6cfa8','#e8b48a','#c98d60','#94603e','#6b4430'];
/* poderes */
const POW={
 gambeta:{n:'Gambeta imantada',d:'La pelota queda pegada al pie y los rivales pasan de largo.',c:'#8fd6ff'},
 canon:{n:'Cañonazo',d:'Un remate tan fuerte que se lleva puesto al arquero.',c:'#ff7a52'},
 turbo:{n:'Turbo',d:'Cuatro segundos a velocidad imposible.',c:'#ffe066'},
 comba:{n:'Comba imposible',d:'La pelota dobla en el aire y baja al ángulo.',c:'#7fe8c0'},
 fantasma:{n:'Pelota fantasma',d:'Salen tres pelotas, una sola es la verdadera.',c:'#c8a6ff'},
 terremoto:{n:'Terremoto',d:'Pisa fuerte y tira a todos los rivales cercanos.',c:'#f0a860'},
 hielo:{n:'Tiempo congelado',d:'Los rivales quedan quietos dos segundos.',c:'#b8f0ff'}};
/* a,b colores; sh short; so medias; st = [velocidad, ataque, defensa] de 1 a 5 */
const TEAMS=[
['ARG','Argentina','#7cc4f0','#ffffff','str','#26243e','#ffffff',[4,5,4],'La Pulga',10,'gambeta',{skin:SK[0],hair:'short',hc:'#7a4a2c',beard:1,boot:'#ffd95e'},['h','#74b9ec','#ffffff','#74b9ec','sun']],
['BRA','Brasil','#ffe04a','#2c9a58','yoke','#2f5fc4','#ffffff',[5,5,3],'El Malandro',7,'fantasma',{skin:SK[4],hair:'mohawk',hc:'#241a20',boot:'#ff6b5e'},['bra']],
['POR','Portugal','#d8303e','#2a8a50','yoke','#2a7a48','#d8303e',[4,5,3],'El Comandante',7,'canon',{skin:SK[1],hair:'short',hc:'#2a1c18',boot:'#ffffff'},['v2','#2a8a50','#d8303e','ring']],
['FRA','Francia','#2d448e','#ffffff','','#ffffff','#d8303e',[5,5,4],'El Relámpago',10,'turbo',{skin:SK[3],hair:'bald',hc:'#1c1418',boot:'#7fe8c0'},['v','#2d448e','#ffffff','#e04048']],
['ESP','España','#d62f36','#ffd23f','yoke','#2c3a7a','#d62f36',[4,4,4],'Pibe Maravilla',19,'comba',{skin:SK[2],hair:'mohawk',hc:'#d8a648',boot:'#ffffff'},['h','#c92f36','#ffd23f','#c92f36','2']],
['ING','Inglaterra','#f6f6fa','#2c3a7a','yoke','#2c3a7a','#f6f6fa',[4,4,4],'El Huracán',9,'canon',{skin:SK[0],hair:'short',hc:'#b07c46',beard:1,boot:'#ff6b5e'},['cross','#ffffff','#d8303e']],
['ALE','Alemania','#f6f6fa','#26222e','band','#26222e','#f6f6fa',[3,4,4],'El Zauberer',10,'comba',{skin:SK[0],hair:'short',hc:'#6a4a30',boot:'#86c5ff'},['h','#26222e','#d8303e','#ffd23f']],
['ITA','Italia','#3468d0','#ffffff','','#f6f6fa','#3468d0',[3,3,5],'El Gladiador',10,'terremoto',{skin:SK[1],hair:'long',hc:'#3a261c',beard:1,boot:'#ffd95e'},['v','#2c9a58','#ffffff','#d8303e']],
['HOL','Países Bajos','#ff8a34','#26222e','','#f6f6fa','#ff8a34',[4,4,4],'El Tulipán',11,'turbo',{skin:SK[3],hair:'afro',hc:'#241a20',boot:'#f6f6fa'},['h','#c8323c','#ffffff','#2d4f9e']],
['URU','Uruguay','#74c6f2','#26222e','','#26222e','#26222e',[4,3,4],'El Charrúa',15,'terremoto',{skin:SK[0],hair:'short',hc:'#c89a5a',boot:'#ff6b5e'},['uru']],
['COL','Colombia','#ffdc3c','#2d448e','band','#2d448e','#d8303e',[4,4,3],'El Guajiro',7,'fantasma',{skin:SK[3],hair:'afro',hc:'#241a20',boot:'#7fe8c0'},['col']],
['MEX','México','#2a8a50','#ffffff','band','#f6f6fa','#d8303e',[4,3,3],'El Lobo',9,'hielo',{skin:SK[2],hair:'long',hc:'#241a20',band:'#ffffff',boot:'#ffd95e'},['v','#2a8a50','#ffffff','#d8303e','dot']],
['NOR','Noruega','#d8303e','#2c3a7a','band','#f6f6fa','#2c3a7a',[4,5,3],'El Vikingo',9,'canon',{skin:SK[0],hair:'long',hc:'#f2dc94',band:'#26222e',boot:'#86c5ff'},['nor']],
['CRO','Croacia','#ffffff','#e03a44','chk','#f6f6fa','#3468d0',[3,4,4],'El Maestro',10,'comba',{skin:SK[0],hair:'long',hc:'#c49a58',band:'#f6f6fa',boot:'#ff6b5e'},['h','#e03a44','#ffffff','#2d4f9e','chk']],
['MAR','Marruecos','#c22f3a','#2a8a50','yoke','#2a8a50','#c22f3a',[5,3,4],'León del Atlas',2,'turbo',{skin:SK[2],hair:'mohawk',hc:'#241a20',beard:1,boot:'#f6f6fa'},['mar']],
['JAP','Japón','#2f56c0','#ffffff','str','#26222e','#2f56c0',[5,3,3],'El Samurái',20,'hielo',{skin:SK[0],hair:'bun',hc:'#1c1620',boot:'#ffd95e'},['jap']]
].map(([c,n,a,b,pat,sh,so,st,sn,num,pw,look,flag])=>({c,n,a,b,pat,sh,so,st,star:{n:sn,num,pw,look},flag}));
const cdist=(x,y)=>{const a=hex(x),b=hex(y);return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])*1.2+Math.abs(a[2]-b[2])};
function kitOf(t,alt){const T=TEAMS[t];if(!alt)return{a:T.a,b:T.b,pat:T.pat,sh:T.sh,so:T.so,nc:cdist(T.a,'#ffffff')<190||T.c=='ARG'||T.c=='BRA'||T.c=='COL'||T.c=='URU'?'#26222e':'#ffffff'};
 const w=cdist(T.a,'#ffffff')<230;return{a:w?T.b=='#ffffff'?'#4a3f8c':T.b:'#f6f6fa',b:w?T.a:T.b=='#ffffff'?T.a:T.b,pat:T.pat=='str'||T.pat=='chk'?'band':T.pat||'yoke',sh:w?'#f6f6fa':T.sh=='#ffffff'||T.sh=='#f6f6fa'?T.a:T.sh,so:w?T.b:'#f6f6fa',nc:w?'#ffffff':'#26222e'}}
const clash=(x,y)=>cdist(TEAMS[x].a,TEAMS[y].a)<215||(TEAMS[x].pat=='str'&&cdist(TEAMS[y].a,'#ffffff')<150)||(TEAMS[y].pat=='str'&&cdist(TEAMS[x].a,'#ffffff')<150);
const LOOKS=[{skin:SK[0],hair:'short',hc:'#4a2e20'},{skin:SK[1],hair:'short',hc:'#241a20'},{skin:SK[2],hair:'long',hc:'#2a1c18'},{skin:SK[3],hair:'bald',hc:'#241a20'},{skin:SK[0],hair:'short',hc:'#d8a648'},{skin:SK[1],hair:'bun',hc:'#5a3822'},{skin:SK[4],hair:'afro',hc:'#1c1418'},{skin:SK[1],hair:'short',hc:'#5a3822',beard:1}];
const SKT={ARG:[0,7,1],BRA:[3,6,2],POR:[1,7,3],FRA:[6,0,3],ESP:[0,1,7],ING:[4,3,0],ALE:[4,0,6],ITA:[1,7,5],HOL:[4,6,0],URU:[1,0,7],COL:[6,3,2],MEX:[2,1,1],NOR:[4,4,0],CRO:[0,4,7],MAR:[2,1,3],JAP:[1,1,5]};
const GKS=['#b4ec5c','#ff9ad0','#ffb04a'];
function squad(t,alt,side){const T=TEAMS[t],k=kitOf(t,alt),id=T.c+(alt?'b':'a');const ls=SKT[T.c];
 return[{id:id+'G'+side,gk:1,num:1,look:LOOKS[ls[0]],kit:{a:GKS[side],b:'#26222e',pat:'yoke',sh:'#3a3360',so:GKS[side],glove:'#ffffff',num:1,nc:'#26222e'}},
 {id:id+'1',num:4,look:LOOKS[ls[1]],kit:{...k,num:4}},{id:id+'2',num:8,look:LOOKS[ls[2]],kit:{...k,num:8}},{id:id+'S',num:T.star.num,star:1,look:T.star.look,kit:{...k,num:T.star.num}}]}
const flagC={};function flag(t){if(flagC[t])return flagC[t];const c=mkc(24,16),g=c.getContext('2d'),F=TEAMS[t].flag,R=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h)},
 D=(k,x,y,r)=>{g.fillStyle=k;for(let j=0;j<16;j++)for(let i=0;i<24;i++)if((i-x+.5)**2+(j-y+.5)**2<=r*r)g.fillRect(i,j,1,1)};
 const[k,a,b,d,e]=F;
 if(k=='h'){if(e=='2'){R(a,0,0,24,16);R(b,0,4,24,8)}else{R(a,0,0,24,5);R(b,0,5,24,6);R(d,0,11,24,5)}if(e=='sun')D('#f0b53c',12,8,2.2);if(e=='chk'){for(let i=0;i<4;i++)for(let j=0;j<4;j++)R((i+j)&1?'#fff':'#e03a44',8+i*2,4+j*2,2,2)}}
 if(k=='v'){R(a,0,0,8,16);R(b,8,0,8,16);R(d,16,0,8,16);if(e)D('#9a6a3c',12,8,2)}
 if(k=='v2'){R(a,0,0,9,16);R(b,9,0,15,16);D('#ffd23f',9,8,3.2);D('#d8303e',9,8,2)}
 if(k=='cross'){R(a,0,0,24,16);R(b,10,0,4,16);R(b,0,6,24,4)}
 if(k=='bra'){R('#2c9a58',0,0,24,16);for(let j=0;j<12;j++){const w=j<6?j*3+2:(11-j)*3+2;R('#ffe04a',12-w/2,2+j,w,1)}D('#2d4f9e',12,8,3.2);R('#fff',9,8,6,1)}
 if(k=='uru'){for(let j=0;j<8;j++)R(j&1?'#74b9ec':'#fff',0,j*2,24,2);R('#fff',0,0,9,8);D('#f0b53c',4.5,4,2.6)}
 if(k=='col'){R('#ffdc3c',0,0,24,8);R('#2d448e',0,8,24,4);R('#d8303e',0,12,24,4)}
 if(k=='nor'){R('#d8303e',0,0,24,16);R('#fff',6,0,5,16);R('#fff',0,5,24,5);R('#2c3a7a',7,0,3,16);R('#2c3a7a',0,6,24,3)}
 if(k=='mar'){R('#c22f3a',0,0,24,16);D('#1f6a3c',12,8,3.6);D('#c22f3a',12,8,2.2);R('#1f6a3c',12,5,1,6);R('#1f6a3c',9,7,6,1)}
 if(k=='jap'){R('#fff',0,0,24,16);D('#d8303e',12,8,4.6)}
 return flagC[t]=c}
