// The plots use the selected city's monthly boundaries, including the initial state.
function trend(id,data,format){
  const chart=el(id);
  const lo=Math.min(...data),hi=Math.max(...data);
  const x=i=>3+234*i/Math.max(1,data.length-1);
  const y=v=>hi===lo?23:43-40*(v-lo)/(hi-lo);
  chart.querySelector('polyline').setAttribute('points',data.map((v,i)=>x(i)+','+y(v)).join(' '));
  const end=chart.querySelector('circle');
  end.setAttribute('cx',x(data.length-1));end.setAttribute('cy',y(data.at(-1)));
  put(id+'Now',format(data.at(-1)));
  put(id+'Range',format(lo)+' – '+format(hi));
}
function economyView(w){
  put('marketTitle',policies[arm].name+' · '+months[w.phase]+' '+yearOf(w));
  trend('pricePlot',w.priceHistory,n=>n.toFixed(1));
  trend('workPlot',w.jobHistory,n=>share(n).toFixed(2)+'%');
  const purchases=w.consumptionHistory.slice(1).map((v,i)=>v-w.consumptionHistory[i]);
  trend('salesPlot',purchases.length?purchases:[0],fmt);
  put('inflation',w.inflation===null?'Annual price change available in Jan 2027':'12-month price change '+(w.inflation>0?'+':'')+w.inflation.toFixed(2)+'%');
  const before=population-w.paidWorkers,after=w.jobHistory.at(-1);
  const workers=n=>fmt(n)+' people ('+share(n).toFixed(2)+'%)';
  put('jobsNow',w.jobHistory.length===1?'Starting without work · '+workers(after):
    'Off payroll · '+workers(before)+' · Hired afterward · '+fmt(before-after)+' people · Still without work · '+workers(after));
  put('jobsRule','Initial unemployment '+policy.joblessStart+'% · Base job loss '+policy.separation+'% per month · Search chance '+policy.search+'% per month · Up to '+fmt(policy.vacancies)+' hires per sector per month.');
  for(const f of w.firms){
    const row=el('industry').rows[f.id];
    [f.name,fmt(f.staff),f.wage.toFixed(2),f.price.toFixed(2),fmt(f.sales),fmt(f.cash)].forEach((v,i)=>{
      if(row.cells[i].textContent!==v)row.cells[i].textContent=v;
    });
  }
  const b=w.budget;
  put('publicMoney','Wage tax '+fmt(b.tax)+' · Health '+fmt(b.care)+' · Patrols '+fmt(b.police)+' · Research '+fmt(b.research)+' · Transfers '+fmt(b.transfers));
  const savings=sum(w.people,p=>p.cash),total=money(w);
  put('money','Households '+fmt(savings)+' coins + businesses '+fmt(total-savings)+' coins = '+fmt(total)+' coins');
}
