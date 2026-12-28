export const sites=[
 ['Cubbon East',12.9774,77.6013,40,'rows'],
 ['Museum Road',12.9712,77.6058,30,'deck'],
 ['Richmond Gate',12.965,77.602,25,'city'],
 ['Trinity Plaza',12.9731,77.6193,50,'charge']
];
export const bay=i=>'A'+String(i+1).padStart(2,'0');
export function seed(){
 return sites.map((s,k)=>Array.from({length:12},(_,i)=>((i+k)%3===1?{state:'Parked',code:'S'+k+i}:i===9?{state:'Reserved',code:'D'+k+i}:{state:'Open'})));
}
export function transition(all,k,i,to,code){
 const b=all[k][i];
 if(!({Open:['Reserved','Closed'],Reserved:['Parked','Open'],Parked:['Open'],Closed:['Open']})[b.state]?.includes(to))throw Error('Availability changed. Please choose again.');
 if(b.code&&code!==b.code)throw Error('Pass has changed. Refresh and try again.');
 const copy=all.map(row=>row.slice());
 copy[k][i]=to==='Open'||to==='Closed'?{state:to}:{state:to,code:code||crypto.randomUUID().slice(0,6).toUpperCase()};
 return copy;
}
// Circular hour distance keeps midnight adjacent to 23:00.
export function predict(history,hour){
 const near=history.map(([h,n])=>({d:Math.min(Math.abs(h-hour),24-Math.abs(h-hour)),n})).sort((a,b)=>a.d-b.d).slice(0,5);
 return Math.round(near.reduce((a,b)=>a+b.n/(1+b.d),0)/near.reduce((a,b)=>a+1/(1+b.d),0));
}
export function changed(a,b){
 let hits=0;
 for(let i=0;i<a.length;i+=4)if((Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3>42)hits++;
 return Math.round(hits*400/a.length);
}
