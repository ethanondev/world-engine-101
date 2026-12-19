const assert=require('node:assert/strict');
const fs=require('node:fs');
const code=['model','economy','engine'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n');
const api='exportCSV,units,tick,startPair,money,startingMoney,defaults,initialUsers,endYear,treatment,comparisonSteps,newWorld,completeYear,results,yearOf,avenues,streets,usesAI,skilled,share,addMarket';
const {exportCSV,units,tick,startPair,money,startingMoney,defaults,initialUsers,endYear,treatment,comparisonSteps,newWorld,completeYear,results,yearOf,avenues,streets,usesAI,skilled,share,addMarket}=new Function(code+';return {'+api+'}')();
assert.equal(defaults.a,4.17);
assert.equal(defaults.b,5.32);
assert.equal(initialUsers,3484);
assert.equal(share(1),.01);
assert.equal(endYear,2050);
const everyone=newWorld(1);
assert.equal(everyone.people.length,10000);
assert.equal(new Set(everyone.people.map(p=>p.name)).size,10000);
assert.equal(everyone.districts.length,100);
assert.equal(everyone.districts[99].people[99],everyone.people[9999]);
assert(addMarket(everyone.districts[99],avenues[0],streets[0]));
assert.equal(everyone.districts[0].sites.length,17);
completeYear(everyone,defaults,100);
assert.equal(results(everyone).users,10000);
assert.notEqual(results(everyone).trust,70);
const stable=newWorld(1);
completeYear(stable,defaults,0);
assert.equal(results(stable).users,initialUsers);
assert.equal(stable.previousTrust,.7);
const [a,b,control]=[newWorld(1),newWorld(1),newWorld(1)];
assert.equal(results(a).users,initialUsers);
for(let y=2027;y<=endYear;y++){
  for(const [w,rate] of [[a,defaults.a],[b,defaults.b],[control,defaults.a]]){
    completeYear(w,treatment(defaults,0),rate);
    assert.equal(yearOf(w),y);
    assert(w.people.every(p=>(avenues.includes(p.x)||streets.includes(p.y))&&Number.isFinite(p.cash)&&p.band>=0&&p.band<=2));
  }
  assert.deepEqual(results(a),results(control));
  for(const w of [a,b]){
    assert(Math.abs(money(w)-startingMoney)<.00001);
    assert.equal(w.people.filter(p=>p.employed).length,w.firms.reduce((n,f)=>n+f.staff,0));
    assert(w.firms.every(f=>f.cash>=-1e-7&&f.stock>=0));
  }
  assert(a.people.every((p,i)=>(!usesAI(p)||usesAI(b.people[i]))&&(!skilled(p)||skilled(b.people[i]))));
}
assert.deepEqual(a.people,control.people);
const final=results(a);
completeYear(a,defaults,defaults.a);
assert.deepEqual(results(a),final);
assert.equal(treatment({...defaults,b:2},1).name,'Slower adoption');
assert.equal(treatment({...defaults,b:defaults.a},1).name,'Matched rate');
console.log('10,000 residents, map, adoption, replay and 2050 checks passed.');
function checkBooks(w){
  assert(Math.abs(money(w)-startingMoney)<.00001);
  const b=w.budget;
  assert(Math.abs(b.tax-b.police-b.research-b.care-b.transfers)<1e-7);
  assert(w.people.every(p=>p.cash>=0&&p.pay>=0&&p.hunger>=0&&p.hunger<=100));
  for(const f of w.firms){
    assert.equal(w.people.filter(p=>p.employed&&p.job===f.id).length,f.staff);
    assert(f.stock>=0&&f.cash>=-1e-7&&f.price>0);
  }
  assert(w.districts.every(d=>d.sites.every(b=>Number.isInteger(b.stock)&&b.stock>=0&&b.stock<=12)));
}
assert.equal(everyone.districts[99].sites.length,18);
assert(!addMarket(everyone.districts[99],avenues[0],streets[0]));
assert(!addMarket(everyone.districts[0],-100,-100));
for(const limits of [{tax:0,pass:0,invest:0,boost:0},{care:100,police:0,research:0,tax:50,housing:40,pass:100,invest:20,boost:50}]){
  const w=newWorld(3),p=treatment({...defaults,...limits},0);
  for(let i=0;i<288;i++){tick(w,p,p.rate);checkBooks(w)}
}
for(const change of [{test:'adoption',b:defaults.a},{test:'access',boost:0},{test:'training',training:0},{test:'innovation',innovation:0}]){
  const policies=[0,1].map(i=>treatment({...defaults,...change},i));
  const [a,b]=startPair(8,policies);
  for(const [i,w] of [a,b].entries()){
    while(yearOf(w)<2050)completeYear(w,policies[i],policies[i].rate);
    checkBooks(w);
  }
  const {users,trained,...left}=results(a),{users:other,trained:skilledOther,...right}=results(b);
  assert.deepEqual(left,right);
  if(change.test!=='access'){assert.equal(users,other);assert.equal(trained,skilledOther)}
}
console.log('Budget, cash, staff, inventory, extreme settings and four null comparisons passed.');
assert.equal(a.jobHistory.at(-1),110);
assert.equal(10000-a.paidWorkers,178);
assert(Object.keys(results(a)).every(k=>units[k]));
for(const settings of [{search:0},{vacancies:0}]){
  const policies=[0,1].map(i=>treatment({...defaults,joblessStart:5.25,separation:0,...settings},i));
  const cities=startPair(4,policies);
  assert.deepEqual(cities[0].people.map(p=>p.employed),cities[1].people.map(p=>p.employed));
  for(const w of cities){
    assert.equal(results(w).unemployed,525);
    tick(w,policies[0],0);
    checkBooks(w);
    assert.equal(results(w).unemployed,525);
  }
}
const all=[];
const tests=process.argv.includes('--all')?['adoption','access','training','innovation']:['adoption'];
if(process.argv[2])for(const test of tests){
  const pairs=[...comparisonSteps({...defaults,test})].filter(Boolean);
  assert.equal(pairs.length,60);
  for(let j=0;j<60;j+=2){
    const a=pairs[j],b=pairs[j+1];
    assert.equal(a.population,10000);
    assert.equal(a.seed,b.seed);
    if(test==='access')assert.equal(a.users,0);
    else if(test==='adoption')assert(a.users<=b.users);
    else assert.equal(a.users,b.users);
    if(test==='training')assert.equal(b.trained,b.users);
    if(test==='innovation')assert.equal(a.innovation,0);
  }
  for(const row of pairs){
    const alternate=row.scenario==='B';
    const noAI=row.test==='access'&&!alternate;
    assert.equal(row.initialUsers,noAI?0:3484);
    assert.equal(row.rate,noAI?0:alternate&&test==='adoption'?5.32:4.17);
    assert.ok(row.city.length>2);
    assert(Object.values(row).every(v=>typeof v==='string'||Number.isFinite(v)));
  }
  all.push(...pairs);
  console.log(test,'passed across 30 pairs.');
}
if(all.length){
  for(const key in final)assert.equal(all[0][key],final[key]);
  if(process.argv[2]!=='--all')fs.writeFileSync(process.argv[2],exportCSV(all));
}
