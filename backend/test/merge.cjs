const fs=require('fs'),assert=require('assert');
const P=new Function(fs.readFileSync(__dirname+'/../../fifty-fast/progress.js','utf8')+';return Progress')();
const S=(q,x={})=>({stats:{v:1,q,lists:{},days:{},long:0,...x}});
// counts
let base=S({a:[2,1,3,3,10,0]}), A=S({a:[5,3,9,2,20,1]}), B=S({a:[4,3,8,1.5,30,0],b:[1,0,0,0,5,1]});
let c=P.merge(base,A,base); c=P.merge(c,B,base);
assert.deepEqual(c.stats.q,{a:[7,5,14,1.5,30,0],b:[1,0,0,0,5,1]});
assert(P.same(P.merge(c,c,c),c));                       // nothing new changes nothing
// streak split between devices
let r=P.merge({streak:{n:3,last:10}},{streak:{n:1,last:12},...S({}, {days:{11:500,12:400}})});
assert.deepEqual(r.streak,{n:5,last:12}); assert.equal(r.stats.long,5);
r=P.merge({streak:{n:30,last:10}},{streak:{n:2,last:20}}); assert.deepEqual(r.streak,{n:2,last:20});
r=P.merge({streak:{n:30,last:10},...S({})},{streak:{n:2,last:20}}); assert.equal(r.stats.long,30);
// best, learn, daily
r=P.merge({best:{x:5,y:9},learn:{s:9}},{best:{x:7},learn:{s:0}},{learn:{s:9}}); assert.deepEqual(r.best,{x:7,y:9}); assert.equal(r.learn.s,0);
r=P.merge({times:{all:90,caps:200}},{times:{all:80,flags:300}},{times:{all:90}}); assert.deepEqual(r.times,{all:80,caps:200,flags:300});
const D=(day,i,pts)=>({day,i,set:[1,2],got:[],done:Array(i).fill({pts})});
assert.equal(P.merge({daily:D(3,1,900)},{daily:D(3,2,1)}).daily.i,2); assert.equal(P.merge({daily:D(3,2,5)},{daily:D(4,0,0)}).daily.day,4);
// places: the later change wins, and a place taken back stays gone
const V=(cities)=>({places:{v:1,states:{},cities,airports:{}}});
r=P.merge({parks:{Zion:[1,10],Acadia:[1,30]}},{parks:{Zion:[0,20],Acadia:[0,20]}},{}); assert.deepEqual(r.parks,{Zion:[0,20],Acadia:[1,30]}); assert(P.KEYS.includes('parks'));
// players hidden on the leaderboard
r=P.merge({hidden:{a:[1,10],b:[1,30]}},{hidden:{a:[0,20],c:[1,1]}},{}); assert.deepEqual(r.hidden,{a:[0,20],b:[1,30],c:[1,1]});
r=P.merge(V({'Reno, NV':[1,10],'Austin, TX':[1,30]}),V({'Reno, NV':[0,20],'Austin, TX':[0,20],'Waco, TX':[1,5]}),V({'Reno, NV':[1,10]}));
assert.deepEqual(r.places.cities,{'Reno, NV':[0,20],'Austin, TX':[1,30],'Waco, TX':[1,5]}); assert(P.same(P.merge(r,r,r),r));
// random: 3 devices, any order, lost acknowledgements, answers during a save
let rnd=(n)=>Math.floor(Math.random()*n);
for(let t=0;t<3000;t++){let cloud=null,truth={},dev=[0,1,2].map(i=>({p:{},id:i}));
 const play=d=>{const k='k'+rnd(4),ok=rnd(2);const s=d.p.stats||(d.p.stats=S({}).stats);const o=s.q[k]||[0,0,0,0];s.q={...s.q,[k]:[o[0]+1,o[1]+ok,o[2]+ok,ok?1:o[3],++clock,ok?0:1]};const T=truth[k]||(truth[k]=[0,0]);T[0]++;T[1]+=ok;T[2]=ok?0:1};
 let clock=0;
 const sync=(d,lost)=>{const base=d.pend&&cloud?.saves[d.id]===d.pend.id?d.pend.snap:d.base;const sent=structuredClone(d.p),res=P.merge(cloud?.p,sent,base);const id=Math.random();d.base=base;d.pend={id,snap:sent};
  if(lost!==1)cloud={p:res,saves:{...cloud?.saves,[d.id]:id}}; if(lost)return; if(rnd(2))play(d); d.p=P.merge(res,d.p,sent);d.base=res;d.pend=null};
 for(let i=0;i<25;i++){const d=dev[rnd(3)];rnd(3)?play(d):sync(d,rnd(3))}
 for(const d of [...dev,...dev,...dev])sync(d,0); for(const d of dev){sync(d,0)}
 // drain in-flight plays
 rnd=()=>0; for(const d of [...dev,...dev])sync(d,0); rnd=(n)=>Math.floor(Math.random()*n);
 for(const d of dev)for(const k in truth){const q=d.p.stats.q[k];assert.deepEqual([q[0],q[1],q[5]],truth[k],JSON.stringify([t,k,q,truth[k]]))}}
console.log('merge ok');
