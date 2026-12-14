/* SunCalc 1.9.0 | positions and illumination subset | mourner/suncalc/f6fe07c430af198f7c42788f01989a22a1269b08
Copyright (c) 2014, Vladimir Agafonkin
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are
permitted provided that the following conditions are met:

   1. Redistributions of source code must retain the above copyright notice, this list of
      conditions and the following disclaimer.

   2. Redistributions in binary form must reproduce the above copyright notice, this list
      of conditions and the following disclaimer in the documentation and/or other materials
      provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY
EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE
COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)
HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR
TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/
const astronomy=/*
 (c) 2011-2015, Vladimir Agafonkin
 SunCalc is a JavaScript library for calculating sun/moon position and light phases.
 https://github.com/mourner/suncalc
*/

(function () { 'use strict';

// shortcuts for easier to read formulas

var PI   = Math.PI,
    sin  = Math.sin,
    cos  = Math.cos,
    tan  = Math.tan,
    asin = Math.asin,
    atan = Math.atan2,
    acos = Math.acos,
    rad  = PI / 180;

// sun calculations are based on http://aa.quae.nl/en/reken/zonpositie.html formulas


// date/time constants and conversions

var dayMs = 1000 * 60 * 60 * 24,
    J1970 = 2440588,
    J2000 = 2451545;

function toJulian(date) { return date.valueOf() / dayMs - 0.5 + J1970; }
function fromJulian(j)  { return new Date((j + 0.5 - J1970) * dayMs); }
function toDays(date)   { return toJulian(date) - J2000; }


// general calculations for position

var e = rad * 23.4397; // obliquity of the Earth

function rightAscension(l, b) { return atan(sin(l) * cos(e) - tan(b) * sin(e), cos(l)); }
function declination(l, b)    { return asin(sin(b) * cos(e) + cos(b) * sin(e) * sin(l)); }

function azimuth(H, phi, dec)  { return atan(sin(H), cos(H) * sin(phi) - tan(dec) * cos(phi)); }
function altitude(H, phi, dec) { return asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(H)); }

function siderealTime(d, lw) { return rad * (280.16 + 360.9856235 * d) - lw; }

function astroRefraction(h) {
    if (h < 0) // the following formula works for positive altitudes only.
        h = 0; // if h = -0.08901179 a div/0 would occur.

    // formula 16.4 of "Astronomical Algorithms" 2nd edition by Jean Meeus (Willmann-Bell, Richmond) 1998.
    // 1.02 / tan(h + 10.26 / (h + 5.10)) h in degrees, result in arc minutes -> converted to rad:
    return 0.0002967 / Math.tan(h + 0.00312536 / (h + 0.08901179));
}

// general sun calculations

function solarMeanAnomaly(d) { return rad * (357.5291 + 0.98560028 * d); }

function eclipticLongitude(M) {

    var C = rad * (1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M)), // equation of center
        P = rad * 102.9372; // perihelion of the Earth

    return M + C + P + PI;
}

function sunCoords(d) {

    var M = solarMeanAnomaly(d),
        L = eclipticLongitude(M);

    return {
        dec: declination(L, 0),
        ra: rightAscension(L, 0)
    };
}


var SunCalc = {};


// calculates sun position for a given date and latitude/longitude

SunCalc.getPosition = function (date, lat, lng) {

    var lw  = rad * -lng,
        phi = rad * lat,
        d   = toDays(date),

        c  = sunCoords(d),
        H  = siderealTime(d, lw) - c.ra;

    return {
        azimuth: azimuth(H, phi, c.dec),
        altitude: altitude(H, phi, c.dec)
    };
};

// moon calculations, based on http://aa.quae.nl/en/reken/hemelpositie.html formulas

function moonCoords(d) { // geocentric ecliptic coordinates of the moon

    var L = rad * (218.316 + 13.176396 * d), // ecliptic longitude
        M = rad * (134.963 + 13.064993 * d), // mean anomaly
        F = rad * (93.272 + 13.229350 * d),  // mean distance

        l  = L + rad * 6.289 * sin(M), // longitude
        b  = rad * 5.128 * sin(F),     // latitude
        dt = 385001 - 20905 * cos(M);  // distance to the moon in km

    return {
        ra: rightAscension(l, b),
        dec: declination(l, b),
        dist: dt
    };
}

