// Stands in for a Supabase address on port 54321: passes /auth/v1 and /rest/v1 on. GET /wait/300 makes every later answer 300 ms late, like a slow connection.
const http=require('http');
let wait=0;
http.createServer(async(q,r)=>{
  if(q.url.startsWith('/wait/')){wait=+q.url.slice(6);return r.end()}
  if(wait)await new Promise(k=>setTimeout(k,wait));
  const u=new URL(q.url,'http://x'),cors={'access-control-allow-origin':q.headers.origin||'*','access-control-allow-headers':q.headers['access-control-request-headers']||'*','access-control-allow-methods':'*','access-control-expose-headers':'*'};
  if(q.method==='OPTIONS'){r.writeHead(204,cors);return r.end()}
  const [,port,path]=q.url.startsWith('/auth/v1')?[0,9999,q.url.slice(8)]:q.url.startsWith('/rest/v1')?[0,3000,q.url.slice(8)]:[];
  if(!port){r.writeHead(404);return r.end()}
  const p=http.request({port,path:path||'/',method:q.method,headers:q.headers},a=>{r.writeHead(a.statusCode,{...a.headers,...cors});a.pipe(r)});p.on('error',()=>{r.writeHead(502,cors);r.end()});q.pipe(p);
}).listen(54321);
