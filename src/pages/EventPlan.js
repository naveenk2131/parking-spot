import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {sample,plan} from './eventModel';
import './event.css';
const names=['Event venue','Office garage','School grounds'];
function initial(){
 const raw=new URLSearchParams(window.location.search).get('plan');
 const data=raw?.split(',').map(x=>/^\d+$/.test(x)?Number(x):NaN);
 return data&&plan(data)?data:sample;
}
export default function EventPlan(){
 const [v,set]=useState(initial);
 const [note,say]=useState('');
 const p=plan(v);
 function change(i,n){set(v.map((x,j)=>i===j?n:x));say('');}
 function field(i,label){
 return <label>{label}<input type="number" min="0" max="10000" step="1" value={v[i]} onChange={e=>change(i,e.target.value===''?'':Number(e.target.value))}/></label>;
 }
 const url=window.location.origin+'/event?plan='+v.join(',');
 async function share(){
 try{await navigator.clipboard.writeText(url);say('Plan link copied');}
 catch{say(url);}
 }
 function download(){
 const rows=[['Site','Open','Total bays','Protected bays','Usable bays','Walk metres','Cars assigned','Estimated gross INR'],...p.lots.map(l=>[names[l.i],v[9+l.i],v[1+l.i],l.i===1?v[4]:0,l.capacity,l.meters,l.count,l.i?l.count*v[5]:0]),['Expected cars',v[0]],['Unplaced',p.left],['Additional cars served',p.recovered],['Shared fee INR',v[5]]];
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([rows.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}));
 link.download='ParkingSpot-event-plan.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 }
 return <main className="ep"><nav><Link to="/">← ParkingSpot</Link><button onClick={()=>{set(sample);say('Example restored');}}>Reset example</button></nav>
 <header style={{"--event-photo":"url(/studio/structure.webp)"}}><small>SHARED PARKING / EVENT PLANNER</small><h1>Where will everyone park?</h1><p>Plan one arrival window. Assign cars to the shortest walk first and protect spaces for office staff.</p></header>
 <p>{v===sample?'Example inputs':'Custom scenario'} · Estimates only. Confirm permission and availability with each site before directing traffic. No bookings are made.</p>
 <div className="epgrid"><section><h2>Event inputs</h2><div className="epfields">{field(0,'Expected cars')}{field(5,'₹ per shared car')}</div>
 {names.map((name,i)=><fieldset key={name}><legend><label><input type="checkbox" checked={!!v[i+9]} onChange={e=>change(i+9,Number(e.target.checked))}/> {name}</label></legend>
 <div className="epfields">{field(i+1,'Total bays')}{field(i+6,'Walk (m)')}{i===1&&field(4,'Staff bays')}</div></fieldset>)}</section>
 <section aria-live="polite">{!p?<p role="alert">Enter whole numbers from 0 to 10,000. Staff bays cannot exceed office capacity.</p>:<>
 <small>ARRIVAL PLAN</small><h2>{p.served} of {v[0]} cars placed</h2>
 <p className={p.left?'short':'fit'}>{p.left?p.left+' cars need another site.':'All expected cars fit.'} Sharing adds room for {p.recovered} more cars than the venue alone would serve.</p>
 {p.lots.map(l=><div className="epbar" key={l.i}><b>{names[l.i]}</b> · {l.meters} m <strong>{v[l.i+9]?l.count+' / '+l.capacity:'Closed'}</strong><div><div style={{width:(l.capacity?100*l.count/l.capacity:0)+'%'}}/></div></div>)}
 <p>Estimated gross for shared sites <b>₹{p.gross.toLocaleString('en-IN')}</b> before costs, assuming every assigned car pays.</p>
 <button onClick={share}>Copy plan link</button> <button onClick={download}>Download CSV</button><p>{note}</p>
 <Link to="/register?role=owner">List your parking space ↗</Link></>}</section></div></main>;
}