SunCalc.getMoonPosition = function (date, lat, lng) {

    var lw  = rad * -lng,
        phi = rad * lat,
        d   = toDays(date),

        c = moonCoords(d),
        H = siderealTime(d, lw) - c.ra,
        h = altitude(H, phi, c.dec),
        // formula 14.1 of "Astronomical Algorithms" 2nd edition by Jean Meeus (Willmann-Bell, Richmond) 1998.
        pa = atan(sin(H), tan(phi) * cos(c.dec) - sin(c.dec) * cos(H));

    h = h + astroRefraction(h); // altitude correction for refraction

    return {
        azimuth: azimuth(H, phi, c.dec),
        altitude: h,
        distance: c.dist,
        parallacticAngle: pa
    };
};


// calculations for illumination parameters of the moon,
// based on http://idlastro.gsfc.nasa.gov/ftp/pro/astro/mphase.pro formulas and
// Chapter 48 of "Astronomical Algorithms" 2nd edition by Jean Meeus (Willmann-Bell, Richmond) 1998.

SunCalc.getMoonIllumination = function (date) {

    var d = toDays(date || new Date()),
        s = sunCoords(d),
        m = moonCoords(d),

        sdist = 149598000, // distance from Earth to Sun in km

        phi = acos(sin(s.dec) * sin(m.dec) + cos(s.dec) * cos(m.dec) * cos(s.ra - m.ra)),
        inc = atan(sdist * sin(phi), m.dist - sdist * cos(phi)),
        angle = atan(cos(s.dec) * sin(s.ra - m.ra), sin(s.dec) * cos(m.dec) -
                cos(s.dec) * sin(m.dec) * cos(s.ra - m.ra));

    return {
        fraction: (1 + cos(inc)) / 2,
        phase: 0.5 + 0.5 * inc * (angle < 0 ? -1 : 1) / Math.PI,
        angle: angle
    };
};

return SunCalc;})();
// Regional example. No device location or remote lookup.
function solarLight(ms){
 const date=new Date(ms),region=SCENE.region,rad=Math.PI/180;
 const sunPos=astronomy.getPosition(date,...region),lunar=astronomy.getMoonPosition(date,...region),lit=astronomy.getMoonIllumination(date);
 const alt=sunPos.altitude/rad,rise=sunPos.azimuth<0,ma=lunar.altitude/rad;
 const smooth=(a,b,x=alt)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const phase=alt < -12?'Night':alt < -.833?(rise?'Dawn':'Dusk'):alt < 7?(rise?'Sunrise':'Sunset'):alt<15?(rise?'Morning':'Evening'):'Daylight';
 return {phase,alt,rise,day:smooth(-5,15),stars:1-smooth(-13,-2),moon:(1-smooth(-15,-6))*smooth(0,6,ma),lit,mx:71+8*Math.sin(lunar.azimuth),my:40-24*smooth(0,60,ma),sun:smooth(-.833,2),glow:smooth(-13,-3)*(1-smooth(1,16)),
  x:72.5+9*Math.sin(sunPos.azimuth),y:52-34*smooth(-1,30),warm:smooth(-14,-5)*(1-smooth(2,14))};
}

