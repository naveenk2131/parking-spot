import {webhook} from './payments.js';
import postgres from 'npm:postgres@3.4.7';
import {route} from './router.js';
const db=postgres(Deno.env.get('SUPABASE_DB_URL'),{prepare:false,max:2,idle_timeout:10,connect_timeout:8});
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'GET,POST,PUT,PATCH,DELETE,OPTIONS','Cache-Control':'no-store'};
const reply=(status,obj)=>Response.json(obj,{status,headers});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers});
 try{
  if(req.method==='POST'&&new URL(req.url).pathname.endsWith('/parking/provider-webhook'))return reply(200,await webhook(db,req));
  const auth=req.headers.get('authorization');
  if(!auth?.startsWith('Bearer '))return reply(401,{message:'Sign in required'});
  const res=await fetch(Deno.env.get('SUPABASE_URL')+'/auth/v1/user',{headers:{Authorization:auth,apikey:Deno.env.get('SUPABASE_ANON_KEY')||JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')||'{}').default}});
  if(!res.ok)return reply(res.status>=500?503:401,{message:'Could not verify session'});
  const user=await res.json();
  if(!user.id||user.is_anonymous||!user.email_confirmed_at)return reply(403,{message:'Verify your email first'});
  const url=new URL(req.url),path=url.pathname.replace(/^\/(functions\/v1\/)?parking\//,'').replace(/\/$/,'');
  const raw=await req.text();
  if(raw.length>64000)return reply(413,{message:'Request too large'});
  const body=raw?JSON.parse(raw):{};
  if(!body||Array.isArray(body)||typeof body!=='object')return reply(400,{message:'Invalid input'});
  const data=await db.begin(async sql=>{
   await sql`set local search_path=parking,pg_catalog`;
   await sql`set local statement_timeout='8s'`;
   return route(sql,user,req.method,path,body,Object.fromEntries(url.searchParams));
  });
  return reply(200,{success:true,data,message:data.message||'Saved successfully'});
 }catch(e){
  if(e.statusCode)return reply(e.statusCode,{message:e.message});
  if(['23505','23P01','40001','40P01','23503'].includes(e.code))return reply(409,{message:'Record or booking conflict. Refresh and try again.'});
  if(e instanceof SyntaxError||['22P02','23514','23502','22007'].includes(e.code))return reply(400,{message:'Invalid request data'});
  console.error('parking error',e.code||e.name);
  return reply(500,{message:'Unable to complete request'});
 }
});
