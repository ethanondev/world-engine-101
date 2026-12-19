const assert=require('node:assert/strict');
const fs=require('node:fs');
const code=['history','population','model','engine'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n');
const {atYear,newWorld,initialPolicy,years,completeYear,trial,results,plant,yearOf}=new Function(code+';return {atYear,newWorld,initialPolicy,years,completeYear,trial,results,plant,yearOf}')();
assert.equal(years.length-years.indexOf(1800),301);
const fresh=newWorld();assert.equal(fresh.people.length,100);assert.ok(plant(fresh,350,260));assert.ok(!plant(fresh,350,260));
assert.equal(fresh.people[0].name,'Alex Reed');
assert.equal(new Set(fresh.people.map(p=>p.name.split(' ')[0])).size,100);
const base=atYear(2026);
console.log('Starting conditions',base.people.filter(p=>p.hunger>75).length,base.people.filter(p=>p.sick).length,base.level,base.people.map(p=>p.meals).sort((a,b)=>a-b).slice(0,2));
const records=[];
for(let seed=1;seed<=30;seed++){
 const arms=[trial(base,seed),trial(base,seed)];
 assert.deepEqual(arms[0].people,arms[1].people);
 assert.equal(results(arms[0]).cases,10);
 for(const [j,w] of arms.entries()){
   const p={...initialPolicy,care:j?50:10};
   for(let y=0;y<10;y++)completeYear(w,p);
   assert.equal(yearOf(w),2036);
   assert.ok(w.people.every(p=>Number.isFinite(p.cash)&&p.hunger<=100&&p.meals>0&&p.band>=0&&p.band<=2));
   assert.ok(w.sites.every(b=>b.stock>=0&&b.stock<=12));
   records.push({seed,health:p.care,...results(w)});
 }
}
assert.equal(yearOf(base),2026);
console.log(records.slice(0,4));
for(const metric of ['cases','sickMonths','goods','hungryMonths']){
 const columns=[10,50].map(arm=>records.filter(r=>r.health===arm).map(r=>r[metric]));
 const diff=columns[1].map((x,i)=>x-columns[0][i]);
 console.log(metric,columns.map(col=>col.reduce((a,b)=>a+b)/30),Math.min(...diff),Math.max(...diff),diff.filter(x=>x<0).length);
}
if(process.argv[2])fs.writeFileSync(process.argv[2],[Object.keys(records[0]).join(','),...records.map(r=>Object.values(r).join(','))].join('\n')+'\n');