const SCENE={"schema": 2, "version": "2.0.0", "zone": "America/Denver", "seasonCalendar": "northern", "layers": ["range", "forest", "water", "shore", "path", "cabin", "canopy", "foreground", "precipitation"], "habitats": {"meadow": [824, 1140, 23], "shore": [645, 868, 18], "woods": [1285, 1580, 25], "perch": [811, 536]}, "materials": {"pine": ["#245663", "#132d45"], "shadow": ["#153949", "#08182b"], "water": ["#6eb7bb", "#283f62"], "ice": ["#ecf6ff", "#96aaca"], "timber": ["#b85834", "#6e3941"], "roof": ["#ce5939", "#60374a"]}, "seasons": {"winter": "#869780", "spring": "#89b479", "summer": "#7fa064", "fall": "#c39b56"}, "assets": [["deer", "meadow", "path"], ["elk", "meadow", "path"], ["bear", "woods", "path"], ["duck", "shore", "water"], ["trout", "shore", "water"], ["owl", "perch", "canopy"], ["squirrel", "woods", "foreground"], ["birds", "meadow", "range"]], "effects": [], "sources": ["Original authored geometry and motion", "SunCalc 1.9.0 \u00b7 BSD-2-Clause \u00b7 inline notice"], "region": [40, -105]};
const plugins=new Map();
function registerEffect(key,dates,paint){plugins.set(key,{dates,paint})}
registerEffect('solstice-lights',['12/24','12/25'],(c,state,t)=>{for(let i=0;i<14;i++){c.fillStyle=i%2?'#ffd982':'#fb7356';c.beginPath();c.arc(1250+i*7,458,2.5,0,Math.PI*2);c.fill()}});

const mt=new Intl.DateTimeFormat('en-US',{timeZone:SCENE.zone,month:'2-digit',day:'2-digit'});
// Month numbers come from the site timezone, including during replay.
const calendar=SCENE.seasonCalendar===undefined?'northern':SCENE.seasonCalendar;
const palettes=['winter','spring','summer','fall'];
const custom=Array.isArray(calendar);
if(custom ? calendar.length!==12 || !calendar.every(v=>palettes.includes(v))
          : calendar!=='northern' && calendar!=='southern')throw new Error('Invalid seasonCalendar');
