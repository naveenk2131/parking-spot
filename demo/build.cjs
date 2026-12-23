const {spawnSync}=require('node:child_process');
const env={...process.env,CI:'true',GENERATE_SOURCEMAP:'false',BUILD_PATH:'demo-build',REACT_APP_SUPABASE_URL:'http://127.0.0.1:54321',REACT_APP_SUPABASE_PUBLISHABLE_KEY:'unused'};
for(const k of Object.keys(env))if(/^react_app_/i.test(k)&&!['REACT_APP_SUPABASE_URL','REACT_APP_SUPABASE_PUBLISHABLE_KEY'].includes(k))throw Error('Unexpected React environment variable');
const result=spawnSync(process.execPath,['node_modules/react-scripts/scripts/build.js'],{env,stdio:'inherit'});
process.exitCode=result.status??1;
