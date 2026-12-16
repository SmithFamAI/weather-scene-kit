const assert=require('node:assert/strict');
const nearest=require('./nearest.js');
const towns=[['west',20,-1],['east',20,1]];
assert.equal(nearest(20,.9,towns),'east');
assert.equal(nearest(20,0,towns),'west');
assert.equal(nearest(0,179.99,[['west',0,-179.98],['east',0,120]]),'west');
assert.equal(nearest(-60,1,towns),'east');
assert.equal(nearest(12,22,[]),null);
assert.equal(nearest(20,1,[['bad',null,0],...towns]),'east');
for(const value of [null,undefined,'0',NaN,Infinity,-Infinity,181,-181]){
 assert.equal(nearest(value,0,towns),null);
 assert.equal(nearest(0,value,towns),null);
}
assert.equal(nearest(91,0,towns),null);
console.log('Nearest city fixtures passed');
