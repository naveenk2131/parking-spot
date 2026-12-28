import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {plan,sample}=await import('data:text/javascript;base64,'+readFileSync('src/pages/eventModel.js').toString('base64'));
assert.equal(plan(sample).gross,2700);
assert.equal(plan(sample).recovered,90);
assert.equal(plan([...sample.slice(0,10),0,1]).left,40);
assert.equal(plan([180,90,65,50,66,...sample.slice(5)]),null);
for(let mask=0;mask<8;mask++)for(let cars=0;cars<=250;cars++){
 const p=plan([cars,...sample.slice(1,9),mask&1,(mask>>1)&1,mask>>2]);
 assert.equal(p.served+p.left,cars);
 assert.equal(p.served,Math.min(cars,p.lots.reduce((n,x)=>n+x.capacity,0)));
 assert(p.lots.every(x=>x.count>=0&&x.count<=x.capacity));
}
console.log('PASS 2008 demand and closure combinations');
