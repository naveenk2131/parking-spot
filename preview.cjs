// Serve the compiled app on loopback. Only files inside build/ are public.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const types={'.css':'text/css','.woff2':'font/woff2','.woff':'font/woff','.svg':'image/svg+xml','.webp':'image/webp','.js':'application/javascript','.png':'image/png','.html':'text/html','.json':'application/json'};
const root=path.join(__dirname,'build');
const port=4173;
const server=http.createServer((req,res)=>{
 const p=req.url.split('?')[0];
 if(!['GET','HEAD'].includes(req.method)||req.headers.host!=='127.0.0.1:'+port||!/^\/[\w./-]*$/.test(p)||p.includes('..')){res.writeHead(403);return res.end()}
 const name=path.extname(p)?p:'/index.html';
 const file=path.join(root,name),type=types[path.extname(name)];
 if(!type||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});
 fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
});
server.on('error',err=>{console.error(err.message);process.exitCode=1});
server.listen(port,'127.0.0.1',()=>{
 console.log('ParkingSpot • http://127.0.0.1:4173/ • Hosted account settings apply. Press Ctrl+C to stop.');
 if(process.platform==='win32')require('node:child_process').spawn('explorer.exe',['http://127.0.0.1:4173/']).on('error',()=>console.log('Open the address above.'));
});
