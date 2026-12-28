const {chromium}=require(process.argv[2]),assert=require('assert');const U='http://localhost:8123/fifty-fast/';
const CFG=`window.FiftyFastFirebase={apiKey:'demo',authDomain:'demo-fifty.firebaseapp.com',projectId:'demo-fifty',appId:'x',emulators:{auth:'http://127.0.0.1:9099',db:['127.0.0.1',8085]}};
const w=localStorage.testWho;window.FiftyFastApp={signIn:async()=>({idToken:JSON.stringify({sub:localStorage.testWho,email:localStorage.testWho+'@example.com',email_verified:true})})};`;
const errs=[];
(async()=>{
 const b=await chromium.launch();;
 const dev=async(who,o={})=>{const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',...o});await c.addInitScript(w=>{localStorage.testWho??=w},who);
  await c.route('**/firebase-config.js*',r=>r.fulfill({contentType:'text/javascript',body:CFG}));const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));await p.goto(U);return p};
 const get=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem('fifty-fast-'+k)),k);
 const seed=(p,o)=>p.evaluate(o=>{for(const k in o)localStorage.setItem('fifty-fast-'+k,JSON.stringify(o[k]))},o);
 const stats=async p=>{if(await p.locator('#back').isVisible())await p.click('#back');await p.click('#stats-open')};
 const signin=async p=>{await p.click('#account button:has-text("Sign in to save")');await p.click('#account-box .go:has-text("Continue")');await p.waitForFunction(()=>!document.querySelector('#account-box').open);await saved(p)};
 const saved=p=>p.waitForSelector('text=Your progress is saved');
 const id=Date.now(),ann='ann'+id,bob='bob'+id;
 const today=await (await dev(ann)).evaluate(()=>+document.querySelector('#step').textContent.replace(/\D/g,''));
 const st=(q,days={})=>({v:1,q,lists:{},days,long:0});
 // landing has no sign-in
 const a=await dev(ann); assert.equal(await a.locator('#home, #modes').filter({hasText:/sign in|save your/i}).count(),0); assert(!await a.locator('#account').isVisible());
 await seed(a,{stats:st({'x|y':[5,3,9,2,100,1]},{[today]:4000}),streak:{n:1,last:today},best:{quick:500}});
 await stats(a); await a.screenshot({path:'/tmp/out.png',fullPage:true});
 await a.click('#account button'); await a.waitForSelector('.go:has-text("Continue")'); await a.screenshot({path:'/tmp/box.png'}); await a.click('text=Not now');
 await signin(a); await a.screenshot({path:'/tmp/in.png',fullPage:true});
 // second device, its own progress
 const c=await dev(ann); await seed(c,{stats:st({'x|y':[2,2,4,1.5,50,0]},{[today-1]:3000}),streak:{n:4,last:today-1},best:{quick:900}});
 await stats(c); await signin(c);
 assert.deepEqual((await get(c,'stats')).q['x|y'],[7,5,13,1.5,100,1]); assert.deepEqual(await get(c,'streak'),{n:5,last:today}); assert.equal((await get(c,'best')).quick,900);
 await a.reload(); await a.waitForFunction(()=>JSON.parse(localStorage['fifty-fast-streak']).n===5); assert.match(await a.textContent('#score'),/5-day/); console.log('two devices ok');
 // places: logged on one device, shown on another, taken back there, gone from both
 if(await a.locator('#back').isVisible())await a.click('#back'); await a.click('#places-open'); assert(!await a.locator('#account-places').isVisible()); await a.click('#places-states .chip:has-text("Nevada")'); await a.waitForTimeout(6500);
 await c.reload(); await c.click('#places-open'); await c.waitForSelector('#places-states .chip[aria-pressed=true]:has-text("Nevada")'); await c.waitForTimeout(1200);
 await c.click('#places-states .chip:has-text("Nevada")'); await c.waitForTimeout(6500);
 await a.evaluate(()=>dispatchEvent(new Event('online'))); await a.waitForSelector('#places-states .chip[aria-pressed=false]:has-text("Nevada")'); assert.match(await a.textContent('#places-note'),/saved to your account/); await a.click('#back'); await c.click('#back'); console.log('places ok');
 // lost acknowledgement
 await a.waitForTimeout(500);
 await a.evaluate(()=>{const s=JSON.parse(localStorage['fifty-fast-stats']);s.q['x|y'][0]++;s.q['x|y'][1]++;s.q['x|y'][4]=200;localStorage['fifty-fast-stats']=JSON.stringify(s)});
 let lost=0; await a.route('**/documents:commit*',async r=>{ if(lost++<1){await r.fetch();await r.abort();} else r.continue()});
 await a.evaluate(()=>dispatchEvent(new Event('online'))); await a.waitForTimeout(6000);
 await a.reload(); await a.waitForTimeout(2000); assert(lost>=1); assert.equal((await get(a,'stats')).q['x|y'][0],8);
 await c.reload(); await c.waitForTimeout(2000); assert.equal((await get(c,'stats')).q['x|y'][0],8); console.log('lost reply ok',lost);
 // offline play then back
 await c.context().setOffline(true); await c.click('#daily').catch(()=>{}); await c.waitForTimeout(300); if(await c.locator('#ask').isVisible())await c.click('#back');
 await c.click('#mode-quick'); for(let i=0;i<40&&!await c.locator('#end').isVisible();i++){await c.click('#skip').catch(()=>{});await c.waitForTimeout(60)} assert(await c.locator('#end').isVisible());
 const n=Object.keys((await get(c,'stats')).q).length; assert(n>1); await c.waitForTimeout(2500); await c.context().setOffline(false); await c.waitForTimeout(3000);
 await a.reload(); await a.waitForTimeout(2000); assert.equal(Object.keys((await get(a,'stats')).q).length,n); console.log('offline ok',n);
 // someone else on the same computer
 await stats(a); await a.click('text=Sign out'); await a.waitForSelector('text=Sign in to save'); await a.evaluate(w=>{localStorage.testWho=w},bob); await signin2(a);
 async function signin2(p){await p.click('#account button:has-text("Sign in to save")');await p.click('#account-box .go:has-text("Continue")');await p.waitForFunction(()=>!document.querySelector('#account-box').open);await p.waitForTimeout(1500)}
 assert.equal((await get(a,'stats'))?.q?.['x|y'],undefined); assert(await a.locator('#stats-top').isVisible());
 await stats(a); await a.click('text=Sign out'); await a.waitForSelector('text=Sign in to save'); await a.evaluate(w=>{localStorage.testWho=w},ann); await signin2(a);
 assert.equal((await get(a,'stats')).q['x|y'][0],8); console.log('two people ok');
 // rules: bob can't read ann; stale create refused
 const uid=(await get(a,'account')).uid;
 const tok=async(sub)=>(await (await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postBody:'providerId=google.com&id_token='+encodeURIComponent(JSON.stringify({sub,email:sub+'@example.com',email_verified:true})),requestUri:'http://localhost',returnSecureToken:true})})).json());
 const D='http://127.0.0.1:8085/v1/projects/demo-fifty/databases/(default)/documents/';
 const B=await tok(bob),A=await tok(ann); assert.equal(A.localId,uid);
 const go=async(path,t,o={})=>(await fetch(D+path,{...o,headers:{...(t?{authorization:'Bearer '+t}:{}),'content-type':'application/json'}})).status;
 const body=JSON.stringify({fields:{data:{stringValue:'{}'}}});
 assert.equal(await go('players/'+uid,A.idToken),200); assert.equal(await go('players/'+uid,B.idToken),403); assert.equal(await go('players/'+uid,''),403); assert.equal(await go('players',B.idToken),403);
 for(const m of ['PATCH','DELETE']) assert.equal(await go('players/'+uid,B.idToken,{method:m,body:m==='PATCH'?body:undefined}),403);
 assert.equal(await go('other/x',A.idToken,{method:'PATCH',body}),403); assert.equal(await go('players/'+uid,A.idToken,{method:'PATCH',body}),403);
 const commit=async(id,t,data)=>(await fetch(D.slice(0,-1)+':commit',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify({writes:[{update:{name:`projects/demo-fifty/databases/(default)/documents/players/${id}`,fields:{data:{stringValue:data}}},updateTransforms:[{fieldPath:'saved',setToServerValue:'REQUEST_TIME'}]}]})})).status;
 const N=await tok('new'+id); const old=N.idToken.split('.'),pl=JSON.parse(Buffer.from(old[1],'base64url'));pl.auth_time-=3600; const stale=[old[0],Buffer.from(JSON.stringify(pl)).toString('base64url'),''].join('.');
 assert.equal(await commit(N.localId,stale,'{}'),403); assert.equal(await commit(N.localId,N.idToken,'x'.repeat(900001)),403); assert.equal(await commit(N.localId,N.idToken,'{}'),200); assert.equal(await commit(N.localId,stale,'{}'),200); console.log('rules ok');
 // delete on a, c finds out, keeps progress
 await stats(a); await a.click('text=Delete account'); await a.waitForSelector('#account-box .go:has-text("Delete")'); await a.screenshot({path:'/tmp/del.png'}); await a.click('#account-box .go:has-text("Delete")'); await a.waitForSelector('text=Your account is deleted');
 assert.equal(await go('players/'+uid,'owner'),404); assert.equal((await get(a,'stats')).q['x|y'][0],8); assert.equal(await get(a,'account'),null);
 await c.reload(); await c.waitForTimeout(2500);  assert.equal((await get(c,'stats')).q['x|y'][0],8);
 await stats(c); await signin(c); assert.equal((await get(c,'stats')).q['x|y'][0],8); assert.equal(await go('players/'+uid,'owner'),404); console.log('delete ok');
 // offer after the daily game only
 const d=await dev('d'+id); await d.click('#daily'); for(let i=0;i<60&&!await d.locator('#end').isVisible();i++){await d.click('#skip').catch(()=>{});await d.waitForTimeout(60)} assert(await d.locator('#account-offer').isVisible()); await d.screenshot({path:'/tmp/end.png'});
 await d.click('#again'); for(let i=0;i<60&&!await d.locator('#end').isVisible();i++){await d.click('#skip').catch(()=>{});await d.waitForTimeout(60)} assert(!await d.locator('#account-offer').isVisible());
 console.log('errors',[...new Set(errs)]); await b.close();
})().catch(e=>{console.error(e,errs);process.exit(1)});
