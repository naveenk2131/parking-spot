import chromium from '@sparticuz/chromium';
import {chromium as engine} from 'playwright-core';
import postgres from 'postgres';
import {readFileSync} from 'node:fs';
const {route}=await import(process.cwd()+'/supabase/functions/parking/router.js');
const test=new URL(process.env.TEST_DATABASE_URL);if(!['localhost','127.0.0.1'].includes(test.hostname)||test.pathname!=='/parking_test'||test.search)throw Error('Local disposable parking_test database required');const db=postgres(test.href,{onnotice:()=>{}});
const browser=await engine.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});
const p=await browser.newPage({viewport:{width:1300,height:870}});
p.setDefaultTimeout(60000);
p.on('pageerror',e=>console.log('UI ERROR',e.message));p.on('dialog',d=>{console.log('dialog',d.message());d.accept()});
const users={};
for(const role of ['owner','admin','commuter']){
 const id=crypto.randomUUID(),email=id+'@example.org';
 await db`insert into auth.users(id,email,raw_user_meta_data) values(${id},${email},${db.json({role,firstName:'Test'})})`;
 if(role==='admin')await db`update parking.profiles set doc=doc||'{"role":"admin"}'::jsonb where id=${id}`;
 users[role]={role,id,email};
}
let user,lot;
await p.route('**/*',async h=>{
 const req=h.request(),u=new URL(req.url());
 if(req.resourceType()==='document')return h.fulfill({path:'build/index.html',contentType:'text/html'});
 if(u.host==='localhost:3000')return h.fulfill({path:'build'+u.pathname});
 if(!u.pathname.includes('/functions/v1/parking/'))return h.abort();
 const path=u.pathname.split('/functions/v1/parking/')[1];
 const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'};
 if(req.method()==='OPTIONS')return h.fulfill({status:204,headers});
 try{
 const data=await db.begin(async sql=>{await sql`set local search_path=parking,pg_catalog`;return route(sql,user,req.method(),path,req.postDataJSON()||{},Object.fromEntries(u.searchParams))});
 if(path==='parking'&&data.parkingLot)lot=data.parkingLot._id;
 return await h.fulfill({json:{success:true,data,message:'Saved'},headers});
 }catch(e){console.log('API ERROR',path,e.message);return h.fulfill({status:e.statusCode||500,json:{message:e.message},headers})}
});
const go=async path=>{await p.goto('http://localhost:3000/'+path);await p.waitForTimeout(340)};
const as=async role=>{user=users[role];await p.evaluate(user=>localStorage.setItem('sb-mulajtrwbbjvbetblcbk-auth-token',JSON.stringify({user,access_token:'fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer'})),user)};
const button=name=>p.getByRole('button',{name}).first().click();
const fill=async fields=>{for(const [k,v] of Object.entries(fields))await p.locator('[name="'+k+'"]').fill(v)};
const submit=async()=>{await p.locator('form button[type=submit]').last().click();await p.waitForTimeout(480)};
try{
 await go('');
 console.log('Local landing load ms',await p.evaluate(()=>Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)));
 await p.emulateMedia({reducedMotion:'reduce'});
 await button('A13');
 if(await p.evaluate(()=>document.getAnimations().some(a=>a.playState==='running')))throw Error('Motion despite reduced preference');
 console.log('PASS reduced motion');
 await p.emulateMedia({reducedMotion:'no-preference'});await button('Rotate parking model');
 await as('owner');await go('owner/parking-lots');await button('Add Parking Lot');
 if(await p.locator('form').last().evaluate(f=>f.checkValidity()))throw Error('Empty garage form passed validation');
 console.log('PASS empty form rejection');
 await fill({name:'Garage '+Date.now(),street:'A street',city:'Bengaluru',state:'KA',postalCode:'560001',totalCapacity:'4',lat:'12.96',lng:'77.59'});
 await submit();if(!lot)throw Error('No lot');
 await go('owner/parking-lots/'+lot);await button('Add Floor');
 const inputs=p.locator('form input');
 for(const [n,v] of ['Ground','0','4'].entries())await inputs.nth(n).fill(v);
 await submit();await button('Add Slot');await inputs.first().fill('A10');await submit();await p.getByText('A10',{exact:true}).first().waitFor();
 console.log('PASS owner create lot, floor, slot');
 await as('commuter');await go('commuter/vehicles');await button('Add Vehicle');
 await fill({licensePlate:'KA01AB1234',make:'Test',model:'City',color:'Blue'});await submit();
 await button('Add Vehicle');
 await fill({licensePlate:'KA01AB5678',make:'Other',model:'Model',color:'Green'});await submit();
 await go('commuter/parking/'+lot);
 const vehicle=p.locator('select').filter({has:p.locator('option',{hasText:'KA01AB5678'})});
 await vehicle.waitFor();
 const value=await vehicle.locator('option',{hasText:'KA01AB5678'}).getAttribute('value');
 await vehicle.selectOption(value);
 await p.locator('select').filter({has:p.locator('option',{hasText:'3 Hours'})}).selectOption('3');
 await p.locator('.ps-slot.available').first().waitFor();
 if(await vehicle.inputValue()!==value)throw Error('Vehicle changed with duration');
 console.log('PASS vehicle label and selection after duration change');
 await p.locator('.ps-slot.available').first().click();await button('Proceed to Checkout');await button(/pay at garage/i);await p.locator('.digital-pass-wrapper').waitFor();
 console.log('PASS vehicle, pick bay, checkout, pass');
 for(const [role,routes] of Object.entries({commuter:['','find-parking','bookings','premium-services','vehicles','favorites','notifications','profile'],owner:['','parking-lots','slots','bookings','premium-services','occupancy','revenue','notifications','profile'],admin:['','users','owners','parking','bookings','payments','revenue','settings','notifications','profile']})){
  await as(role);
  for(const r of routes){
   console.log('Visit',role,r);await go(role+(r?'/'+r:''));
   await p.locator('main').first().waitFor({state:"attached"});await p.waitForFunction(()=>{const text=document.querySelector('main')?.innerText?.trim();return text&&!/^Loading/i.test(text)});
   const t=await p.locator('main').first().innerText();
   if(role==='admin'&&r==='revenue'){
    const download=p.waitForEvent('download');
    await button('Export CSV');
    const file=await download;
    if(!readFileSync(await file.path(),'utf8').includes('platformRevenue,'))throw Error('Missing platform revenue');
    console.log('PASS CSV export');
   }
   if(!t.trim()||/failed to|unable to|not found|loading/i.test(t))console.log('CHECK',role,r,t.slice(0,110));
   for(const width of [390,768,1366]){await p.setViewportSize({width,height:810});const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(overflow)console.log('overflow',role,r,width,overflow)}
  }
  console.log('Scanned',role,routes.length);
 }
}catch(e){console.log('ERROR',e.message.slice(0,380),(await p.locator('body').innerText()).slice(-480));process.exitCode=1}
finally{await browser.close();await db.end()}
