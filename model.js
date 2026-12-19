// One figure is one percentage point. Interpolate only between dated estimates.
function historicalShare(metric,year) {
  const rows=shares[metric];
  if(year<rows[0][0] || year>rows.at(-1)[0])return null;
  const i=rows.findIndex(([t])=>t>=year);
  const [end,b]=rows[i];
  if(year===end)return {percent:b,source:'Estimate'};
  const [start,a]=rows[i-1];
  return {percent:a+(b-a)*(year-start)/(end-start),source:'Interpolated'};
}

// Largest remainders keep all mutually exclusive counts summing to 100.
function apportion(values) {
  const sum=values.reduce((a,b)=>a+b,0);
  const shares=values.map(v=>v*100/sum);
  const counts=shares.map(Math.floor);
  const order=shares.map((v,i)=>i).sort((a,b)=>(shares[b]-counts[b])-(shares[a]-counts[a]));
  const rest=100-counts.reduce((a,b)=>a+b,0);
  for(let i=0;i<rest;i++)counts[order[i]]++;
  return counts;
}

// These bundles are our assumptions, not company forecasts.
// 7.7% roughly matches the gap closed from 2025 to 2026 (2 of 26 points).
const presets = [
  {name:'Slow diffusion', gap:3, diffusion:3, uptake:25, start:2034},
  {name:'Steady adoption', gap:7.7, diffusion:8, uptake:60, start:2030},
  {name:'Fast diffusion', gap:12, diffusion:15, uptake:90, start:2028}
];
function connected(year, gap) {
  return 1 - 0.24 * (1 - gap / 100) ** (year - 2026);
}
// Active AI use is hypothetical. No global all-ages baseline was observed here.
function technology(year,gap,start,initial,diffusion) {
  const online=connected(year,gap);
  const active=1-(1-initial/100)*(1-diffusion/100)**Math.max(0,year-start+1);
  return [online*active,online*(1-active),1-online];
}

// US nonfarm business output per hour, 2026 = 100. Stop at the study's decade.
function productivity(year, start, uptake, boost) {
  let index = 100;
  for (let t = 2027; t <= Math.min(year, 2036); t++) {
    const extra = t >= start ? boost * uptake / 100 : 0;
    index *= 1 + (1.5 + extra) / 100;
  }
  return index;
}

// Year 1 BCE is followed by 1 CE. Short turns also land on story dates.
function timeline() {
  const years = new Set([...chapters.map(c => c.year),1347]);
  for(const [first, last, step] of [
    [-298000,-10000,10000],[-10000,-4000,1000],[-4000,0,100],
    [1,1400,100],[1400,1800,10],[1800,2101,1]
  ]) {
    for(let y=first;y<last;y+=step) years.add(y);
  }
  return [...years].sort((a,b)=>a-b);
}
const years=timeline();
const periods=years.slice(1).map((year,i)=>year-years[i]-(years[i]<0&&year>0?1:0));
