import assert from 'node:assert/strict';
const url=process.env.REACT_APP_SUPABASE_URL;
const apikey=process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;
assert(/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url)&&apikey?.startsWith('sb_publishable_'),'Supply public URL and publishable key');
for(const path of ['bookings/my-bookings','admin/payments']){
 const res=await fetch(url+'/functions/v1/parking/'+path,{headers:{apikey},redirect:'error',signal:AbortSignal.timeout(15000)});
 assert.equal(res.status,401,path);
 assert.equal((await res.json()).message,'Sign in required');
 console.log('PASS denied anonymous read',path);
}
