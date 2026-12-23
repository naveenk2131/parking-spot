const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../demo-build');
const types={'.webp':'image/webp','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.html':'text/html','.woff':'font/woff','.woff2':'font/woff2','.png':'image/png','.json':'application/json','.ttf':'font/ttf'};
function serve(key){
  let anon=false;
  try{anon=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString()).role==='anon'}catch{}
  if(!anon&&!/^sb_publishable_[\w-]+$/.test(key))throw Error('Missing local public key');
  if(!/^[\w.-]+$/.test(key))throw Error('Invalid public key');
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('<head>','<head><meta name="parking-demo-key" content="'+key+'">');
  if(!html.includes('parking-demo-key'))throw Error('Rebuild the demo bundle');
  return http.createServer((req,res)=>{
    if(!['127.0.0.1:3000','localhost:3000'].includes(req.headers.host)||!['GET','HEAD'].includes(req.method)){res.writeHead(403);return res.end()}
    const name=req.url.split('?')[0];
    if(!/^\/[\w./-]*$/.test(name)||name.includes('..')){res.writeHead(400);return res.end()}
    const file=path.join(root,name),ext=path.extname(file);
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    if(!ext||name==='/index.html'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}
    if(!types[ext]||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',types[ext]);fs.createReadStream(file).pipe(res);
  });
}
module.exports=serve;
