// Run after the production build, from the frontend root.
const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict');
const script=fs.readFileSync('build/static/js/'+fs.readdirSync('build/static/js').find(f=>/^main.*\.js$/.test(f)),'utf8');
const wait=()=>new Promise(r=>setTimeout(r,250));
async function test(role){
 const {window:w}=new JSDOM('<div id="root"></div>',{url:'http://localhost/'+role,runScripts:'outside-only',pretendToBeVisual:true});
 const doc=w.document, user={role,firstName:'Test',lastName:'Driver',email:'test@example.org',_id:'fixture'};
 Object.assign(w,{TextEncoder,TextDecoder,Request,Response,Headers,AbortController,AbortSignal,fetch:async()=>new Response(JSON.stringify(user)),scrollTo(){}});
 w.WebSocket=class{constructor(){this.readyState=0} addEventListener(){} removeEventListener(){} close(){} send(){}};
 if(['owner','admin','commuter'].includes(role)){
  w.localStorage.setItem('sb-mulajtrwbbjvbetblcbk-auth-token', JSON.stringify({user,access_token:'fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3500,token_type:'bearer'}));
 }
 w.XMLHttpRequest=class{
  open(){} setRequestHeader(){} getAllResponseHeaders(){return 'Content-Type: application/json'}
  onloadend=null;
  send(){this.status=200;this.readyState=4;this.responseText=JSON.stringify({success:true,data:{user,unread:0,health:{occupancyRate:60},insights:[],reservations:[],dashboard:{users:45,owners:5,lots:12,slots:123,activeBookings:12,totalBookings:145,gmv:5600,platformRevenue:672}}});setTimeout(()=>this.onloadend(),0)}
 };
 try{
 w.eval(script);await wait();
 const el=s=>doc.querySelector(s);
 const ready=!role?'.bay-scene svg':['register','login'].includes(role)?'form input[type=password]':'main h1,main h2';
 for(let retry=0;retry<40&&!el(ready);retry++)await wait();
 if(!role){
 const svg=el('.bay-scene svg');
 el('.bay-scene button:nth-of-type(2)').click();await wait();assert.equal(svg.textContent,'A13');
 const last=svg.innerHTML;el('[aria-label="Rotate parking model"]').click();await wait();assert.notEqual(svg.innerHTML,last);
 el('[aria-label="Navigation"]').click();await wait();assert.ok(el('.ps-navbar>.container-fluid+div'));
 }else if(['register','login'].includes(role)){
 assert.ok(el('form'));assert.ok(el('input[type=password]'));
 if(role==='register'){el('button[aria-pressed=false]').click();await wait();assert.ok(doc.body.textContent.includes('Create Owner Account'))}
 }else{
 for(let retry=0;retry<40&&!el('main h1,main h2');retry++)await wait();
 assert.ok(el('main h1,main h2'),doc.body.textContent.slice(0,100));assert.ok(el('.ps-sidebar-link.active'));
 el('.account-menu>button').click();await wait();assert.ok(el('.ps-profile-dropdown'));
 el('.account-menu>button').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await wait();assert.ok(!el('.ps-profile-dropdown'));
 }
 console.log('PASS',role||'landing');
 }finally{w.close()}
}
(async()=>{for(const r of ['','login','register','owner','admin','commuter'])await test(r)})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1})
