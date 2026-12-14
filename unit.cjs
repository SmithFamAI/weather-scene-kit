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
