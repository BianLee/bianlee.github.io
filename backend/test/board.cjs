// The leaderboard: names, points, ties, long lists, and what other players can't get at. Run by account.sh, on the same servers.
const {chromium}=require(process.argv[2]),assert=require('assert'),{execFileSync}=require('child_process');const U='http://localhost:8123/fifty-fast/',C='http://localhost:54321';
const S=process.argv[3],{createHmac}=require('crypto'),b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt=o=>{const h=b64({alg:'HS256',typ:'JWT'})+'.'+b64({exp:Math.floor(Date.now()/1000)+3000,...o});return h+'.'+createHmac('sha256',S).update(h).digest('base64url')},ANON=jwt({role:'anon'});
const sql=q=>execFileSync('psql',['-qXAt','-v','ON_ERROR_STOP=1','-h','127.0.0.1','-p','55432','-U','postgres','-c',q]).toString().trim();
const as=id=>jwt({role:'authenticated',aud:'authenticated',sub:id});
const go=async(path,t,body,method=body?'POST':'GET')=>{const r=await fetch(C+'/rest/v1/'+path,{method,body:body&&JSON.stringify(body),headers:{apikey:ANON,authorization:'Bearer '+(t||ANON),'content-type':'application/json'}});return [r.status,await r.json().catch(()=>null)]};
const board=(t,o={})=>go('rpc/leaderboard',t,o).then(r=>r[1]),name=(t,n)=>go('rpc/set_name',t,{name:n}).then(r=>r[1]);
const save=(id,t,days)=>go('progress',t,{player:id,data:{v:1,progress:{stats:{days},places:{secret:1}}}});
(async()=>{
 const today=+sql("select (now() at time zone 'utc')::date - date '2026-12-26'"),ids=[1,2,3].map(n=>`10000000-0000-4000-8000-00000000000${n}`),[A,B,D]=ids.map(as);
 sql(`insert into auth.users(id,email) values ${ids.map((i,n)=>`('${i}','secret${n}@example.com')`)}`);
 // points: impossible days and scores are dropped, and nothing odd stops a save
 assert.equal((await save(ids[0],A,{1:9000,[today]:5000,[today+1]:100,[today+2]:9000,'-3':5,x:7,99999999999:1,2.5:4}))[0],201);
 assert.equal((await save(ids[1],B,{1:10001,[today]:-5,3:'9',4:null,2:1e300}))[0],201); assert.equal((await save(ids[2],D,[1,2]))[0],201);
 assert.equal(sql(`select string_agg(day||':'||points,',' order by day) from public.scores where player='${ids[0]}'`),`1:9000,${today}:5000,${today+1}:100`); assert.equal(sql(`select count(*) from public.scores where player in ('${ids[1]}','${ids[2]}')`),'0');
 // names
 assert.deepEqual(await board(''),[]);
 assert.equal(await name(A,'  Ann   Lee '),'ok'); assert.equal(await name(B,'ann lee'),'taken'); assert.equal(await name(B,'José'),'ok');
 for(const n of ['a','x'.repeat(21),'a@b.com','<b>hi</b>','--','a\u202eb','😀😀'])assert.equal(await name(D,n),'invalid',n); for(const n of ['sh1t head','KnowMy50','F u c k'])assert.equal(await name(D,n),'refused',n);
 for(const n of ['Dickinson','Cockburn','Scunthorper'.slice(0,3)+'x'])assert.equal(await name(D,n),'ok',n); assert.equal(await name(D,''),'ok');
 // what others see
 const all=await board(''); assert.deepEqual(all.map(r=>[r.place,r.name,r.points,r.games,r.you]),[[1,'Ann Lee',14100,3,false],[2,'José',0,0,false]]); assert.deepEqual(Object.keys(all[0]).sort(),['games','line','name','place','points','you']);
 assert.deepEqual((await board(A,{day:today})).map(r=>[r.name,r.points,r.you]),[['Ann Lee',5000,true]]);
 for(const [t,who] of [['','nobody'],[B,'another player']]){for(const p of ['scores','progress?player=eq.'+ids[0],'players?player=eq.'+ids[0]]){const [s,j]=await go(p,t);assert(s>=400||j.length===0,who+' read '+p)}}
 assert.equal((await go('scores',A,{player:ids[0],day:2,points:1}))[0],403); assert.equal((await go('players',D,{player:ids[2],name:'Sneaky'}))[0],403); assert.equal((await go('players?player=eq.'+ids[0],A,{name:'x'},'PATCH'))[0],403); assert.equal((await go('rpc/set_name','',{name:'Nobody'}))[0],401);
 assert.deepEqual((await go('players',A))[1].map(r=>r.name),['Ann Lee']); console.log('names, points and privacy ok');
 // in the browser: 130 players, two of them equal
 sql(`with u as (insert into auth.users(id,email) select gen_random_uuid(),'bot'||n||'@example.com' from generate_series(1,130) n returning id,email), p as (insert into public.players select id,'Player '||substr(email,4,length(email)-15) from u) insert into public.scores select id,1,least(9999,10000-substr(email,4,length(email)-15)::int/2*2) from u`);
 const b=await chromium.launch(),errs=[],CFG=`window.KnowMy50Cloud={url:'${C}',key:'${ANON}'};`;
 const dev=async(w,h,dark,url=U)=>{const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'});await c.route('**/cloud-config.js*',r=>r.fulfill({contentType:'text/javascript',body:CFG}));const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));if(dark)await p.addInitScript(()=>localStorage.setItem('fifty-fast-theme','"dark"'));await p.goto(url,{waitUntil:'networkidle'});return p};
 const flat=async(p,n)=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(w>0)errs.push(n+' is wider by '+w);await p.waitForTimeout(150);await p.screenshot({path:`/tmp/board-${n}.png`})};
 const lines=p=>p.locator('#board-rows tr').count(),show=async p=>{await p.click('[data-tab=stats]');await p.click('[data-show=board]');await p.waitForSelector('#board-rows tr')};
 await Promise.all([[393,760],[320,568],[1280,800],[740,360]].map(async([w,h])=>{
  const p=await dev(w,h,w===320); await show(p); await flat(p,w+'-out'); assert.equal(await lines(p),100); assert(!await p.locator('#map').isVisible()); assert(!await p.locator('#stats-first').isVisible());
  await p.click('#board-more'); await p.waitForFunction(()=>document.querySelectorAll('#board-rows tr').length===132); assert(!await p.locator('#board-more').isVisible());
  await p.click('[data-show=you]'); assert(await p.locator('#stats-first').isVisible()&&!await p.locator('#stats-board').isVisible()); await flat(p,w+'-you'); await p.click('[data-show=board]');
  // a name chosen while signing up, that someone else has
  const mail=`w${w}@example.com`; await p.evaluate(d=>localStorage.setItem('fifty-fast-stats',JSON.stringify({v:1,q:{'x|y':[2,2,4,2,1,0]},lists:{},days:{[d]:4321},long:1})),today); await p.click('#board-join .go');
  await p.fill('#account-box [type=email]',mail); await p.fill('#account-box [type=password]','pass-word-1'); await p.fill('#account-box [name=nickname]','ANN LEE'); await flat(p,w+'-signup'); await p.click('#account-box .go'); await p.waitForSelector('text=already has that name'); await flat(p,w+'-taken'); await p.click('#account-box button:text-is("Close")');
  await p.waitForSelector('#board-join input'); await flat(p,w+'-join'); await p.fill('#board-join input','q'); await p.click('#board-join .go'); await p.waitForSelector('text=Use 2 to 20'); await p.fill('#board-join input','Width '+w); await p.click('#board-join .go');
  await p.waitForSelector('#board-rows .you'); assert.match(await p.textContent('#board-rows .you'),new RegExp(`Width ${w} \\(you\\)14,321`)); assert.equal(await lines(p),101); await p.locator('#board-rows .you').scrollIntoViewIfNeeded(); await flat(p,w+'-in');
  await p.click('[data-span=today]'); await p.waitForFunction(()=>document.querySelectorAll('#board-rows tr').length<10); await flat(p,w+'-today');
  await p.click('text=Change name'); await p.fill('#board-me input','New '+w); await p.click('#board-me .go'); await p.waitForSelector(`#board-rows .you:has-text("New ${w}")`); await p.click('text=Change name'); await flat(p,w+'-change'); await p.click('text=Cancel'); assert(await p.locator('text=Change name').isVisible());
  // reopening keeps the leaderboard, and leaving takes the name off
  await p.click('[data-tab=home]'); await p.click('[data-tab=stats]'); await p.waitForSelector('#board-rows .you'); await p.click('text=Change name'); await p.click('text=Leave the leaderboard'); await p.waitForSelector('#board-join input'); assert.equal(await p.locator('#board-rows .you').count(),0);
  await p.context().setOffline(true); await p.click('[data-span=all]'); await p.waitForFunction(()=>document.querySelectorAll('#board-rows tr').length===100);
  await p.evaluate(()=>{const n=Date.now;Date.now=()=>n()+60e3}); await p.click('[data-show=you]'); await p.click('[data-show=board]'); await p.waitForSelector('text=This may be out of date'); assert.equal(await lines(p),100); await p.context().setOffline(false);
  await p.click('#login'); await p.click('text=Sign out'); await p.waitForSelector('#board-join:has-text("Make an account")'); assert(!/"you":true|"who":"\w/.test(await p.evaluate(()=>localStorage['fifty-fast-board']||'')));
 }));
 // how long the leaderboard takes to show, when every trip to the server takes 400 ms (300 to 750 on the real one)
 const slow=n=>fetch(C+'/wait/'+n),times={},open=async(p,rest)=>{await p.click('[data-tab=stats]');await p.waitForTimeout(rest);return p.evaluate(async()=>{const t=performance.now();document.querySelector('[data-show=board]').click();while(!document.querySelector('#board-rows tr'))await new Promise(requestAnimationFrame);return Math.round(performance.now()-t)})};
 for(const [from,url] of Object.entries({now:U,...(process.env.OLD&&{before:process.env.OLD})})){
  const q=await dev(393,760,false,url),t=times[from]={}; await q.click('#login'); await q.click('#account-box .other'); await q.fill('#account-box [type=email]',from+'-slow@example.com'); await q.fill('#account-box [type=password]','pass-word-1'); await q.fill('#account-box [name=nickname]','Slow '+from); await q.click('#account-box .go'); await q.waitForFunction(()=>!document.querySelector('#account-box').open); await q.waitForTimeout(500);
  await slow(400); const o=await dev(393,760,false,url); t['signed out, first visit']=await open(o,1000);
  await q.evaluate(()=>localStorage.removeItem('fifty-fast-board')); await q.goto('about:blank'); await q.goto(url,{waitUntil:'networkidle'}); t['signed in, first time']=await open(q,1000);
  await q.goto('about:blank'); await q.goto(url,{waitUntil:'commit'}); t['signed in, straight away']=await open(q,0);
  // a game just played shows up by itself
  await q.waitForTimeout(3000); await q.evaluate(()=>{const s=JSON.parse(localStorage['fifty-fast-stats']||'{"v":1,"q":{},"lists":{},"days":{},"long":0}');s.days[1]=(s.days[1]||0)+77;localStorage['fifty-fast-stats']=JSON.stringify(s)}); await q.click('[data-tab=home]'); await q.click('[data-tab=stats]'); await q.waitForSelector('#board-rows .you:has-text("77")'); await slow(0);
 }
 console.log(times); for(const [k,ms] of Object.entries(times.now))assert(ms<100,k+' took '+ms);
 sql(`delete from auth.users where id='${ids[0]}'`); assert(!(await board('')).some(r=>r.name==='Ann Lee')); console.log('leaderboard page ok; errors',errs); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
