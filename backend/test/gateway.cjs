// Stands in for a Supabase address on port 54321: passes /auth/v1 and /rest/v1 on, and plays the part of Google.
// The test chooses who signs in with a cookie named who.
const http=require('http');
http.createServer((q,r)=>{
  const u=new URL(q.url,'http://x'),cors={'access-control-allow-origin':q.headers.origin||'*','access-control-allow-headers':q.headers['access-control-request-headers']||'*','access-control-allow-methods':'*','access-control-expose-headers':'*'};
  if(q.method==='OPTIONS'){r.writeHead(204,cors);return r.end()}
  if(u.pathname.startsWith('/idp/')){
    const json=o=>{r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify(o))};
    if(u.pathname.endsWith('/auth')){const who=/who=(\w+)/.exec(q.headers.cookie||'')?.[1],to=new URL(u.searchParams.get('redirect_uri'));to.searchParams.set('state',u.searchParams.get('state'));who==='cancel'?to.searchParams.set('error','access_denied'):to.searchParams.set('code',who);r.writeHead(302,{location:to.href});return r.end()}
    if(u.pathname.endsWith('/token')){let b='';q.on('data',d=>b+=d);return q.on('end',()=>json({access_token:new URLSearchParams(b).get('code'),token_type:'bearer'}))}
    const who=(q.headers.authorization||'').replace(/bearer /i,'');return json({sub:'google-'+who,email:who+'@example.com',email_verified:true,name:who});
  }
  const [,port,path]=q.url.startsWith('/auth/v1')?[0,9999,q.url.slice(8)]:q.url.startsWith('/rest/v1')?[0,3000,q.url.slice(8)]:[];
  if(!port){r.writeHead(404);return r.end()}
  const p=http.request({port,path:path||'/',method:q.method,headers:q.headers},a=>{r.writeHead(a.statusCode,{...a.headers,...cors});a.pipe(r)});p.on('error',()=>{r.writeHead(502,cors);r.end()});q.pipe(p);
}).listen(54321);
