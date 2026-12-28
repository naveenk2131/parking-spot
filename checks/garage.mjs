import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {predict,transition,seed,changed}=await import('data:text/javascript;base64,'+readFileSync('src/pages/garageLogic.js').toString('base64'));
let a=seed();
assert.equal(a.length,4);
for(let k=0;k<4;k++)for(let i=0;i<12;i++){
 const b=a[k][i];
 if(b.state!=='Open')continue;
 let next=transition(a,k,i,'Reserved');
 assert.throws(()=>transition(next,k,i,'Reserved'));
 assert.throws(()=>transition(next,k,i,'Parked','different'));
 const code=next[k][i].code;
 next=transition(next,k,i,'Parked',code);
 assert.equal(transition(next,k,i,'Open',code)[k][i].state,'Open');
 assert.equal(transition(a,k,i,'Closed')[k][i].state,'Closed');
}
assert.equal(predict([[23,6],[23,6],[23,6],[23,6],[23,6],[12,0]],0),6);
const frame=new Uint8Array(400);
assert.equal(changed(frame,frame),0);
assert.equal(changed(frame,new Uint8Array(400).fill(255)),100);
console.log('PASS bay transitions, conflicts, pass validation, overnight neighbours and frame comparison');
