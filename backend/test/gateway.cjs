// Stands in for a Supabase address on port 54321: passes /auth/v1 and /rest/v1 on.
const http=require('http');
http.createServer((q,r)=>{
  const u=new URL(q.url,'http://x'),cors={'access-control-allow-origin':q.headers.origin||'*','access-control-allow-headers':q.headers['access-control-request-headers']||'*','access-control-allow-methods':'*','access-control-expose-headers':'*'};
  if(q.method==='OPTIONS'){r.writeHead(204,cors);return r.end()}
  const [,port,path]=q.url.startsWith('/auth/v1')?[0,9999,q.url.slice(8)]:q.url.startsWith('/rest/v1')?[0,3000,q.url.slice(8)]:[];
  if(!port){r.writeHead(404);return r.end()}
  const p=http.request({port,path:path||'/',method:q.method,headers:q.headers},a=>{r.writeHead(a.statusCode,{...a.headers,...cors});a.pipe(r)});p.on('error',()=>{r.writeHead(502,cors);r.end()});q.pipe(p);
}).listen(54321);
