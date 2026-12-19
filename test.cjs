const assert=require('node:assert/strict');
const fs=require('node:fs');
const code=['model','engine'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n');
const {defaults,compareRuns,newWorld,completeYear,results,yearOf,rank,usesAI,skilled}=new Function(code+';return {defaults,compareRuns,newWorld,completeYear,results,yearOf,rank,usesAI,skilled}')();
const rows=[];
for(let seed=1;seed<=30;seed++){
  const [a,b,control]=[newWorld(seed),newWorld(seed),newWorld(seed)];
  assert.equal(new Set(a.people.map(p=>p.name)).size,100);
  assert.equal(results(a).users,15);
  for(let y=2027;y<=2036;y++){
    for(const [w,rate] of [[a,defaults.a],[b,defaults.b],[control,defaults.a]]){
      completeYear(w,defaults,rate);
      assert.equal(yearOf(w),y);
      assert(w.people.every(p=>(rank(p)<w.online||!usesAI(p))&&Number.isFinite(p.cash)&&p.band>=0&&p.band<=2));
    }
    assert.deepEqual(a,control);
    assert(a.people.every((p,i)=>(!usesAI(p)||usesAI(b.people[i]))&&(!skilled(p)||skilled(b.people[i]))));
  }
  for(const [w,rate] of [[a,defaults.a],[b,defaults.b]])rows.push({seed,rate,...results(w)});
}
const report=compareRuns(defaults);
for(const [i,row] of rows.entries())for(const key in row)assert.equal(report[i][key],row[key]);
for(const test of ['access','innovation','training']){
  const pairs=compareRuns({...defaults,test});
  for(let j=0;j<60;j+=2){
    const a=pairs[j],b=pairs[j+1];
    if(test==='access')assert.equal(a.users,0);
    else assert.equal(a.users,b.users);
    if(test==='training')assert.equal(b.trained,b.users);
    if(test==='innovation')assert.equal(a.innovation,0);
  }
}
console.log('Four experiments passed across 30 seeds. Equal adoption rates produced identical worlds.');
if(process.argv[2])fs.writeFileSync(process.argv[2],[Object.keys(report[0]).join(','),...report.map(r=>Object.values(r).join(','))].join('\n')+'\n');