const localCycle=month=>calendar==='southern'?(month+5)%12+1:month;
const appearance=month=>custom?calendar[month-1]:palettes[Math.floor(localCycle(month)%12/3)];
const bearSeason=month=>custom?appearance(month)==='summer':[6,7,8,9].includes(localCycle(month));
const cap=x=>Math.max(0,Math.min(1,x));
function sceneState(row,fresh,now,previous,regional=null){
 const date=mt.format(now),month=Number(date.slice(0,2)),season=appearance(month);
 const observed=!!(fresh&&row&&now-row[0]>=-15000&&now-row[0]<=180000);
 const modeled=!!(regional&&now>=regional.at*1000-90000&&now-regional.at*1000<=2700000);
 const rain=observed&&row[5]>0, snow=observed&&!rain&&modeled&&row[6]===true&&row[1]<=35;
 const dt=previous?Math.max(0,Math.min(35,(now-previous.now)/1000)):0;
 let depth=previous?.depth||0;
 if(snow)depth=cap(Math.max(.08,depth)+dt/1050);
 else if(observed)depth=cap(depth-dt/(rain?900:row[1]>37?3000:28800));
 if(!modeled||!observed)depth=0;
 return {date,season,now,observed,modeled,depth,cloud:modeled&&Number.isFinite(regional.cloud)?regional.cloud/100:0,kind:rain?'rain':snow?'snow':'none',wind:observed?row[2]:0,gust:observed?row[4]:0,temperature:observed?row[1]:null,expires:observed?row[0]+180000:0,modelExpires:modeled?regional.at*1000+2700000:0}
}
function landscape(){
 const scene=document.querySelector('.scene'),canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 if(!c||!window.Path2D||!window.ResizeObserver)return ()=>{};
 const {sin,cos,PI}=Math, motion=matchMedia('(prefers-reduced-motion: reduce)'),M=SCENE.materials,H=SCENE.habitats;
 const paths=new Map(),mix=(a,b,u)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);return '#'+[16,8,0].map(k=>Math.round((A>>k&255)*(1-u)+(B>>k&255)*u).toString(16).padStart(2,'0')).join('')};
 function at(x,y,s,fn,a=0,flip=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);fn();c.restore()}
 function shape(d,f){if(!paths.has(d))paths.set(d,new Path2D(d));c.fillStyle=f;c.fill(paths.get(d))}
 function oval(x,y,w,h,f){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=f;c.fill()}
 function line(points,f,w=1){c.strokeStyle=f;c.lineWidth=w;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.stroke()}
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function fade(u,fn){if(u<=0)return;c.save();c.globalAlpha*=cap(u);fn();c.restore()}
 const bank=x=>674-.214*(x-600)+10*sin(x*.013),ridge=x=>693-.092*(x-600)+11*sin(x*.012);
 function ground(fn,color,offset=0){c.beginPath();for(let x=0;x<=1600;x+=5)c.lineTo(x,fn(x)+offset);c.lineTo(1600,705);c.lineTo(0,705);c.closePath();c.fillStyle=color;c.fill()}
 let state=sceneState(null,false,Date.now()),t=0,prev=0,frame=0,small,top=0,span=700,day,wind,depth,ice,pine,dark,wood,water,grass,roof,cream;
 const phase=(period,seed=0)=>(t+seed)%period/period;
 const color=n=>mix(M[n][1],M[n][0],day);
 function fir(x,y,h,far=false){
 at(x,y,h/140,()=>{
 c.transform(1,0,-wind*(.036+.017*sin(t*2+x)),1,0,0);
 rect(-3,-90,6,90,dark);
 for(let k=0;k<5;k++){
 const z=1-k*.14;
 at(0,-14-k*24,z,()=>{
 shape('M0-66L-15-32L-10-34L-28-9L-20-13L-33 0L-9-5L-13 0L0-5L26 0L21-7L34-2L12-33L15-31Z',far?pine:dark);
 shape('M0-66L-16-31L-10-34L-28-9L-8-17L-11-11L0-16Z',far?grass:pine);
 fade(depth*(.7+.07*k),()=>{shape('M0-66L-16-31L-8-36L-21-19L-8-23L-3-32L4-24L16-20L8-37L13-33Z',ice);shape('M0-64L-16-31L-8-36L-19-20L-6-27Z',cream)})
 })
 }
 })
 }
 function cabin(x,y){
 at(x,y,.94,()=>{
 oval(0,2,145,10,'#0b162e55');
 rect(-103,-79,208,81,wood);rect(-10,-78,115,80,dark);
 shape('M-103-78L-56-134L-4-78Z',wood);
 for(let j=-71;j<0;j+=9)line([-103,j,104,j],'#281c2840',2);
 rect(-80,-50,27,50,dark);
 for(let i of [-42,4,40,76]){
 rect(i-3,-57,26,34,'#472b27');rect(i,-54,20,28,mix('#ffbe59','#739597',day));line([i+10,-54,i+10,-26],dark,2);line([i,-40,i+20,-40],dark,2)}
 rect(52,-145,16,52,wood);rect(49,-149,22,7,dark);
 shape('M-120-69L-56-141H55L120-69H-1L-56-126L-110-66Z',roof);
 for(let j=-38;j<53;j+=18)line([j,-139,j+60,-70],'#4f2b3740',2);
 line([-118,-67,-56,-133,-2,-67,119,-67],dark,6);
 fade(depth,()=>{shape('M-122-71L-59-146L55-146L121-74Q109-65 97-73L66-71Q50-65 37-73L-4-72L-56-132L-107-73Z',ice);line([-118,-72,-57,-145,55,-145],cream,5);rect(49,-154,22,5,cream)});
 for(let j=-105;j<=108;j+=24)rect(j,-22,4,24,dark);
 line([-105,-22,109,-22],dark,5);fade(depth,()=>line([-105,-25,109,-25],cream,3))
 })
 }
 function walker(name,x,y,z,travel){
 const elk=name==='elk',bear=name==='bear',fur=bear?'#392c2c':elk?'#b88751':'#b46535',neck=elk?'#57352a':fur;
 const scale=z*(bear?1.08:elk?1.27:1);
 const hoof=bear?12:20,body=bear?24:33;
 const stride=travel/(scale*hoof*2);
 at(x,y,scale,()=>{
 oval(0,0,40,3.5,'#0b172951');
 const bob=1.3*sin(4*PI*stride),back=-body+bob;
 for(let k=0;k<4;k++){
 const q=(stride+[0,.53,.73,.23][k])%1,hip=k<2?-17:16;
 const dx=q<.6?(.5-q/.6)*1.2:(- .5+(q-.6)/.4)*1.2;
 const fx=hip+hoof*dx,fy=(bank(x+fx*scale)-bank(x))/scale-(q<.6?0:5*sin(PI*(q-.6)/.4));
 const knee=hip+(fx-hip)*.45+(hip>0?-2:4);
 line([hip,back,knee,back*.48,fx,fy],k%2?neck:'#422f2b',bear?8:3.6);line([fx,fy,fx+2,fy-.3],dark,2.5)
 }
 at(0,back,1,()=>{
 oval(-2,0,27,bear?15:11,fur);
 if(bear){oval(13,-6,13,12,fur);oval(26,-6,11,10,fur);oval(24,-16,4,4,fur);oval(33,-3,7,4,'#977056');oval(39,-5,2,2,dark);return}
 shape('M-27-6Q-20-10-16-6L-20 4L-26 6Z','#f7d69d');
 shape('M-26-5L-35-12L-30 0Z',elk?'#452b25':'#f4d594');
 at(17,0,1,()=>{
 shape('M-12 7L2-11L11-27L20-23L10 0L5 9Z',neck);
 shape('M9-30L21-29L33-21L28-17L14-20L10-17Z',neck);
 shape('M12-28Q-2-29-3-39Q9-39 13-30L20-39L20-29Z',neck);
 oval(22,-25,1.4,1.4,dark);oval(31,-20,2,1.7,dark);
 if(elk)for(let i of [0,6]){
 line([14+i,-29,10+i,-42,-4+i,-49,-11+i,-60],cream,1.8);
 for(let j=0;j<3;j++)line([8+i-j*6,-43-j*3,8+i-j*6,-54-j*4],cream,1.5)}
 },.13+.18*sin(t*.95)+(elk?0:.75*Math.pow(Math.max(0,cos(t*.44)),5)))
 })
 })
 }

 function draw(){
 if(document.hidden||!canvas.width)return;
 const alt=Number(scene.dataset.alt)||0,now=Date.now();
 const {season,temperature}=state,active=state.expires>=now,regional=state.modelExpires>=now;
 const kind=active&&(state.kind!=='snow'||regional)?state.kind:'none';
 day=cap((alt+10)/24);depth=active&&regional?state.depth:0;
 wind=active?cap((state.wind+(state.gust-state.wind)*(.5+.5*sin(t*1.3))**3)/32):0;
 ice=color('ice');pine=color('pine');dark=color('shadow');water=color('water');wood=color('timber');roof=color('roof');cream=mix(ice,'#fff5dc',.4*day);
 grass=mix(mix('#223c53',SCENE.seasons[season],day),ice,depth);
 const storm=kind!=='none'||active&&state.gust>=28,winter=season==='winter',warm=!winter&&active&&temperature>40;
 const dusk=alt<10&&alt>-8,night=alt<=-8;
 const shade=mix('#121c38','#6189a4',day);
 c.setTransform(canvas.width/1600,0,0,canvas.height/span,0,top*canvas.height/span);c.clearRect(0,-top,1600,span);
 c.lineCap='round';c.lineJoin='round';
 if(storm||regional&&state.cloud>.3){
 const mist=c.createLinearGradient(0,-top,0,550);mist.addColorStop(0,shade);mist.addColorStop(1,shade+'22');
 fade(kind==='none'?state.cloud*.48:.83,()=>rect(0,-top,1600,span,mist))
 }
 function precipitation(front){
 if(kind==='none')return;
 const snow=kind==='snow';
 fade(front?.8:.38,()=>{
 for(let i=0;i<(small?72:132);i++){
 const n=i+(front?200:0),s=(front?1:.51)+n%6*.06;
 const y=(n*113+t*s*(snow?55:550))%(span+40)-top-22;
 const x=(n*197+50+t*s*(22+wind*190)+sin(t+n)*16)%1670-40;
 if(small?x<1070&&y<105:x<600&&y<490)continue;
 if(snow)oval(x,y,2.45*s,2.45*s,ice);else line([x,y,x+wind*8,y+17*s],ice,1.8*s)
 }})
 }
 precipitation(false);
 if(!storm&&!night&&phase(46,3)<.49){
 for(let i=0;i<5;i++)at(773+phase(46,3)*1730-i*42,206+Math.abs(i-2)*18+12*sin(t+i),.7+i*.04,()=>{
 const flap=sin(t*4+i)*9;
 line([-19,flap,-9,flap*.8-2,0,4,9,flap*.8-2,19,flap],dark,2.7)})
 }
 const lakeStart=547;
 for(let i=0;i<44;i++)fir(893+i*17,lakeStart+3,42+20*sin(i*5),true);
 const lake=c.createLinearGradient(0,545,0,700);lake.addColorStop(0,mix(water,ice,.28));lake.addColorStop(1,pine);rect(0,lakeStart,1600,160,lake);
 for(let i=0;i<66;i++){
 const x=330+i*137%783+13*sin(t*.6+i),y=551+i*17%146;
 fade(.14+.23*(1+sin(i+t*.7))*.5,()=>line([x,y,x+9+wind*17+i%23,y],cream,1.8));
 if(kind==='rain')fade(.55,()=>line([x,y+1,x+phase(1,i*.27)*23,y+1],ice,2))
 }
 if(warm&&!storm&&!night&&depth<.12){
 const [lo,hi]=H.shore;
 for(let i=0;i<2;i++){
 const u=phase(27,i*2+4),x=lo+u*(hi-lo),y=605-i*20+3*sin(t*.4+i);
 fade(Math.min(u,1-u)*12*.47,()=>at(x,y,.93,()=>{
 shape('M-17 0Q-3-10 14 0Q-4 9-17 0L-25 4L-24-5Z',dark);
 line([-15,-1,6,-2],water,2);rect(-25,-6,42,12,water+'46')},.1*sin(t*3)));
 }
 for(let i=0;i<2;i++){
 const u=phase(36,9),x=lo-30+u*290-i*48,y=572+i*9+2*sin(t*2+i);
 fade(Math.min(u,1-u)*10,()=>at(x,y,.83+i*.06,()=>{
 line([-45,5,-9,1,-39,-3],cream+'b0',1.7);oval(0,1,17,3,dark+'55');
 shape('M-17-8L-9-6Q6-13 13-4L11 0H-11Z',i?'#916345':cream);oval(-3,-5,9,3,wood);
 rect(7,-13,6,10,i?wood:pine);oval(11,-14,6,6,i?wood:'#195046');line([15,-13,21,-12],'#eeaa43',3);oval(13,-15,1,1,cream)
 }))
 }}
 ground(bank,mix(grass,ice,.68),1);ground(bank,grass,5);
 for(let i=0;i<49;i++){
 const x=640+i*37%960,y=bank(x)+6+i*13%95;
 fade(.24,()=>line([x,y,x+7+i%11,y-3],i%3?dark:cream,1.5))
 }
 const pathY=bank(1250)+12;
 at(1250,pathY,1,()=>shape('M-47 0Q-4 30-125 49T-80 122L14 116Q-136 81-65 61T-20 0Z',mix(mix('#554654','#b98955',day),ice,depth)));
 if(!storm){
 const bear=warm&&bearSeason(Number(state.date.slice(0,2)))&&phase(331,130)<.072;
 const ungulate=dusk?(season==='fall'||winter?'elk':'deer'):'deer';
 if(bear||(!night&&(dusk||!winter))){
 const [start,end,duration]=bear?H.woods:H.meadow;
 const timer=bear?phase(331,130)*331:phase(dusk?53:92,9)*(dusk?53:92);
 if(timer<duration){
 const u=timer/duration,x=start+(end-start)*u,y=bank(x)+32;
 fade(Math.min(1,timer,duration-timer),()=>walker(bear?'bear':ungulate,x,y,.76+.0011*(y-545),x-start))
 }}
 }
 cabin(1250,pathY);
 fir(1365,bank(1365)+61,155);fir(1404,bank(1404)+84,210);
 fir(1102,bank(1102)+53,102);
 const [branchX,branchY]=H.perch;
 fir(branchX-40,bank(branchX-40)+56,247);
 at(branchX,branchY,1,()=>{
 line([-49,11,-26,6,10,0,24,-6],dark,5);
 if((night||alt<0)&&!storm){
 at(0,0,.82,()=>{
 oval(0,-13,9,14,'#715644');
 shape('M-10-32L0-27L10-32L8-17L0-12L-8-18Z','#b59665');
 for(let i of [-4,4]){oval(i,-22,4,4,dark);oval(i,-22,2,phase(5)>.96?.35:2,'#ffcf65');line([i,-3,i+2,1],cream,1.5)}
 },.05*sin(t))}});
 ground(ridge,dark);
 for(let i=0;i<11;i++){let x=1338+i*26+10*sin(i*6.7);fir(x,ridge(x)+25,88+10*i+94*(.5+.5*cos(45*i)),i%3===0)}
 for(let i=0;i<11;i++)fir(i*51+7,710,96+61*cos(i*14)+78*(i/10)**2);
 fade(depth,()=>ground(ridge,ice,3));
 for(let i=0;i<54;i++){
 let x=440+i*23,y=ridge(x)+8+i*19%69;
 if(i%4===0){oval(x,y,18,7,pine);fade(depth,()=>oval(x-2,y-5,15,4,cream))}
 else line([x,y,x+wind*3+3,y-5-i%12],mix(pine,grass,.51),1.9)
 }
 if(warm&&!storm&&alt>5&&phase(331,130)>=.072&&phase(87,24)<.13){
 const u=phase(87,24)*87,x=1330-u*17,y=ridge(x);
 at(x,y-6*Math.max(0,sin(t*5)),.81,()=>{shape('M-8-3C-32 3-13-35-31-26C-45-19-26-8-24-19Q-28 7 0 0Z','#de8b45');oval(1,-7,11,7,wood);oval(10,-15,6,6,wood);oval(12,-16,1,1,dark)})
 }
 for(const name of SCENE.effects){const p=plugins.get(name);if(p&&p.dates.includes(state.date))p.paint(c,state,t)}
 precipitation(true);
 scene.dataset.weather=kind;scene.dataset.season=season;scene.dataset.cover=String(Math.round(depth*100));
 }
 function fit(){
 const w=scene.clientWidth,h=scene.clientHeight,H=scene.parentElement.clientHeight;if(!w||!h)return;
 small=innerWidth<850;const ratio=Math.min(devicePixelRatio,small?1.8:1.25,1920/w);
 canvas.width=w*ratio;canvas.height=H*ratio;canvas.style.top='auto';canvas.style.height=H+'px';span=700*H/h;top=span-700;draw()
 }
 function tick(now){
 if(document.hidden||motion.matches)return;
 if(now-prev>=(small?55:41)){t+=Math.min(.105,(now-prev)/1000);prev=now;draw()}
 frame=requestAnimationFrame(tick)
 }
 function resume(){cancelAnimationFrame(frame);prev=performance.now();draw();if(!motion.matches&&!document.hidden)frame=requestAnimationFrame(tick)}
 scene.append(canvas);fit();
 for(let el=scene.querySelector('.range path[fill="var(--lake)"]');el&&!el.classList.contains('orbit-story');el=el.nextElementSibling)el.style.display='none';
 scene.classList.add('illustrated');
 new ResizeObserver(fit).observe(scene);scene.addEventListener('light',draw);
 document.addEventListener('visibilitychange',resume);motion.addEventListener('change',resume);resume();
 return (row,fresh,model,clock,cover,source,elapsed)=>{
  state=sceneState(row,fresh,Date.now(),state,model);
  const context=sceneState(null,false,clock);
  state.date=context.date;state.season=context.season;
  if(elapsed!==undefined)t=elapsed;
  if(cover!==undefined)state.depth=cover;
  if(source==='Modeled'){state.observed=false;state.expires=state.modelExpires}
  draw()
 }
}
const paintObservation=(()=>{try{return landscape()}catch{return ()=>{}}})();
