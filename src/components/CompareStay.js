import React,{useState} from 'react';
import {Link} from 'react-router-dom';
export default function CompareStay({lots}){
 const [hours,setHours]=useState(2);
 const offers=lots.filter(l=>l.availableSlots>0&&Number.isFinite(l.pricing?.basePrice)&&l.pricing.basePrice>=0)
  .sort((a,b)=>a.pricing.basePrice-b.pricing.basePrice||b.availableSlots-a.availableSlots).slice(0,3);
 if(!offers.length)return null;
 return <section className="compare-stay">
  <div className="d-flex flex-wrap align-items-center gap-3 justify-content-between">
   <h2>Compare stay costs</h2><label>Stay length <select value={hours} onChange={e=>setHours(Number(e.target.value))}>{[1,2,3,4,6,8,12,24].map(h=><option key={h} value={h}>{h} hr</option>)}</select></label>
  </div>
  <div className="offer-grid">{offers.map(l=><Link key={l._id} to={'/commuter/parking/'+l._id}>
   <span>{l.name}{l.isDemo?' · Demo':''}<small>{l.availableSlots} open now</small></span>
   <strong>₹{(l.pricing.basePrice*hours).toLocaleString('en-IN',{maximumFractionDigits:2})} ↗</strong>
  </Link>)}</div>
  <small>Lowest base rates among current results. Estimates exclude surcharges and extras. Confirm availability and total at checkout.</small>
 </section>
}
