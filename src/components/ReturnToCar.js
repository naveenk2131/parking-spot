import React,{useState,useEffect} from 'react';
import {useAuth} from '../state/AuthContext';

const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
function calendar(time){
 const event=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ParkingSpot//Return//EN','BEGIN:VEVENT',
 'UID:'+time+'@parkingspot.local','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(time),'DTEND:'+stamp(time+300000),
 'SUMMARY:Return to your car','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Time to walk back to your car','TRIGGER:-PT10M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([event],{type:'text/calendar;charset=utf-8'}));
 a.download='ParkingSpot-return.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function read(key){
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.expires>Date.now()&&typeof saved.note==='string'&&Number.isFinite(saved.end))return saved;
  localStorage.removeItem(key);
 }catch{}
 return null;
}
function Marker({storageKey,booking}){
 const [saved,setSaved]=useState(()=>read(storageKey));
 const [edit,setEdit]=useState(!saved),[note,setNote]=useState(saved?.note||''),[point,setPoint]=useState(saved?.point||null);
 const [minutes,setMinutes]=useState(120),[now,setNow]=useState(Date.now),[waiting,setWaiting]=useState(false),[error,fail]=useState('');
 useEffect(()=>{
  const tick=setInterval(()=>setNow(Date.now()),15000);
  return ()=>clearInterval(tick);
 },[]);
 useEffect(()=>{
  if(saved&&saved.expires<=now){try{localStorage.removeItem(storageKey)}catch{} setSaved(null);setNote('');setPoint(null);setEdit(true)}
 },[now,saved,storageKey]);
 function locate(){
  if(!navigator.geolocation)return fail('GPS unavailable. Enter a landmark instead.');
  setWaiting(true);fail('');
  navigator.geolocation.getCurrentPosition(({coords:c})=>{
   setPoint({lat:c.latitude,lng:c.longitude,accuracy:Math.ceil(c.accuracy)});setWaiting(false);
  },()=>{setWaiting(false);fail('Location unavailable. Save a floor or landmark instead.')},{timeout:10000,enableHighAccuracy:true,maximumAge:0});
 }
 function save(e){
  e.preventDefault();
  if(!note.trim()&&!point)return fail('Enter a landmark or add a GPS pin.');
  const t=Date.now(),end=booking?Date.parse(booking.endTime):t+minutes*60000;
  if(!Number.isFinite(end)||end<=t)return fail('The reservation has ended.');
  const value={note:note.trim(),point,end,expires:end+86400000};
  try{localStorage.setItem(storageKey,JSON.stringify(value))}catch{return fail('Allow browser storage to save a parking location.')}
  setNow(t);setSaved(value);setEdit(false);fail('');
 }
 function clear(){
  try{localStorage.removeItem(storageKey)}catch{return fail('Could not clear browser storage.')}
  setSaved(null);setNote('');setPoint(null);setEdit(true);fail('');
 }
 const left=saved?Math.ceil((saved.end-now)/60000):0;
 return <section className="return-card">
  <div className="return-title"><i className="bi bi-crosshair"/> Find my car</div>
  {edit?<form onSubmit={save}>
   <label>Floor, bay or landmark<input className="form-control" value={note} maxLength={110} placeholder="B2 · near the blue lift" onChange={e=>setNote(e.target.value)}/></label>
   {!booking&&<label>Return in<select className="form-select" value={minutes} onChange={e=>setMinutes(Number(e.target.value))}>{[15,30,60,90,120,180,240,360,480,720,1440].map(m=><option key={m} value={m}>{m%60?m+' minutes':m/60+' hr'}</option>)}</select></label>}
   <div className="d-flex flex-wrap gap-2">
    <button type="button" className="btn btn-outline-dark" onClick={locate} disabled={waiting}><i className="bi bi-geo-alt me-2"/>{waiting?'Locating…':point?'Update GPS':'Add GPS pin'}</button>
    <button className="btn btn-dark" disabled={waiting}>Save my spot</button>
   </div>
   {point&&<small>GPS accuracy ±{point.accuracy} m. Indoor GPS may be inaccurate. <button type="button" className="btn btn-link" onClick={()=>setPoint(null)}>Remove pin</button></small>}
   {saved&&<button type="button" disabled={waiting} className="btn btn-link" onClick={()=>{setNote(saved.note);setPoint(saved.point);setEdit(false);fail('')}}>Cancel edit</button>}
   <small>{saved&&!booking?'Saving resets the timer. ':''}Saved in this browser only. Clear on shared devices. This does not reserve a bay.</small>
  </form>:<>
   <h3>{saved.note||'GPS pin saved'}</h3>
   <p>{left>0?left+' min left':'Return time reached'} · {new Date(saved.end).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</p>
   <div className="d-flex gap-2 flex-wrap">
   {saved.point&&<a className="btn btn-dark" rel="noreferrer" target="_blank" href={'https://www.google.com/maps/dir/?api=1&travelmode=walking&destination='+saved.point.lat+','+saved.point.lng}>Walk to car ↗</a>}
   {left>0&&<button className="btn btn-outline-dark" onClick={()=>calendar(saved.end)}>Add to calendar</button>}
   <button className="btn btn-link" onClick={()=>setEdit(true)}>Edit</button>
   <button className="btn btn-link text-danger" onClick={clear}>Clear</button>
   </div>
   <small>Import the calendar file for a 10-minute alert. Alerts depend on calendar settings. Update it if your plans change.</small>
  </>}
  {error&&<div role="alert" className="text-danger mt-2">{error}</div>}
 </section>
}
export default function ReturnToCar({booking}){
 const {user}=useAuth();
 const key='parking-return-v1:'+ (user?user._id||user.id:'guest')+':'+(booking?booking._id:'manual');
 return <Marker key={key} storageKey={key} booking={booking}/>;
}
