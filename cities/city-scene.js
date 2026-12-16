// Original city illustrations. Mount in an existing solar-lit sky.
function cityScene(scene,id){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';scene.append(canvas);
 let m=null,t=0,frame,prev=0;
 const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},O=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()},L=(d,f,w=2)=>{c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))},P=(d,f)=>{c.fillStyle=f;c.fill(new Path2D(d))};
// Layered city plates, original geometry. A single cached raster per location.
 let memo,plate;
 function vista(t,night,ink,mid,far,water,snow,wind,storm,boat,birds){
 const sin=Math.sin,alt=+scene.dataset.alt||0,phase=Math.round(Math.min(1,Math.max(0,(alt+7)/18))*28),key=phase+'-'+night;
 if(memo!==key){
 plate=document.createElement('canvas');plate.width=2100;plate.height=780;
 const g=plate.getContext('2d');g.scale(1.5,1.5);
 let seed=497;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mix=(a,b)=>'#'+a.match(/../g).map((v,i)=>Math.round(parseInt(v,16)+(parseInt(b.slice(i*2,i*2+2),16)-parseInt(v,16))*phase/28).toString(16).padStart(2,'0')).join('');
 const R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)},P=(d,f)=>{g.fillStyle=f;g.fill(new Path2D(d))},L=(d,f,w=2)=>{g.strokeStyle=f;g.lineWidth=w;g.stroke(new Path2D(d))},O=(x,y,r,f)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill()};
 const deep=mix('07182d','183849'),pine=mix('10283a','376459'),tile=mix('412c43','c65738'),copper=mix('223449','418b8f'),stone=mix('243048','ba8660'),sun=mix('46506a','ffe3ad'),cream=mix('6e7896','fff4dc'),dusk=mix('192947','577491'),haze=mix('384565','a2bbcc'),windowLight=()=>night&&rnd()<.35?rnd()<.3?'#ffb052':'#ffe5a6':rnd()<.25?haze:deep;
 const glass=[dusk,copper,stone,mix('253453','789bb1'),mix('1a2335','535775')];
 function block(x,y,w,h,f,unit=8){
  let top=y-h;R(x,top,w,h,f);R(x,top,w*.26,h,'#0816314d');R(x,top,w,1.8,sun);R(x+w*.28,top-4,w*.43,4,f);
  for(let j=top+5;j<y-4;j+=unit)for(let i=x+3;i<x+w-3;i+=unit*.78)R(i,j,unit*.4,unit*.53,windowLight());
 }
 function district(y,scale,x0=0,end=1400,base=0){
  for(let x=x0;x<end;){let w=scale*(13+rnd()*35);block(x,y,w,base+scale*(16+rnd()*72),glass[Math.floor(rnd()*5)],Math.max(4,scale*8));x+=w-1}
 }
 function trees(x,y,s){
  R(x-2*s,y-43*s,4*s,43*s,deep);
  for(let i=0;i<38;i++){let a=i*2.4,r=Math.sqrt(rnd())*21*s;O(x+r*Math.cos(a),y-39*s+r*Math.sin(a),s*(3+rnd()*9),i<24?pine:i%5?deep:copper)}
 }
 function river(y){
  let grad=g.createLinearGradient(0,y,0,520);grad.addColorStop(0,mix('263f62','8bc8d2'));grad.addColorStop(1,mix('0a1934','245977'));R(0,y,1400,520-y,grad);
  for(let i=0;i<2200;i++){let x=rnd()*1400,z=rnd();R(x,y+(520-y)*z,2+rnd()*32,.6+z*1.6,i%3?'#ffffff2b':'#08152b2b')}
  for(let i=0;i<60;i++){let x=rnd()*1400;g.globalAlpha=.35;for(let j=0;j<22;j++)R(x+rnd()*10,y+j*3,1+rnd()*12,1.6,night?'#ffbe6b':sun);g.globalAlpha=1}
 }
 function arch(x,y,w,n){
 const a=w/n;
 for(let j=0;j<n;j++){g.save();g.translate(x+j*a,y);P('M0 35V0H'+a+'V35H'+(a-6)+'Q'+a/2+' -15 6 35Z',pine);R(-5,26,11,14,deep);R(-3,-16,3,18,deep);O(-2,-17,3,night?'#ffeeaa':sun);g.restore()}
 R(x,y-6,w,7,deep);R(x,y-8,w,2,cream)
 }
 if(id==='bay'){
 P('M0 248L266 173 421 219 605 139 686 158 765 139 888 189 963 178 1028 201 1152 150 1207 168 1265 121 1400 154V274H0Z',haze);
 P('M0 257L386 209 489 214 686 185 870 216 987 241 1143 211 1265 189 1400 216V255H0Z',dusk);
 river(248);const verm=mix('8c3941','d93c23');
 for(let x of [855,1115]){R(x-7,142,5,115,verm);R(x+4,142,5,115,verm);for(let j=148;j<247;j+=19)R(x-6,j,14,4,verm);O(x,142,2,'#ffad73');R(x-12,254,25,5,dusk)}
 L('M670 223L855 147Q985 275 1115 147L1316 223',verm,3);
 for(let i=0;i<=260;i+=9){let y=147+256*(i/260)*(1-i/260);R(855+i,y,1,221-y,verm)}
 R(650,220,700,5,verm);R(650,225,700,2,deep);
 P('M0 260Q570 191 820 284L878 308 1123 316 1267 241 1400 210V520H0Z',pine);
 for(let j=0;j<5;j++)for(let x=0;x<1400;){let w=16+j*11+rnd()*13,y=318+37*j+32*Math.sin((x-640)*.008+j*.45),h=(20+j*12)*(1+rnd()*.44);
 block(x,y,w,h,[cream,stone,sun,copper,tile][Math.floor(rnd()*5)],5+j*2);
 if(j>1){R(x+3,y-h-7,w*.19,7,deep);P('M'+x+' '+(y-h)+'l'+w*.48+' -16 '+w*.52+' 16Z',rnd()<.44?tile:deep);R(x+w*.3,y-h,w*.38,h,'#ffffff29')}
 if(rnd()<.14)trees(x,y,.5+j*.17);x+=w+1}
 for(let x=0;x<1400;x+=38)trees(x,543,1.1+rnd()*.8)
 }else if(id==='clock'){
 district(324,.86);river(313);
 P('M0 296L924 313 837 352 993 380 820 454 0 520ZM1400 300L996 315 949 340 1200 379 1400 389Z',deep);
 district(346,.91,990);district(371,1.1,1170);
 for(let i=0;i<24;i++){let x=350+i*20;R(x,273,21,77,stone);R(x+5,280,9,58,deep);R(x,265,3,82,sun);P('M'+x+' 266l2 -15 2 15Z',sun)}
 for(let x of [605,730,795]){R(x,237,31,117,stone);R(x,232,33,7,sun);for(let i=0;i<3;i++)R(x+i*11,216,6,25,stone)}
 R(817,202,48,148,stone);R(817,202,11,148,'#0004');for(let i=0;i<5;i++)R(824+i*8,244,3,99,deep);
 P('M811 192L831 146 841 90 851 146 871 192Z',deep);P('M841 111L842 186 865 186 849 148Z',copper);
 R(812,188,58,10,sun);R(813,232,56,7,sun);O(841,215,18,deep);O(841,215,15,night?'#ffcf74':cream);L('M831 210L841 215 846 203',deep,3);
 arch(847,330,203,5);arch(737,382,578,6);
 P('M0 375L650 359 896 395 785 453 0 493ZM1400 363L1240 378 1132 438 1400 459Z',pine);
 for(let x=0;x<850;x+=26)trees(x,400,.51+rnd()*.5);
 for(let x=1210;x<1410;x+=36)trees(x,442,1.3);
 R(0,452,1400,68,deep);R(0,463,1400,45,dusk);R(0,452,1400,4,sun);for(let x=0;x<1400;x+=80)R(x,494,38,3,cream)
 }else if(id==='harbor'||id==='river'){
 const ny=id==='river';
 district(354,1.49,0,1400,44);district(363,1.04,0,1400,68);
 for(const [x,w,h] of (ny?[[630,48,166],[691,49,209],[767,50,145],[854,53,231],[933,66,178],[1028,37,210],[1102,59,168],[1270,54,230]]:[[740,54,160],[802,49,202],[980,47,181],[1050,52,204],[1117,74,161],[1237,52,191]])){
 let y=368-h;block(x,y+h,w,h,dusk);R(x,y,w*.18,h,'#0a192c55');R(x+w-5,y,4,h,sun);
 if(ny&&(x===854||x===1028)){for(let j=1;j<=3;j++)block(x+5*j,y-14*j+14,w-10*j,15,stone,6);R(x+w/2,y-83,3,45,deep);O(x+w/2,y-83,2,'#ff8934')}
 }
 if(!ny){P('M902 374L919 131 925 131 942 374Z',sun);P('M922 154L942 374 922 374Z',dusk);R(919,56,6,98,stone);R(921,34,2,56,tile);O(922,34,2,'#fa4840');
 P('M892 146H952L942 168H902Z',deep);R(890,141,64,6,cream);R(894,151,56,5,night?'#ec4183':copper);R(913,96,18,9,stone);
 O(777,376,56,cream);O(770,381,51,haze)}
 district(380,.65);
 river(378);
 if(ny){for(let x of [649,1194]){
 for(let j of [0,27,54]){R(x+j,247,13,163,deep);R(x+j,248,3,160,stone)}
 R(x-4,231,75,22,deep);R(x,232,67,4,sun);
 for(let j of [13,40])P('M'+(x+j)+' 290v-40h14v40l-7 -21Z',deep)}
 R(0,337,1400,12,deep);
 for(let x=680;x<=1225;x+=12){let k=(x-680)/545;R(x,235+360*k*(1-k),1,102-360*k*(1-k),deep)}
 L('M400 332L680 235Q952 415 1225 235L1400 307',deep,4)}
 }else if(id==='forks'){
 district(347,1.2,0,880);district(354,.81,1120);R(0,338,1400,44,pine);
 P('M786 351L825 277 898 255 976 186 1031 283 1140 298 1174 365Z',stone);
 P('M941 270L960 121 978 104 1002 251Z',cream);P('M973 117L980 97 989 229 971 249Z',dusk);
 P('M829 319Q836 228 967 192Q915 224 940 295Q1055 265 1082 200Q1128 316 993 335Z',copper);
 for(let i=0;i<11;i++)L('M'+(837+i*9)+' 319Q'+(840+i*8)+' 242 967 192M'+(935+i*11)+' 317Q'+(1018+i*7)+' 300 1082 200',haze,1.8);
 P('M796 350L857 286 973 355 1059 290 1148 354Z',sun);
 for(let x=0;x<1400;x+=28)trees(x,383,.4+rnd()*.48);
 river(373);P('M610 361Q910 398 914 430L1131 367Z',pine);P('M0 395Q645 384 810 457L0 502ZM1400 394L1110 453 1400 472Z',deep);arch(1028,389,350,5);
 for(let x=659;x<895;x+=24)trees(x,371+(x-659)*.18,.61)
 }else if(id==='canal'){
 district(364,1.47);river(365);
 for(let i=0;i<17;i++){
 let x=i*85,y=172+34*Math.sin(i*7)+i%3*21,f=[tile,stone,deep,copper,mix('261d31','894b3a')][i%5];
 R(x,y,81,378-y,f);R(x,y,5,378-y,sun);
 if(i%3===1){P('M'+x+' '+y+'l40 -60 41 60Z',f);L('M'+x+' '+y+'l40 -60 41 60',cream,4)}
 else for(let j=0;j<5;j++){R(x+j*7,y-j*12,81-j*14,14,f);R(x+j*7,y-j*12,81-j*14,3,cream)}
 for(let j=0;j<3;j++)for(let k=y+12;k<366;k+=42){let u=x+j*24+10;R(u,k,17,29,cream);R(u+2,k+2,13,24,windowLight());R(u,k+9,16,2,cream)}
 R(x+32,y-29,16,22,cream);R(x+34,y-27,12,18,deep);R(x+33,334,20,42,deep);
 g.globalAlpha=.32;for(let k=0;k<40;k++)R(x+6*Math.sin(k),389+k*3,80,2.4,f);g.globalAlpha=1}
 R(0,371,1400,16,deep);arch(1032,393,443,4);
 for(let x of [592,835,1222,1381])trees(x,381,2.2);
 R(0,494,1400,26,deep);for(let x=0;x<1400;x+=48)R(x,456,4,40,deep);R(0,454,1400,4,deep)
 }else if(id==='reservoir'){
 for(let i=0;i<3;i++){let d='M0 350';for(let x=0;x<=1400;x+=7)d+='L'+x+' '+(222+42*i+36*Math.sin(x*.021+i)+18*Math.sin(x*.052)+rnd()*14);P(d+'V380H0Z',[haze,dusk,pine][i])}
 P('M574 327L772 197 824 231 943 122 996 179 1073 149 1190 260 1247 205 1400 336Z',dusk);
 P('M756 299L943 122 896 235 935 218 924 273 979 309ZM996 179L1073 149 1041 211 1060 238Z',haze);
 P('M828 231L943 122 996 179 1073 149 1141 213 1068 179 1085 206 1042 189 1001 223 942 160 945 202 920 185 882 236 887 210Z',cream);
 for(let x=0;x<=1400;x+=10){let y=323+13*Math.sin(x*.028);P('M'+x+' 351l8 -'+(369-y+rnd()*24)+' 9 56Z',pine)}
 river(346);P('M0 363Q384 495 808 482Q1130 501 1400 397V520H0Z',deep);for(let x of [595,1288,1367])trees(x,463,2.28)
 }else if(id==='prairie'){
 district(317,1.25);district(348,1.14);
 for(let [x,h,w] of [[936,148,55],[1005,201,52],[1065,154,45],[1140,112,78]])block(x,353,w,h,dusk);
 L('M1005 345V152H1057V345',night?'#56f6bd':copper,4);P('M1065 199L1109 176V199Z',stone);R(876,242,12,113,stone);O(882,231,29,deep);
 for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++)if(j*j+k*k<=15)O(882+j*7,231+k*7,2,night?'#ffe394':sun);
 for(let x=0;x<=1400;x+=19)trees(x,374,.48+rnd()*.45);
 P('M0 331Q446 284 860 386T1400 352V520H0Z',mix('373440','e3b065'));P('M0 387Q506 485 970 412T1400 455V520H0Z',mix('211f33','bd733e'));
 for(let i=0;i<2800;i++){let x=rnd()*1400,y=392+rnd()*151;L('M'+x+' '+y+'l6 -12',i%2?'#fffcbd38':'#28133621',1.7)}
 for(let x=0;x<1400;x+=149)R(x,431,9,89,deep);R(0,451,1400,7,deep);R(0,482,1400,7,deep)
 }for(let i=0;i<6800;i++)R(rnd()*1400,340+rnd()*180,1+rnd()*3,1,i%2?'#fff2':'#0012');
 memo=key}
 c.drawImage(plate,0,0,1400,520);
 function ferry(x,y,k){c.save();c.translate(x,y);c.scale(k,k);boat(0,0);c.restore()}
 if(id==='bay'){
 ferry(1000+114*Math.sin(.06*t),264,.3);
 c.save();c.globalAlpha=.18;for(let i=0;i<10;i++){c.beginPath();c.ellipse(733+56*i+66*Math.sin(.07*t),239+7*Math.sin(i),89,6+i%5,0,0,7);c.fillStyle=snow;c.fill()}c.restore()
 }else if(id==='clock'){
 ferry(969+100*Math.sin(.067*t),426,.49);
 c.save();c.translate((t*38+1130)%1620-100,484);R(-55,-54,111,50,'#ce3029');for(let j=0;j<2;j++)for(let i=0;i<6;i++)R(-51+i*18,-49+j*20,14,13,night?'#ffc574':ink);R(20,-28,14,24,ink);for(let x of [-34,36]){O(x,0,9,'#121927');O(x,0,4,'#859292')}O(52,-6,3,'#ffe7b7');c.restore()
 }
 if(['river','harbor'].includes(id))ferry((t*21+1050)%1610-100,451,.85);
 if(id==='canal'){
 ferry((t*16+1100)%1610-100,436,.63);
 for(const x of [802,899]){c.save();c.translate(x,472);for(const j of [0,49]){O(j,0,21,ink);O(j,0,17,water)}L('M0 0L14 -28H39L22 0H0M22 0L10 -36H2M49 0L34 -43H48',ink,5);c.restore()}}
 if(['forks','reservoir'].includes(id)&&!night&&!storm)birds(1030+270*Math.sin(t*.066),110+13*Math.cos(.19*t));
 if(id==='prairie'){
 R(753,225,5,214,ink);let v=6*sin(t*2)*(1+wind*.03);
 c.save();c.translate(758,228);c.transform(1,v/110,0,1,0,0);R(0,0,112,67,snow);R(0,33,112,34,'#c13732');R(0,0,40,67,'#153867');P('M20 18L24 29 36 29 26 36 30 48 20 41 10 48 14 36 4 29 16 29Z','#fff');c.restore()}
 if(['forks','reservoir','prairie'].includes(id))for(let i=0;i<159;i++){let x=i*83%1400;L('M'+x+' 520l'+(11+sin(t*2+i)*wind*.5)+' -'+(13+i%31),i%3?ink:mid,3)}

 }

 function draw(){
 const a=getComputedStyle(scene),color=k=>a.getPropertyValue('--'+k).trim(),ink=color('front'),mid=color('mid'),far=color('far'),light=color('glint'),wood=color('wood'),gold='#ffc371',red=color('roof'),snow=color('snow'),water=color('lake'),night=+scene.dataset.alt<0;
 const valid=m&&Math.abs(Date.now()-m.at*1000)<2700000,code=valid?m.code:null,wind=valid?m.conditions.wind_speed_10m||0:0,storm=code>=95;
 const flakes=[71,73,75,77,85,86].includes(code),rain=storm||[51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code);
 const W=1400,H=520,small=innerWidth<=610;
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.clearRect(0,0,W,H);
 const sin=Math.sin;
 c.globalAlpha=+color('star')||0;
 for(let i=1;i<95;i++)O(i*719%W,i*i*17%280,1+i%2*.55,'white');
 c.globalAlpha=.17+(valid?m.cloud*.003:0);
 for(let i=0;i<9;i++){let x=(i*273+t*(2+wind*.22))%1750-260,y=95+i*67%155;c.fillStyle=snow;c.beginPath();c.ellipse(x,y,128,9,0,0,7);c.ellipse(x+25,y-9,58,17,0,0,7);c.fill()}
 c.globalAlpha=1;
 const skyline=(y,layer)=>{for(let i=0;i<49;i++){
 let x=i*30,h=20+Math.floor(Math.abs(sin(i*17+layer))*57),w=26+i%12;
 R(x,y-h,w,h,layer?mid:far);if(i%3===0)R(x+7,y-h-9,12,9,layer?mid:far);
 if(layer&&night)for(let j=0;j<h-9;j+=12)if((i+j)%5<2)R(x+6,y-h+6+j,10,3,gold)
 }};
 const lake=()=>{R(0,372,W,148,water);c.globalAlpha=.46;for(let i=1;i<175;i++)R((i*421+t*(2+i%6+wind*.12))%1450-45,374+i*31%141,7+i%39,1+i%3,i%4?mid:light);c.globalAlpha=1};
 const boat=(x,y)=>{c.save();c.translate(x,y+2*sin(t*1.3));P('M-105 7Q-75 0 -40 3L-48 9Z',light);P('M-62 -6H65L46 10H-47Z',ink);R(-39,-23,79,17,snow);R(-19,-34,44,11,red);for(let i=-33;i<37;i+=13)R(i,-19,8,7,night?gold:wood);R(7,-45,2,11,ink);c.restore()};
 const tower=(x,h,w,spike=0)=>{let y=372-h;R(x,y,w,h,wood);R(x+5,y+6,w*.32,h-6,mid);if(spike){R(x+w*.21,y-18,w*.58,20,wood);R(x+w*.38,y-30,w*.24,20,ink);R(x+w*.5,y-30-spike,3,spike,ink)}
 for(let i=10;i<h-6;i+=12)for(let j=6;j<w-5;j+=10)if((j+i)%7<3)R(x+j,y+i,4,4,night?gold:far)};
 const birds=(x,y)=>{for(let i=-3;i<=3;i++){c.save();c.translate(x+i*34,y+Math.abs(i)*12);let h=9*sin(3*t+i*.7);L('M-17 '+h+' Q-5 -4 0 3 Q6 -4 17 '+h,ink,3);c.restore()}};
if(['desert','oaks','jumps','ridge'].includes(id)){
 const desert=id==='desert',oak=id==='oaks',ridge=id==='ridge',grass=ridge||id==='jumps',breeze=Math.sin(t*1.8)*Math.min(14,wind*.4+1);
 const chalk=night?'#a6b3c8':'#fff5da',sand=night?'#615363':desert?'#e0a66e':'#d7b890',leaf=night?'#203748':'#35665a',turf=night?'#293e42':'#84a469';
 if(desert){
 P('M0 320L164 198 395 318 561 254 648 286 830 165 899 208 990 124 1138 229 1212 202 1400 295V380H0Z',night?far:'#b27360');
 P('M990 124L970 214 1068 298 933 221 899 208ZM830 165L793 245 716 263Z',night?mid:'#e4a471');
 P('M0 258L270 370 653 319 747 279 978 346 1204 252 1400 338V404H0Z',night?wood:'#96554e')
 }else if(ridge){
 for(let j=0;j<4;j++){let d='M0 395';for(let x=0;x<=1420;x+=12)d+='L'+x+' '+(217+40*j+38*sin(x*.011+j*2)+13*sin(x*.024+j)+3*sin(x*.16));P(d+'V400H0Z',[far,mid,wood,leaf][j])}
 }else{
 for(let i=0;i<90;i++)O(i*16,339+18*sin(i*.4),34+i%7,mid)
 }
 for(let i=0;i<68;i++){let x=i*21,y=304+13*sin(i*72);P('M'+x+' 357l10 -'+(364-y)+' 18 57Z',leaf)}
 const dirt=c.createLinearGradient(0,352,0,520);dirt.addColorStop(0,grass?turf:sand);dirt.addColorStop(1,night?'#27263a':grass?'#456350':'#a6684d');R(0,352,W,168,dirt);
 for(let i=0;i<388;i++){let x=i*127%1400,y=361+Math.floor((sin(i*632)+1)*80);R(x,y,3+i%10,1+i%2,i%3?'#fff9ce32':'#1b0f3626')}
 for(let x of [626,1136]){R(x,240,3,132,chalk);c.save();c.translate(x,240);c.transform(1,sin(t*2+x)*.1,0,1,0,0);P('M0 0L52 12 0 24Z',red);c.restore()}
 const barn=(x,y,k)=>{c.save();c.translate(x,y);c.scale(k,k);R(-150,-80,300,80,chalk);for(let i=-148;i<150;i+=7)R(i,-79,2,77,'#51363236');P('M-176 -80L-140 -134H140L176 -80Z',wood);
 for(let i=-125;i<=125;i+=50){R(i-15,-58,30,58,ink);R(i-11,-51,22,20,night?gold:mid);L('M'+(i-12)+' -27l24 24m0 -24l-24 24',chalk,2)}
 R(-42,-91,84,91,chalk);P('M-60 -85L0 -136 60 -85Z',red);R(-23,-64,46,64,wood);R(-13,-163,26,34,chalk);R(-7,-155,14,18,ink);P('M-21 -162L0 -192 21 -162Z',ink);c.restore()};
 if(oak){barn(940,354,1.17);barn(1280,355,.81)}
 if(ridge){barn(820,350,.63);barn(1028,349,.46)}
 if(desert||id==='jumps'){
 for(let i=0;i<4;i++){let x=640+156*i;R(x,308,140,43,wood);for(let k=0;k<4;k++)R(x+5+k*31,320,19,30,night?gold:ink);P('M'+(x-10)+' 311l80 -49 80 49Z',chalk);for(let j=0;j<5;j++)R(x+j*31,311,5,40,chalk)}
 for(const [x,h] of (desert?[[605,142],[716,204],[1218,211],[1296,158]]:[[640,192],[825,133],[939,174],[1120,136],[1305,232]])){
 let y=362-h;L('M'+x+' 362q-17 -74 0 -'+h,ink,11);
 c.save();c.translate(x,y);c.rotate(breeze*.006);
 for(let j=0;j<9;j++){const a=j*2.4;c.save();c.rotate(a);c.scale(.74+j%3*.14,.76);P('M0 0Q52 -42 93 4Q66 -7 55 -1L58 -8 47 1 48 -5 37 3 36 -4 25 2Z',j%2?leaf:wood);c.restore()}c.restore()
 }}
 if(oak||ridge)for(const x of oak?[610,698,1182,1364]:[560,1210,1341]){
 let y=oak?221:262;
 L('M'+x+' 369q-20 -90 0 -'+(365-y),ink,19);
 for(let j=-2;j<=2;j++){
 let cx=x+j*44,cy=y+6*j*j;L('M'+(x-9)+' 321Q'+(x+12)+' 288 '+cx+' '+cy,ink,9);
 for(let l=0;l<26;l++){let r=17+l%8,a=l*2.4;O(cx+42*Math.cos(a),cy-11+32*sin(a),r,l%4?leaf:wood)}O(cx,cy,27,leaf);for(let l=0;l<12;l++)O(cx+47*sin(17*l),cy-41+13*sin(l*27),8,'#dbd26d27');
 if(oak)for(let k=0;k<5;k++)L('M'+(cx-26+k*13)+' '+(cy+29)+'l'+breeze+' '+(22+13*sin(k+j)),mid,3)
 }}
 for(let x=0;x<W;x+=59)R(x,331,6,45,chalk);for(let y of [337,352])R(0,y,W,5,chalk);
 if(id==='jumps'||ridge)for(const x of (ridge?[1240]:[719,903,1229])){
 const f=x===903?wood:red;for(const side of [x-53,x+53]){R(side-7,302,14,104,chalk);O(side,301,8,f);for(let j=-2;j<3;j++)O(side+j*7,397-6*sin(j),9,leaf)}
 for(let y of [328,351,374]){R(x-50,y,100,8,chalk);for(let j=-42;j<45;j+=31)R(x+j,y,17,8,f)}
 }
 if(!storm&&wind<37){
 const a=motion.matches?0:t*1.47,x=1000+5*sin(a*.39),y=459;
 c.save();c.translate(x,y);c.scale(.98,.98);c.fillStyle='#17243844';c.beginPath();c.ellipse(0,0,73,5,0,0,7);c.fill();
 const stride=motion.matches?0:Math.pow(Math.max(0,sin(a*.54)),6);
 for(let j=0;j<4;j++){
 const rear=j<2,u=(rear?-34:30)+(j%2?5:-5),beat=a*2+j*Math.PI+(rear?0:1.5),v=u+stride*13*sin(beat),z=-Math.max(0,Math.cos(beat))*Math.abs(stride)*7;
 L('M'+u+' -51L'+(u+(rear?-9:3)+4*stride*sin(beat))+' -25L'+v+' '+z,j%2?ink:wood,6);R(v-3,z-3,10,4,ink)}
 c.save();c.translate(-34,-75);c.rotate(.13*sin(a*1.5));c.translate(34,75);P('M-34 -75C-64 -69 -50 -34 -67 -19Q-40 -22 -35 -60Z',ink);c.restore();
 c.save();c.rotate(sin(a*2)*.015);P('M-42 -44C-58 -82 -23 -77 -9 -71Q27 -65 44 -98Q56 -112 72 -98L86 -74Q81 -65 74 -71L61 -81Q46 -78 45 -53C38 -29 10 -47 -18 -49Q-35 -32 -42 -44Z',ink);
 P('M54 -98L57 -114 64 -101 71 -114 72 -94Z',ink);O(69,-92,1.8,chalk);L('M-26 -71Q-6 -62 19 -69L15 -55H-22Z',red,4);c.restore();c.restore()
 }
 for(let side of [0,1])for(let i=0;i<72;i++){let x=side?1240+i*3:465+i*4;O(x,510+19*sin(i*.13),22,i%2?leaf:ink);if(i%3)O(x,495+21*sin(i*.13),3+i%4,i%2?red:chalk)}
 R(0,479,W,9,chalk);for(let x=0;x<W;x+=165)R(x,465,13,55,chalk)
 }else vista(t,night,ink,mid,far,water,snow,wind,storm,boat,birds);
 if(rain||flakes)for(let i=0;i<(small?50:125);i++){const y=(i*71+t*(flakes?44:380))%540,x=(i*541+y*wind*.009+(flakes?sin(t+i)*14:0))%W;if(flakes)O(x,y,3,'#fff');else L('M'+x+' '+y+'l'+wind*.15+' 14','#d3eeffb0',2)}
 }
 function tick(n){if(n-prev>65){t+=Math.min(.12,(n-prev)/1000);prev=n;draw()}frame=requestAnimationFrame(tick)}
 function resume(){cancelAnimationFrame(frame);if(document.hidden)return;canvas.width=Math.min(1800,Math.ceil(scene.clientWidth*devicePixelRatio));canvas.height=Math.min(900,Math.ceil(scene.clientHeight*devicePixelRatio));draw();if(!motion.matches)frame=requestAnimationFrame(tick)}
 new ResizeObserver(resume).observe(scene);motion.addEventListener('change',resume);document.addEventListener('visibilitychange',resume);scene.addEventListener('light',draw);resume();
 return model=>{m=model;draw()}
}
