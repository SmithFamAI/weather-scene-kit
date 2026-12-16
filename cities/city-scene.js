// Original city illustrations. Mount in an existing solar-lit sky.
function cityScene(scene,id){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';scene.append(canvas);
 let m=null,t=0,frame,prev=0;
 const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},O=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()},L=(d,f,w=2)=>{c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))},P=(d,f)=>{c.fillStyle=f;c.fill(new Path2D(d))};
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
 if(id==='reservoir'||id==='bay'){
 P('M0 290L210 241 415 315 613 235 750 302 927 188 1000 236 1084 155 1288 302 1400 246V390H0Z',far);
 if(id==='reservoir')P('M820 258L927 188 1000 236 1084 155 1231 260 1087 201 1117 243 1061 206 1012 264 923 213Z',snow);
 P('M0 343Q380 242 800 339T1400 302V380H0Z',mid);lake();
 if(id==='reservoir'){
 P('M0 329Q344 315 846 398L0 421M1400 336L1140 391 1400 410Z',wood);
 if(!storm)birds(1040+270*sin(t*.093),211+16*sin(t*.26));
 for(let i=0;i<135;i++){let x=i*113%W;if(x>650&&x<1230)continue;
 L('M'+x+' 524q3 -35 '+(12+wind*.4*sin(t*2+x))+' -'+(30+i%77),ink,5)}
 }else{
 const f=night?'#983d32':'#c25338';
 for(const x of [744,1140]){for(const j of [-18,13])R(x+j,163,10,239,f);for(let y=183;y<362;y+=43)R(x-15,y,32,9,f);R(x-30,381,65,18,wood)}
 L('M340 360Q575 360 746 173Q944 404 1141 173Q1290 327 1460 320',f,6);
 for(let i=0;i<20;i++){let u=i/20,y=173+462*u*(1-u);R(746+395*u,y,2,332-y,f)}
 R(0,326,W,12,f);R(0,338,W,4,ink);
 c.globalAlpha=code===45||code===48?.65:.16;R(0,274,W,45,snow);c.globalAlpha=1;
 boat((t*24+997)%1600-90,442)
 }
 }else if(id==='prairie'){
 skyline(334,0);skyline(362,1);tower(980,192,55);tower(1050,146,54);tower(1130,160,69);
 L('M980 362V180H1035V365','#72cfa9',3);R(886,256,12,107,ink);O(892,245,31,wood);
 for(let i=0;i<16;i++)O(892+26*Math.cos(i*.393),245+26*sin(i*.393),2.7,gold);
 P('M0 301Q700 411 1400 336V520H0Z',color('trail'));P('M0 403Q960 346 1400 450V520H0Z',wood);
 R(753,225,5,214,ink);let v=6*sin(t*2)*(1+wind*.03);
 c.save();c.translate(758,228);c.transform(1,v/110,0,1,0,0);R(0,0,112,67,snow);R(0,33,112,34,red);R(0,0,40,67,'#153867');P('M20 18L24 29 36 29 26 36 30 48 20 41 10 48 14 36 4 29 16 29Z','#fff');c.restore();
 for(let i=0;i<72;i++){let x=i*83%W;L('M'+x+' 520l'+(11+sin(t*2+i)*wind*.5)+' -'+(13+i%31),light,3)}
 for(let x=0;x<W;x+=149)R(x,412,10,108,ink);R(0,438,W,9,ink);R(0,471,W,7,ink)
 }else if(id==='canal'){
 lake();for(let i=0;i<15;i++){
 let x=i*97,y=235+i*37%69,f=[red,wood,color('roofShade'),mid][i%4];
 R(x,y,94,146,f);if(i%2)P('M'+x+' '+y+'l47 -55 47 55Z',f);else for(let j=1;j<5;j++)R(x+j*9,y-12*j,94-j*18,13,f);
 for(let j=0;j<3;j++)for(let k=0;k<3;k++){R(x+10+28*j,y+9+32*k,16,24,snow);R(x+12+28*j,y+11+32*k,12,20,night&&(i+j+k)%3?gold:ink)}
 c.globalAlpha=.24;R(x,398,90,78,f);c.globalAlpha=1}
 R(0,374,W,17,ink);boat((t*17+1130)%1600-90,448);R(0,494,W,26,ink);
 for(const x of [812,904]){c.save();c.translate(x,469);for(const j of [0,49]){O(j,0,22,ink);O(j,0,18,water)}L('M0 0L14 -28H39L22 0H0M22 0L10 -36H2M49 0L34 -43H48',ink,5);c.restore()}
 }else{
 skyline(340,0);skyline(374,1);lake();
 if(id==='clock'){
 tower(745,135,46);P('M738 240L768 160 798 240Z',ink);O(768,259,17,gold);L('M760 252L768 259V245',ink,3);
 for(let x of [940,1160]){R(x,234,55,155,wood);R(x+9,249,34,104,far);for(let j of [-5,35])P('M'+(x+j)+' 237l14 -52 14 52Z',ink)}
 R(960,246,227,11,wood);L('M607 333Q823 345 940 249M1215 249Q1284 331 1430 332',wood,8);
 R(0,342,W,15,ink);let x=(t*37+1050)%1520-105;R(x,301,83,41,'#cf4339');for(let j=5;j<79;j+=16){R(x+j,305,11,10,ink);R(x+j,320,11,9,ink)}for(let j of [17,68])O(x+j,339,6,ink);
 }else{
 for(const [x,h,w,s] of [[650,119,57],[719,156,51],[791,115,62],[868,227,56,57],[939,127,74],[1030,186,44,35],[1094,139,54],[1170,202,39],[1226,104,65],[1300,145,74]])tower(x,h,w,s);
 L('M480 371Q960 353 1205 221Q1300 320 1510 343',ink,5);R(455,351,989,9,ink);R(1192,221,14,184,ink);R(1223,221,14,184,ink);R(1190,220,48,20,ink);
 }
 boat((t*27+990)%1600-90,449)
 }
 if(rain||flakes)for(let i=0;i<(small?50:125);i++){const y=(i*71+t*(flakes?44:380))%540,x=(i*541+y*wind*.009+(flakes?sin(t+i)*14:0))%W;if(flakes)O(x,y,3,'#fff');else L('M'+x+' '+y+'l'+wind*.15+' 14','#d3eeffb0',2)}
 }
 function tick(n){if(n-prev>65){t+=Math.min(.12,(n-prev)/1000);prev=n;draw()}frame=requestAnimationFrame(tick)}
 function resume(){cancelAnimationFrame(frame);if(document.hidden)return;canvas.width=Math.min(1800,Math.ceil(scene.clientWidth*devicePixelRatio));canvas.height=Math.min(900,Math.ceil(scene.clientHeight*devicePixelRatio));draw();if(!motion.matches)frame=requestAnimationFrame(tick)}
 new ResizeObserver(resume).observe(scene);motion.addEventListener('change',resume);document.addEventListener('visibilitychange',resume);scene.addEventListener('light',draw);resume();
 return model=>{m=model;draw()}
}
