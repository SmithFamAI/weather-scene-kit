const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('kit.js','utf8').split('function landscape')[0].replace('__MANIFEST__',JSON.stringify(require('./manifest.json'))).replace('__PACKS__',fs.readFileSync('holiday.js','utf8'));
const {sceneState:state,SCENE:m,plugins}=vm.runInNewContext(s+';({sceneState,SCENE,plugins})');
const now=Date.parse('2026-12-25T05:00Z'),regional={at:now/1000,cloud:80},r=[now,28,6,66,10,0,true];
let snow=state(r,true,now,null,regional);assert.equal(snow.kind,'snow');assert.equal(snow.date,'12/24');
assert(!m.effects.length&&plugins.get('solstice-lights').dates.includes(snow.date));
const q={...snow,depth:.65};assert(state([...r.slice(0,6),false],true,now+30000,q,regional).depth>.64);
assert.equal(state(r,true,now,null,null).kind,'none');assert.equal(state(r,false,now,q,regional).depth,0);
assert.equal(state(r,true,now+181000,q,regional).kind,'none');assert.equal(state(r,true,now,q,{at:regional.at-2800,cloud:40}).kind,'none');
assert.equal(state([now,28,4,60,9,.1,true],true,now,q,regional).kind,'rain');
assert.equal(state([now,41,4,60,9,0,true],true,now,q,regional).kind,'none');
console.log('Weather priority, stale, surface memory and optional holiday cases passed')

// Compare the same instant at each site, independent of the test machine's timezone.
function site(zone,calendar){
 const config={...require('./manifest.json'),zone,seasonCalendar:calendar};
 const source=fs.readFileSync('kit.js','utf8').split('function landscape')[0]
   .replace('__MANIFEST__',JSON.stringify(config)).replace('__PACKS__','');
 return vm.runInNewContext(source+';({sceneState,bearSeason})');
}
const north=site('America/Denver','northern'),south=site('Australia/Melbourne','southern');
const legacy=site('America/Denver'),wet=site('Australia/Melbourne',Array(12).fill('spring'));
for(let month=1;month<=12;month++){
 const t=Date.UTC(2026,month-1,15,12);
 const expected=['winter','spring','summer','fall'][Math.floor(month%12/3)];
 for(const location of [north,legacy]){
  assert.equal(location.sceneState(null,false,t).season,expected);
  assert.equal(location.bearSeason(month),month>=6&&month<=9);
 }
 assert.equal(south.sceneState(null,false,t).season,north.sceneState(null,false,Date.UTC(2026,month+5,15)).season);
 assert.equal(south.bearSeason(month),month===12||month<=3);
 assert.equal(wet.sceneState(null,false,t).season,'spring');
}
for(const [iso,a,b] of [['2026-01-15T12:00Z','winter','summer'],['2026-07-15T12:00Z','summer','winter'],
 ['2026-02-28T12:59Z','winter','summer'],['2026-02-28T13:00Z','winter','fall'],
 ['2026-03-01T06:59Z','winter','fall'],['2026-03-01T07:00Z','spring','fall']]){
 const t=Date.parse(iso);
 assert.equal(north.sceneState(null,false,t).season,a);
 assert.equal(south.sceneState(null,false,t).season,b);
}
const map=Array(12).fill('fall');map[11]='summer';
const local=site('America/Denver',map);
assert(local.bearSeason(12)&&!local.bearSeason(1));
const {season,...physical}=local.sceneState(r,true,now,null,regional);
assert.equal(season,'summer');
assert.deepEqual(physical,(({season,...rest})=>rest)(snow));
for(const bad of [null,{},'auto',Array(11).fill('spring'),Array(13).fill('fall'),[...map.slice(1),'wet']]){
 assert.throws(()=>site('America/Denver',bad),/Invalid seasonCalendar/);
}
console.log('Season presets, legacy defaults, local boundaries, custom appearance and validation passed');
