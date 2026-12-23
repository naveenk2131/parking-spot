const assert=require('node:assert/strict');
const key='sb_publishable_local_fixture';
const server=require('../demo/serve.cjs')(key);
server.listen(3000,'127.0.0.1',async()=>{
 try{
 const get=p=>fetch('http://127.0.0.1:3000/'+p);
 for(const route of ['register','login'])assert((await (await get(route)).text()).includes(key));
 for(const name of ['garage','parked','structure','lane','deck480']){const r=await get('studio/'+name+'.webp');assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp')}
 assert.equal((await get('package.json')).status,404);
 let js='';
 for(const path of require('../demo-build/asset-manifest.json').entrypoints.filter(x=>x.endsWith('.js'))){
 const r=await get(path);assert.equal(r.status,200);js+=await r.text();
 }
 assert(js.includes('http://127.0.0.1:54321'));assert(!/https:[/][/][a-z0-9-]+[.]supabase[.]co\b/i.test(js));
 console.log('PASS local demo routes and bundle');
 }finally{server.close()}
});
