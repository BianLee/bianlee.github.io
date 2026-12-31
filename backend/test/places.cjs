// A full travel log on two devices of one player: joined at sign-in, then changes, a whole state taken out, and put back. ONLY=places test/account.sh PLAYWRIGHT
const {chromium}=require(process.argv[2]),assert=require('assert'),{createHmac}=require('crypto');
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),head=b64({alg:'HS256',typ:'JWT'})+'.'+b64({exp:Math.floor(Date.now()/1000)+3000,role:'anon'});
const key=head+'.'+createHmac('sha256',process.argv[3]).update(head).digest('base64url'),email=`places${Date.now()}@example.com`,errs=[];
const log=(states,cities,airports)=>{const o=a=>Object.fromEntries(a.map(x=>[x,[1,1700000000]]));return {v:1,states:o(states),cities:o(cities),airports:o(airports)}};
// The game looks for news from other devices once its last save is two minutes old. Here every opening and return comes later than that.
const LATER=()=>{if(!location.host)return;const old=()=>{const a=JSON.parse(localStorage['fifty-fast-account']||'null');if(a&&a.at)localStorage['fifty-fast-account']=JSON.stringify({...a,at:1})};old();addEventListener('online',old)};
(async()=>{
 const b=await chromium.launch();
 const dev=async(size,places)=>{const c=await b.newContext({viewport:size,serviceWorkers:'block'});await c.route('**/cloud-config.js*',r=>r.fulfill({contentType:'text/javascript',body:`window.KnowMy50Cloud={url:'http://localhost:54321',key:'${key}'};`}));
  await c.addInitScript(LATER);const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8123/fifty-fast/');await p.evaluate(l=>localStorage.setItem('fifty-fast-places',JSON.stringify(l)),places);await p.reload();await p.waitForTimeout(600);await p.click('[data-tab=places]');return p};
 const tiles=p=>p.evaluate(()=>[...document.querySelectorAll('#places-tiles b')].map(b=>b.textContent).join()),wait=(p,t)=>p.waitForFunction(t=>[...document.querySelectorAll('#places-tiles b')].map(b=>b.textContent).join()===t,t).catch(async()=>{throw Error(`${t} expected, but ${await tiles(p)}`)});
 const wake=p=>p.evaluate(()=>dispatchEvent(new Event('online')));
 const sign=async(p,up)=>{await p.click(up?'#account-places':'#login');if(!up&&await p.locator('text=I have an account').isVisible())await p.click('text=I have an account');await p.fill('#account-box [type=email]',email);await p.fill('#account-box [type=password]','a-long-password');await p.click('#account-box .go');await p.waitForSelector('#places-note:has-text("saved to your account")')};
 const a=await dev({width:390,height:760},log(['WY','MT'],['Los Angeles, CA','San Diego, CA','San Jose, CA','Reno, NV','Zzyzx, CA'],['LAX','JFK']));
 const c=await dev({width:1280,height:800},log(['UT'],['Los Angeles, CA','Miami, FL','Manchester-by-the-Sea, MA'],['MIA','LAX']));
 assert.equal(await tiles(a),'4,5,2,0');await sign(a,true);await sign(c,false);await wait(c,'7,7,3,0');await wake(a);await wait(a,'7,7,3,0');console.log('two logs joined');
 // a whole state taken out on the phone, while the computer has it open
 for(const p of [a,c])await p.click('#places-tiles [data-kind=cities]');await c.click('.log-go:has-text("California")');await a.click('.log-go:has-text("California")');await a.click('#places-drop');await wait(a,'6,3,3,0');await a.waitForTimeout(6500);
 await wake(c);await wait(c,'6,3,3,0');assert.equal(await c.textContent('#places-name'),'California');assert.equal(await c.locator('#places-cities [aria-pressed=true]').count(),0);assert(await c.isVisible('#places-been'));console.log('taken out on both');
 await a.click('#places-undo');await wait(a,'7,7,3,0');await a.waitForTimeout(6500);await wake(c);await wait(c,'7,7,3,0');console.log('put back on both');
 // both change something before either has heard from the other: the newest wins for each place
 await c.click('#places-cities .chip:has-text("Zzyzx")');await a.fill('#places-find','NYC');await a.click('#places-found button');await a.waitForTimeout(6500);await wake(a);await wake(c);await a.waitForTimeout(1500);await wake(a);await wait(a,'8,7,3,0');await wait(c,'8,7,3,0');console.log('changes on both at once');
 // national parks
 await c.click('#back');await c.click('#places-tiles [data-kind=parks]');await c.click('#places-more');await c.click('#places-rows .chip:text-is("Yosemite")');await c.click('#places-rows .chip:text-is("Virgin Islands")');await c.waitForTimeout(6500);await wake(a);await wait(a,'8,7,3,2');await a.click('#places-tiles [data-kind=parks]');await a.click('#places-rows .chip:text-is("Yosemite")');await a.waitForTimeout(6500);await wake(c);await wait(c,'8,7,3,1');console.log('parks on both');
 assert.deepEqual(errs,[]);console.log('places log ok');await b.close();
})().catch(e=>{console.error(e,errs);process.exit(1)});
