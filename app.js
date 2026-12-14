const id=s=>document.getElementById(s),pick=id('replay'),sky=document.querySelector('.scene');
let timeline=[],timer,playing=false,samples=[],reading=null,position=0;
function refresh(){
 const fixture=pick.value!=='adapter',now=Date.now();
 let row,model,clock=now,fresh=false,source='Unavailable',cover;
 if(pick.value==='day'){
  const i=playing?Math.min(383,Math.floor((now-position)*24/1000)):Number(id('progress').value);
  const [,label,temp,phase,kind,depth]=timeline[i];id('progress').value=i;
  clock=Date.parse('2026-10-15T07:08:00-06:00')+86400000*i/383;
  row=[now,temp,4,75,8,0,kind==='snow'];const h=i*24/383;
  model={at:now/1000,cloud:10+80*Math.min(1,Math.max(0,Math.min(h-14,24-h)/2))};
  fresh=true;source='Simulated · '+label;cover=depth;
  if(i===383&&playing)stop();
 }else if(fixture){
  const [name,date,tz,temp,mph,rain,code]=samples[Number(pick.value)||0];
  clock=Date.parse('2026-'+date+':00'+tz);
  row=[now,temp,mph,60,mph+4,rain,code===73];
  model={at:now/1000,cloud:code===73?90:10};fresh=!name.includes('offline');source='Simulated';
  if(name.startsWith('04'))cover=Math.min(.9,.08+(now-position)/18000);
  else cover=name.startsWith('05')?.85:0;
 }else if(reading){
  row=reading.row;const modeled=reading.source==='model';
  fresh=now-row[0]<=(modeled?2700:180)*1000&&now-row[0]>=-15000;
  if(modeled){model={at:row[0]/1000,cloud:reading.cloud};row=row.slice();row[6]=[71,73,75,77,85,86].includes(reading.code)&&row[1]<=35;
   if(row[6])row[5]=0;
  }source=modeled?'Modeled':'Observed'
 }
 const light=solarLight(clock);
 sky.dataset.alt=light.alt;
 sky.style.setProperty('--zenith',light.day>.4?'#5498c6':'#102844');
 sky.style.setProperty('--edge',light.alt<-10?'#33516e':light.day>.7?'#fbe4ba':'#f1a87c');
 const orb=id('orb');orb.style.top=light.y+'%';orb.style.left=light.x+'%';orb.style.opacity=Math.max(light.sun,light.moon);
 const input=source==='Modeled'&&row?[now,...row.slice(1)]:row;
 paintObservation(input,fresh,model,clock,cover,source,pick.value==='day'?Number(id('progress').value)/24:undefined);
 id('status').textContent=source+' · '+light.phase+' · '+(fresh?row[1]+' °F · '+row[2]+' mph':'No fresh data');
 id('source').textContent=fixture?'Fixture replay · no live data':source==='Modeled'?'Regional estimate · ':'Current local adapter';
 if(source==='Modeled'){let a=document.createElement('a');a.href='https://open-meteo.com/';a.rel='noreferrer';a.textContent='Weather by Open-Meteo · CC BY 4.0 · adapted';id('source').append(a)}
}
async function obtain(){
 try{reading=await (await fetch('/current',{cache:'no-store'})).json()}catch{reading=null}
 if(reading?.source==='fixture')reading=null;
 refresh()
}
function stop(){playing=false;clearInterval(timer);id('play').textContent='Play day'}
async function start(){
 timeline=await (await fetch('/day.json')).json();
 id('play').onclick=()=>{
  if(playing){stop();return}
  pick.value='day';playing=true;position=Date.now();id('play').textContent='Pause';
  timer=setInterval(refresh,60);refresh()
 };
 id('progress').oninput=()=>{stop();pick.value='day';refresh()};
 samples=await (await fetch('/fixtures.json')).json();
 samples.forEach(([name],i)=>pick.add(new Option(name,i)));pick.add(new Option('24-hour film','day'));pick.add(new Option('Configured adapter','adapter'));
 pick.onchange=()=>{stop();position=Date.now();if(pick.value==='adapter')obtain();else refresh()};
 id('holiday').onchange=()=>{SCENE.effects=id('holiday').checked?['solstice-lights']:[];refresh()};
 pick.onchange();setInterval(()=>{if(!document.hidden)refresh()},1000);setInterval(()=>{if(!document.hidden&&pick.value==='adapter')obtain()},30000)
}
start();

