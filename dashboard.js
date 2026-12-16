(()=>{
const $=id=>document.getElementById(id),metric=$('metric'),slider=$('seek');
const time=t=>new Date(t).toLocaleTimeString('en-US',{timeZone:SCENE.zone,hour:'numeric',minute:'2-digit'});
let hours=6,series=[],points=[],unit,rows=[];
const zone=SCENE.zone,df=opt=>new Intl.DateTimeFormat('en-US',{timeZone:zone,...opt});
const hr=df({hour:'numeric',timeZoneName:'short'}),stamp=df({weekday:'short',hour:'numeric',minute:'2-digit',timeZoneName:'short'}),dayKey=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}),dayTitle=df({weekday:'short',day:'numeric',month:'short'});
const known=Number.isFinite,num=(v,suffix='')=>known(v)?Math.round(v)+suffix:'—',amount=v=>known(v)?(v>0&&v<.01?'<0.01':v.toFixed(2))+'″':'—';
const direction=v=>known(v)?'N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ')[Math.round(v/22.5)%16]:'—';
const desc=v=>({0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Rime fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',56:'Freezing drizzle',57:'Freezing drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',66:'Freezing rain',67:'Freezing rain',71:'Light snow',73:'Snow',75:'Heavy snow',77:'Snow grains',80:'Light showers',81:'Showers',82:'Heavy showers',85:'Snow showers',86:'Snow showers',95:'Thunderstorms',96:'Storms · hail',99:'Storms · hail'})[v]||'—';
let currentHours=[],selectedHour=0,view=0,minT,maxT;
function glyph(code,night=false,wind=0){
 const snow=[71,73,75,77,85,86].includes(code),storm=code>=95,fog=[45,48].includes(code);
 const orb=night?'<path d="M35 32A15 15 0 0 1 20 7a17 17 0 1 0 15 25" fill="#ffe6ac"/><path d="M33 6v9m-4-4h8" stroke="#ffc768" stroke-width="2"/>':'<circle cx="22" cy="21" r="11" fill="#ffb739"/><path d="M22 4v3m0 28v3M5 21h3m28 0h3M10 9l2 2m20 20 2 2M10 33l2-2M32 11l2-2" stroke="#e88924" stroke-width="3"/>';
 const cloud='<path d="M14 37a9 9 0 1 1 1-18 13 13 0 0 1 25 3 8 8 0 1 1 1 15Z" fill="'+(storm?'#7897b4':'#c6dfeb')+'" stroke="#668aa3" stroke-width="1.4"/><path d="M11 30q-1-8 7-7 4-12 15-7" stroke="#fff" stroke-width="3"/>';
 const air='<path d="M6 40h26q8 0 6-6m-27 12h10q6 0 6 4" stroke="currentColor" stroke-width="2.5"/>';
 return '<svg class="symbol" viewBox="0 0 56 54" aria-hidden="true" fill="none" stroke-linecap="round">'+(desc(code)==='—'?'<text x="22" y="32" fill="currentColor" font-size="24">?</text>':(code<3||[80,81,85].includes(code)?'<g transform="translate('+(code===0?'6 4':'0 -2')+')">'+orb+'</g>':'')+(code===0?'':cloud)+(storm?'<path d="M25 29h10l-7 9h6L19 53l5-12h-6Z" fill="#f7a424"/>':snow?'<path d="M17 39v12m-5-9 10 6m0-6-10 6m24-9v12m-5-9 10 6m0-6-10 6" stroke="currentColor" stroke-width="2"/>':code>=51?'<path stroke="#4391cd" stroke-width="3.5" d="M17 41l-3 7m14-7-3 9m14-9-3 6"/>':fog?'<path stroke="currentColor" stroke-width="2" d="M6 42h32m-24 5h32"/>':wind>=18?air:''))+'</svg>'
}
const fullTemp=v=>known(v)?tempText(v)+tUnit().slice(1):'—';
function water(total,rain,showers,snow){
 const liquid=wetText(total),flurry=wetText(snow,true);
 if(snow>0)return (rain>0||showers>0?'Mix':'Snow')+' '+flurry+' · '+liquid+' liquid';
 if(rain>0||showers>0)return 'Rain '+liquid;
 return (total===0&&snow===0?'Dry · ':'Liquid ')+liquid+(known(snow)?'':' · snow —')
}
const shortTime=df({hour:'numeric'}),weekday=df({weekday:'short'});
function hourCard(r,i){
 const [t,a,b,c,d,e,f,g,h,j,code]=r,ms=t*1000;
 const label=shortTime.format(ms),dup=currentHours.some((x,k)=>i!==k&&shortTime.format(x[0]*1000)===label&&dayKey.format(ms)===dayKey.format(x[0]*1000));
 const night=solarLight(ms).alt<-.833;
 const val=[tempText(a),num(e,'%'),known(b)?Math.round(converted(b,2)):'—'][view];
 const sub=[num(e,'%')+' precip.',j>0?wetText(j,true)+' snow':wetText(f),direction(d)+wUnit()][view];
 return '<li><button class="hour" data-i="'+i+'" aria-pressed="'+(i===selectedHour)+'" aria-label="'+stamp.format(ms)+' '+desc(code)+' '+fullTemp(a)+' · '+num(e,'%')+' precip. '+water(f,g,h,j)+' · Wind '+windText(b)+' '+direction(d)+'"><span>'+(dup?hr.format(ms):label)+'</span>'+glyph(code,night,b)+'<strong>'+val+'</strong><small>'+sub+'</small></button></li>'
}
function selectHour(i,focus=false){
 selectedHour=i;
 const [t,a,b,c,d,e,f,g,h,j,code]=currentHours[i];
 $('hourDetail').textContent=stamp.format(t*1000)+' · '+desc(code)+' · '+fullTemp(a)+' · '+num(e,'%')+' precip. · '+water(f,g,h,j)+' · Wind '+direction(d)+' '+windText(b)+' · Gust '+windText(currentHours[i][11])+' · Humidity '+num(c,'%');
 $('hours').querySelectorAll('button').forEach((b,k)=>{b.setAttribute('aria-pressed',String(i===k));b.tabIndex=k===i?0:-1;if(i===k&&focus){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'})}})
}
function drawHours(){
 const rail=$('hours'),x=rail.scrollLeft;
 rail.innerHTML=currentHours.map(hourCard).join('');rail.scrollLeft=x;
 selectHour(selectedHour);
 document.querySelectorAll('[data-view]').forEach((b,i)=>b.setAttribute('aria-pressed',String(view===i)))
}
function dayCard(r,i){
 const [t,a,b,c,d,e,f,g,h,j,code]=r,dt=Date.parse(t+'T12:00:00Z'),label=i?new Date(dt).toLocaleDateString("en-US",{weekday:"short",timeZone:"UTC"}):'Today';
 const title=label+'<time datetime="'+t+'">'+new Date(dt).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'})+'</time>';
 if(!r.slice(1).some(known))return '<li class="absent">'+title+' Forecast unavailable</li>';
 const pct=x=>100*(x-minT)/(maxT-minT||1),bar=known(a)&&known(b)?'<i style="left:'+pct(b)+'%;width:'+Math.max(1,pct(a)-pct(b))+'%"></i>':'';
 const wet=g>0?(e>0||f>0?'Mix ':'Snow ')+wetText(g,true):d===0&&g===0?wetText(d):(e>0||f>0?'Rain ':'Liquid ')+wetText(d);
 return '<li><details><summary><span class="dayname">'+title+'</span>'+glyph(code,false,h)+'<span class="temps"><span aria-label="Low '+fullTemp(b)+'">'+tempText(b)+'</span><span class="track">'+bar+'</span><b aria-label="High '+fullTemp(a)+'">'+tempText(a)+'</b></span><span class="wet">'+num(c,'%')+' precip. · '+wet+'</span><span class="breeze">Max '+windText(h)+'<span>Gust '+windText(j)+'</span></span><span class="chev" aria-hidden="true">⌄</span></summary><p>'+new Date(dt).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"})+' · '+desc(code)+' · Low '+fullTemp(b)+' · High '+fullTemp(a)+' · '+water(d,e,f,g)+' · Max sustained wind '+windText(h)+' · Peak gust '+windText(j)+'</p></details></li>'
}
$('hours').onclick=ev=>{const b=ev.target.closest('button');if(b)selectHour(+b.dataset.i,true)};
$('hours').onkeydown=ev=>{const i={ArrowLeft:selectedHour-1,ArrowRight:selectedHour+1,Home:0,End:23}[ev.key];if(known(i)){ev.preventDefault();selectHour(Math.max(0,Math.min(23,i)),true)}};
document.querySelectorAll('[data-view]').forEach((b,i)=>b.onclick=()=>{view=i;drawHours()});
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const el=$('hours');el.scrollBy({left:+b.dataset.step*(el.clientWidth-64),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});

let lastView='';
function renderForecast(m,now){
 const key=m?.updated+'-'+Math.floor(now/3600000);
 if(lastView===key)return;lastView=key;
 const today=dayKey.format(now),future=m?.hours?.filter(r=>r[0]*1000>now).slice(0,24)||[],week=Array.from({length:10},(_,i)=>{
  const day=new Date(Date.parse(today+'T12:00:00Z')+i*86400000).toISOString().slice(0,10);
  return m?.days?.find(r=>r[0]===day)||[day]
 });
 const ok=future.length===24&&Array.isArray(m?.days);
 $('trend').hidden=!ok;$('compare').hidden=!ok;$('forecast').hidden=!ok;
 if(!ok){$('headline').textContent='Forecast unavailable';$('updated').textContent='Waiting for fresh regional data';return}
 const first=week[0];
 $('headline').textContent='Today · '+tempText(first[1])+' / '+(known(first[2])?tempText(first[2])+tUnit().slice(1):'—')+' · '+num(first[3],'%')+' precip.';
 $('updated').textContent='Updated '+stamp.format(m.updated*1000)+(m.source==='sample'?' · Fictional forecast':' · Regional forecast');
 const values=week.flatMap(r=>r.slice(1,3)).filter(known);
 minT=Math.min(...values);maxT=Math.max(...values);
 const open=[...$('days').querySelectorAll('details')].map(d=>d.open);
 $('days').innerHTML=week.map(dayCard).join('');
 $('days').querySelectorAll('details').forEach((d,i)=>d.open=!!open[i]);
 if(future[0][0]!==currentHours[0]?.[0]){selectedHour=0;$('hours').scrollLeft=0}
 currentHours=future;drawHours();
 rows=future.map(([t,...v])=>[t*1000,...v]);plot()
}
let metricUnits=false;
const unitKey='weather.units.v1';
try{metricUnits=localStorage.getItem(unitKey)==='metric'}catch{}
const tUnit=()=>metricUnits?'°C':'°F',wUnit=()=>metricUnits?' km/h':' mph';
const converted=(x,k)=>!Number.isFinite(x)?null:metricUnits?(k===1?(x-32)*5/9:k===2?x*1.609344:x):x;
const display=(x,k)=>Number.isFinite(x)?Math.round(converted(x,k)*10)/10:null;
const windText=x=>Number.isFinite(x)?Math.round(converted(x,2))+wUnit():'—';
const tempText=x=>Number.isFinite(x)?Math.round(converted(x,1))+'°':'—';
const wetText=(v,snow=false,precision=2)=>{
 if(!Number.isFinite(v))return '—';
 const x=v*(metricUnits?(snow?2.54:25.4):1),u=metricUnits?(snow?' cm':' mm'):' in',places=metricUnits?Math.min(precision,2):precision;
 return (x>0&&x<10**-places?'<'+(10**-places).toFixed(places):x.toFixed(places))+u
};
const ub=$('units');
function syncUnit(){
 window.readingText=r=>fullTemp(r[1])+" · "+windText(r[2])+" · Gust "+windText(r[4])+" · "+num(r[3],"% RH");
 ub.textContent=metricUnits?'Metric · °C':'Imperial · °F';
 ub.setAttribute('aria-pressed',String(metricUnits));
 ub.setAttribute('aria-label','Metric units. '+(metricUnits?'Switch to Imperial':'Switch to Metric'));
 const note=document.getElementById('amount-note');
 if(note)note.textContent=metricUnits?'Liquid equivalent in mm · Snowfall in cm':'Liquid equivalent and snowfall in inches';
}
syncUnit();
ub.onclick=()=>{
 const i=+slider.value;
 metricUnits=!metricUnits;
 try{localStorage.setItem(unitKey,metricUnits?'metric':'imperial')}catch{}
 syncUnit();lastView='';render();refresh();
 if(series.length&&points.length===series.length&&i<=+slider.max&&document.querySelector('.plot').style.display!=='none'){slider.value=i;inspect()}
};
function inspect(){
 const i=+slider.value,d=series[i],label=hr.format(d[0])+' · '+display(d[metric.selectedIndex+1],metric.selectedIndex+1)+unit;
 $('readout').textContent=label;slider.setAttribute('aria-valuetext',label);
 $('dot').style.left=points[i][0]/10+'%';$('dot').style.top=points[i][1]/1.5+'%';
}
function plot(){
 const key=metric.selectedIndex+1;unit=[tUnit(),wUnit(),'%'][key-1];
 document.querySelectorAll('[data-hours]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.hours===hours));
 series=rows.slice(0,hours);
 const vals=series.map(d=>display(d[key],key)),missing=vals.some(v=>!known(v));
 $('forecast').querySelector('h2').textContent='Next '+hours+' hours';
 for(const el of document.querySelectorAll('.plot,#ticks,footer'))el.style.display=missing?'none':'';
 if(missing){$('readout').textContent='Incomplete forecast';return}
 const min=Math.min(...vals),max=Math.max(...vals);
 const span=series.at(-1)[0]-series[0][0],gaps=series.some((d,i)=>i&&d[0]-series[i-1][0]>3600000);
 slider.max=series.length-1;slider.value=0;
 slider.disabled=series.length===1;
 document.querySelector('footer .muted').textContent=series.length===1?'Waiting for the forecast.':(gaps?'Gaps in coverage. ':'')+'Drag or use the arrow keys to explore.';
 $('forecast').querySelector('h2').textContent='Next '+hours+(hours===1?' hour':' hours');
 points=vals.map((v,i)=>[span?1000*(series[i][0]-series[0][0])/span:500,max===min?75:134-116*(v-min)/(max-min)]);
 const path=points.map((p,i)=>(!i||series[i][0]-series[i-1][0]>3600000?'M':'L')+p.join(',')).join(' ');$('trace').setAttribute('d',path);$('area').setAttribute('d',gaps||!span?'':path+' L1000 150 L0 150 Z');
 $('ticks').replaceChildren(...(span>=7200000?[0,.5,1]:span?[0,1]:[0]).map(f=>{const el=document.createElement('span');const t=series[0][0]+span*f;el.textContent=(hours===24?new Date(t).toLocaleDateString('en-US',{timeZone:SCENE.zone,weekday:'short'})+' ':'')+time(t);return el}));
 $('extremes').textContent='Low '+min+unit+'   ·   High '+max+unit;inspect()
}
document.querySelectorAll('[data-hours]').forEach(b=>b.onclick=()=>{hours=+b.dataset.hours;plot()});

slider.oninput=inspect;metric.onchange=plot;
let forecastData;
function demoForecast(now){
 const hours=Array.from({length:24},(_,i)=>{
  const t=(Math.floor(now/3600000)+i+1)*3600;
  const h=+df({hour:'numeric',hourCycle:'h23'}).format(t*1000);
  const wet=h>=15&&h<18;
  return [t,48+13*Math.cos((h-14)*Math.PI/12),5+i%9,wet?85:50,210,wet?65:5,wet ? .06:0,0,wet ? .06:0,0,wet?80:h<10?0:2,13+i%9]
 });
 const start=Date.parse(dayKey.format(now)+'T12:00:00Z');
 const days=[80,2,80,61,71,3,1,0,2,3].map((code,i)=>{
  const wet=code>50;
  return [new Date(start+i*86400000).toISOString().slice(0,10),[61,64,54,48,36,51,57,58,56,55][i],35-i,wet?70:10,wet ? .12:0,code===61 ? .12:0,code===80 ? .12:0,code===71?1:0,10+i,20+i,code]
 });
 return {source:'sample',updated:now/1000,hours,days}
}
function render(){
 const now=Date.now();
 if(forecastData?.source==='sample'&&forecastData.hours[0][0]*1000<=now)forecastData=demoForecast(now);
 const d=forecastData;
 const valid=d?.source==='sample'||(d?.source==='regional'&&now/1000-d.updated>=0&&now/1000-d.updated<2700);
 renderForecast(valid?d:null,now);
 $('credit').hidden=d?.source!=='regional';
}
async function outlook(){
 try{
  const r=await fetch('/outlook',{cache:'no-store'});
  const value=await r.json();
  forecastData=value?.source==='sample'?demoForecast(Date.now()):value;
 }catch{forecastData=null}
 render();
}
function element(parent,tag,text){
 const child=document.createElement(tag);child.textContent=text;parent.append(child);return child
}
const issued=Date.now();
function editorial(){
 const d=typeof edition==='object'?edition:null,now=Date.now();
 const sample=d?.sample===true,at=sample?issued:Date.parse(d?.issued);
 const valid=at<=now&&dayKey.format(at)===dayKey.format(now)&&(sample||Date.parse(d.expires)>now);
 const brief=$('briefContent');brief.replaceChildren();
 if(valid&&typeof d.today==='string'&&Array.isArray(d.week)&&d.week.every(s=>typeof s==='string')){
  element(brief,'small',(sample?'Fictional example · ':'')+stamp.format(at));
  const grid=element(brief,'div','');grid.className='cards';
  const today=element(grid,'article',''),week=element(grid,'article','');
  element(today,'h3','Today');element(today,'p',d.today);
  element(week,'h3','Week ahead');const ul=element(week,'ul','');
  for(const text of d.week.slice(0,3))element(ul,'li',text)
 }else element(brief,'p','No current briefing.');
 const posts=$('posts'),filters=$('filters');posts.replaceChildren();filters.replaceChildren();
 const entries=(Array.isArray(d?.posts)?d.posts:[]).flatMap(p=>{
  if(!p||typeof p.author!=='string'||typeof p.summary!=='string')return [];
  const date=sample?issued-p.age*60000:Date.parse(p.published);
  if(!(date<=now&&now-date<7*86400000))return [];
  if(!sample&&!/^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/status\/[0-9]+$/.test(p.link))return [];
  return [{...p,date}]
 }).sort((a,b)=>b.date-a.date);
 if(!entries.length)element(posts,'p','No recent posts.');
 for(const p of entries){
  const card=element(posts,'article','');card.dataset.author=p.author;
  element(card,'strong',p.author);element(card,'small',' · '+stamp.format(p.date));
  element(card,'p',(sample?'Fictional summary · ':'Summary · ')+p.summary);
  if(!sample){const a=element(card,'a','Open on X');a.href=p.link;a.rel='noreferrer'}
 }
 if(entries.length)for(const author of [null,...new Set(entries.map(p=>p.author))]){
  const button=element(filters,'button',author??'All');
  button.setAttribute('aria-pressed',String(author===null));
  button.onclick=()=>{
   for(const b of filters.children)b.setAttribute('aria-pressed',String(b===button));
   for(const card of posts.children)card.hidden=author!==null&&card.dataset.author!==author
  }
 }
}
editorial();outlook();
setInterval(outlook,900000);
setInterval(()=>{render();if(dayKey.format(issued)!==dayKey.format(Date.now())||(typeof edition==="object"&&!edition?.sample&&Date.now()>=Date.parse(edition?.expires)))editorial()},60000);
})();

;(()=>{
const bar=document.getElementById('weatherJump');
if(!bar)return;
const toggle=document.getElementById('weatherToggle'),links=document.getElementById('weatherLinks'),mobile=matchMedia('(max-width:820px)');
const targets=new Map([...links.children].map(a=>[a.hash,document.getElementById(a.hash.slice(1))]));
let compact=false;
function openMenu(on,focus=false){
 toggle.setAttribute('aria-expanded',String(on));
 if(focus)(on?links.firstElementChild:toggle).focus({preventScroll:true});
}
function sync(){
 const r=bar.getBoundingClientRect(),next=mobile.matches&&r.bottom<=36;
 const rail=!mobile.matches&&r.bottom<=0;
 if(rail!==bar.classList.contains('rail')){
  if(rail)bar.style.setProperty('--jump-height',r.height+'px');
  bar.classList.toggle('rail',rail);
 }
 if(next!==compact){
  const active=document.activeElement;
  if(next)bar.style.setProperty('--jump-height',r.height+'px');
  compact=next;
  bar.classList.toggle('compact',next);
  openMenu(false);
  if(next&&links.contains(active))toggle.focus({preventScroll:true});
  if(!next&&active===toggle)links.firstElementChild.focus({preventScroll:true});
 }
}
toggle.onclick=()=>openMenu(toggle.getAttribute('aria-expanded')!=='true',true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){e.preventDefault();openMenu(false,true)}});
for(const e of ['pointerdown','focusin'])document.addEventListener(e,event=>{if(!bar.contains(event.target))openMenu(false)});
window.addEventListener('scroll',sync,{passive:true});
function layout(){
 bar.classList.remove('rail');
 if(compact){bar.classList.remove('compact');bar.style.setProperty('--jump-height',bar.getBoundingClientRect().height+'px');bar.classList.add('compact')}
 document.documentElement.style.setProperty('--jump-space',(mobile.matches?bar.offsetHeight+12:14)+'px');
 sync();
}
window.addEventListener('resize',layout);
layout();
let observer,timer;
function stop(){observer?.disconnect();clearTimeout(timer)}
function jump(hash,focus){
 stop();
 const target=targets.get(hash);
 if(!target)return;
 function align(){
  if(!target.getClientRects().length)return;
  target.scrollIntoView({block:'start',behavior:'instant'});
  sync();
  if(focus){target.tabIndex=-1;target.focus({preventScroll:true});focus=false}
 }
 observer=new ResizeObserver(align);
 for(const el of [document.querySelector('main'),document.querySelector('#experts'),document.querySelector('#compare'),target])observer.observe(el);
 timer=setTimeout(stop,10000);
 align();
}
for(const type of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(type,stop,{passive:true});
links.onclick=e=>{
 const a=e.target.closest('a');
 if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button)return;
 e.preventDefault();openMenu(false);
 if(location.hash!==a.hash)history.pushState(null,'',a.hash);
 jump(a.hash,true);
};
window.addEventListener('hashchange',()=>jump(location.hash,true));
jump(location.hash,false);
})();
