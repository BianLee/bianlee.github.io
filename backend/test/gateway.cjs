// Stands in for a Supabase address on port 54321: passes /auth/v1 and /rest/v1 on.
// It also takes in the sign-in emails on port 2525, and /mail?to=ADDRESS answers with the last code sent there.
const http=require('http'),mail={};
require('net').createServer(c=>{let to='',body=null,buf='';const say=t=>c.write(t+'\r\n');say('220 test');c.on('error',()=>{});c.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\r\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+2);
  if(body!==null){if(l==='.'){mail[to]=/\b(\d{6})\b/.exec(body.replace(/=\n/g,'').split(/\n\n/).slice(1).join(' '))?.[1];body=null;say('250 ok')}else body+=l+'\n';continue}
  if(/^RCPT/i.test(l))to=/<(.+?)>/.exec(l)[1].toLowerCase();if(/^DATA/i.test(l)){body='';say('354 go')}else if(/^QUIT/i.test(l)){say('221 bye');c.end()}else say('250 ok')}})}).listen(2525,'127.0.0.1');
http.createServer((q,r)=>{
  const u=new URL(q.url,'http://x'),cors={'access-control-allow-origin':q.headers.origin||'*','access-control-allow-headers':q.headers['access-control-request-headers']||'*','access-control-allow-methods':'*','access-control-expose-headers':'*'};
  if(q.method==='OPTIONS'){r.writeHead(204,cors);return r.end()}
  if(u.pathname==='/mail'){r.writeHead(200,cors);return r.end(mail[u.searchParams.get('to')]||'')}
  const [,port,path]=q.url.startsWith('/auth/v1')?[0,9999,q.url.slice(8)]:q.url.startsWith('/rest/v1')?[0,3000,q.url.slice(8)]:[];
  if(!port){r.writeHead(404);return r.end()}
  const p=http.request({port,path:path||'/',method:q.method,headers:q.headers},a=>{r.writeHead(a.statusCode,{...a.headers,...cors});a.pipe(r)});p.on('error',()=>{r.writeHead(502,cors);r.end()});q.pipe(p);
}).listen(54321);
