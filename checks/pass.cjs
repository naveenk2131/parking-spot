// Run after the production build, from the frontend root.
const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict');
const script=fs.readFileSync('build/static/js/'+fs.readdirSync('build/static/js').find(f=>/^main.*\.js$/.test(f)),'utf8');
const wait=()=>new Promise(r=>setTimeout(r,250));
async function test(role){
 const {window:w}=new JSDOM('<div id="root"></div>',{url:'http://localhost/'+role+'/booking-success/r1',runScripts:'outside-only',pretendToBeVisual:true});
 const doc=w.document, user={role,firstName:'Test',lastName:'Driver',email:'test@example.org',_id:'fixture'};
 Object.assign(w,{TextEncoder,TextDecoder,Request,Response,Headers,AbortController,AbortSignal,fetch:async()=>new Response(JSON.stringify(user)),scrollTo(){}});
 w.WebSocket=class{constructor(){this.readyState=0} addEventListener(){} removeEventListener(){} close(){} send(){}};
 if(['owner','admin','commuter'].includes(role)){
  w.localStorage.setItem('sb-mulajtrwbbjvbetblcbk-auth-token', JSON.stringify({user,access_token:'fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer'}));
 }

 let current={_id:'r1',passCode:'ORIGINAL',totalAmount:100,status:'confirmed',paymentStatus:'due',parkingLot:{name:'Garage'},parkingSlot:{_id:'a',slotNumber:'A12'},startTime:new Date().toISOString(),endTime:new Date(Date.now()+3600000).toISOString()};
 let slow;
 let delay=false;
 w.XMLHttpRequest=class{
  open(method,url){this.path=url} setRequestHeader(){} getAllResponseHeaders(){return 'Content-Type: application/json'}
  onloadend=null;
  send(){
   this.status=200;this.readyState=4;
   this.responseText=JSON.stringify({success:true,data:{user,unread:0,reservation:current}});
   if(delay&&this.path.endsWith('/bookings/r1')){slow=()=>this.onloadend();delay=false}
   else setTimeout(()=>this.onloadend(),0)
  }
 };
 const waitFor=async predicate=>{for(let i=0;i<40;i++){if(predicate())return;await wait()}throw Error(doc.body.textContent.slice(-230))};
 const has=term=>doc.body.textContent.includes(term);
 const fire=name=>w.dispatchEvent(new w.Event(name));
 try{
  w.eval(script);
  await waitFor(()=>has('ORIGINAL'));
  delay=true;fire('ps-inventory');await waitFor(()=>slow);
  current={...current,passCode:'REPLACEMENT',parkingSlot:{_id:'b',slotNumber:'A14'}};
  fire('ps-inventory');await waitFor(()=>has('REPLACEMENT'));
  slow();await wait();
  assert(has('Bay changed from A12 to A14')&&!has('ORIGINAL'));
  fire('offline');await waitFor(()=>has('Check again'));
  assert(!has('REPLACEMENT')&&!doc.querySelector('.digital-pass-wrapper svg'));
  fire('online');await waitFor(()=>has('REPLACEMENT'));
  current={...current,status:'active'};fire('ps-inventory');await waitFor(()=>has('Already checked in'));
  assert(!has('REPLACEMENT'));
  current={...current,status:'cancelled'};fire('ps-inventory');await waitFor(()=>has('No valid parking pass'));
  console.log('PASS pass change, stale response, offline safety, reconnect, admission and cancellation');
 }finally{w.close()}
}
test('commuter').catch(e=>{console.error(e.message);process.exitCode=1});
