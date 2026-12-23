const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const serve=require('./serve.cjs');
const project=path.resolve(__dirname,'../.demo-local');
const target=path.join(project,'supabase');
function cli(args,quiet=false){
  const windows=process.platform==='win32';
  const result=spawnSync(windows?'npx.cmd':'npx',['--yes','supabase@2',...args],{maxBuffer:67108864,shell:windows,encoding:'utf8',cwd:project,stdio:quiet?['ignore','pipe','pipe']:'inherit'});
  if(result.status!==0)throw Error('Supabase CLI failed. Check Docker Desktop is running and ports 54321 through 54329 are free.');
  return result.stdout;
}
async function main(){
 fs.mkdirSync(target,{recursive:true});
 if(process.argv[2]==='stop'){cli(['stop']);return}
 for(const part of ['functions','migrations'])fs.cpSync(path.join(__dirname,'../supabase',part),path.join(target,part),{recursive:true});
 fs.copyFileSync(path.join(__dirname,'config.toml'),path.join(target,'config.toml'));
 console.log('Starting local Supabase. The first run downloads Docker images.');
 cli(['start'],true);
 const status=JSON.parse(cli(['status','-o','json'],true));
 const url='http://127.0.0.1:54321';
 if(![url,'http://localhost:54321'].includes(status.API_URL))throw Error('Unexpected backend. Only the local demo is allowed.');
 const key=status.PUBLISHABLE_KEY||status.ANON_KEY;
 const server=serve(key);
 const auth=await fetch(url+'/auth/v1/settings',{headers:{apikey:key},redirect:'error'});
 const config=await auth.json();
 if(!auth.ok||!config.mailer_autoconfirm||config.disable_signup||!config.external?.email)throw Error('Local signup is unavailable. Run npm run demo:stop and restart.');
 const api=await fetch(url+'/functions/v1/parking/auth/me',{headers:{apikey:key},redirect:'error'});
 if(api.status!==401||(await api.json()).message!=='Sign in required')throw Error('Local parking function is unavailable. Check Docker logs.');
 server.listen(3000,'127.0.0.1',()=>console.log('Demo ready. Open http://127.0.0.1:3000/register in your browser.'));
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
