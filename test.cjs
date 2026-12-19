const assert=require('node:assert/strict');
const fs=require('node:fs');
const code=['model','engine'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n');
const {defaults,initialUsers,endYear,treatment,compareRuns,newWorld,completeYear,results,yearOf,avenues,streets,usesAI,skilled}=new Function(code+';return {defaults,initialUsers,endYear,treatment,compareRuns,newWorld,completeYear,results,yearOf,avenues,streets,usesAI,skilled}')();
assert.equal(defaults.a,4.17);
assert.equal(defaults.b,5.32);
assert.equal(initialUsers,35);
assert.equal(endYear,2050);
const everyone=newWorld(1);
completeYear(everyone,defaults,100);
assert.equal(results(everyone).users,100);
assert.notEqual(results(everyone).trust,70);
const stable=newWorld(1);
completeYear(stable,defaults,0);
assert.equal(results(stable).users,35);
assert.equal(stable.previousTrust,.7);
const rows=[];
for(let seed=1;seed<=30;seed++){
  const [a,b,control]=[newWorld(seed),newWorld(seed),newWorld(seed)];
  assert.equal(new Set(a.people.map(p=>p.name)).size,100);
  assert.equal(results(a).users,initialUsers);
  for(let y=2027;y<=endYear;y++){
    for(const [w,rate] of [[a,defaults.a],[b,defaults.b],[control,defaults.a]]){
      completeYear(w,treatment(defaults,0),rate);
      assert.equal(yearOf(w),y);
      assert(w.people.every(p=>(avenues.includes(p.x)||streets.includes(p.y))&&Number.isFinite(p.cash)&&p.band>=0&&p.band<=2));
    }
    assert.deepEqual(a,control);
    assert.equal(a.trust,b.trust);
    assert(a.people.every((p,i)=>(!usesAI(p)||usesAI(b.people[i]))&&(!skilled(p)||skilled(b.people[i]))));
  }
  const final=structuredClone(a);
  completeYear(a,defaults,defaults.a);
  assert.deepEqual(a,final);
  for(const [w,rate] of [[a,defaults.a],[b,defaults.b]])rows.push({seed,rate,...results(w)});
}
const report=compareRuns(defaults);
for(const [i,row] of rows.entries())for(const key in row)assert.equal(report[i][key],row[key]);
const all=report.slice();
for(const test of ['access','training','innovation']){
  const pairs=compareRuns({...defaults,test});
  all.push(...pairs);
  for(let j=0;j<60;j+=2){
    const a=pairs[j],b=pairs[j+1];
    if(test==='access')assert.equal(a.users,0);
    else assert.equal(a.users,b.users);
    if(test==='training')assert.equal(b.trained,b.users);
    if(test==='innovation')assert.equal(a.innovation,0);
  }
}
for(const row of all){
  const alternate=row.scenario==='B';
  const noAI=row.test==='access'&&!alternate;
  assert.equal(row.initialUsers,noAI?0:35);
  assert.equal(row.rate,noAI?0:alternate&&row.test==='adoption'?5.32:4.17);
  assert.ok(row.city.length>2);
}
assert.equal(treatment({...defaults,b:2},1).name,'Slower adoption');
assert.equal(treatment({...defaults,b:defaults.a},1).name,'Matched rate');
console.log('Four experiments passed across 30 seeds. Equal adoption rates produced identical worlds.');
const exportRows=process.argv.includes('--all')?all:report;
if(process.argv[2]&&process.argv[2]!=='--all')fs.writeFileSync(process.argv[2],[Object.keys(report[0]).join(','),...exportRows.map(r=>Object.values(r).join(','))].join('\n')+'\n');
