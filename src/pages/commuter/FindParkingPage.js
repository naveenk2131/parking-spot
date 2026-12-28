import CompareStay from '../../components/CompareStay';
import React,{useState,useEffect,useMemo,useCallback} from 'react';
import {useNavigate} from 'react-router-dom';
import {MapContainer,TileLayer,Marker,Popup,useMap} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../../services/api';
import {ParkingPhoto} from '../../components/ParkingPhoto';
const CENTER=[12.9716,77.5946];
const DEMO_AREAS=[{name:'Bengaluru centre',coords:CENTER},{name:'Koramangala',coords:[12.9352,77.6244]},{name:'Whitefield',coords:[12.9698,77.7480]},{name:'Indiranagar',coords:[12.9784,77.6408]}];
function Fit({points,center}){const map=useMap();const bounds=JSON.stringify([points,center]);useEffect(()=>{const [pins,origin]=JSON.parse(bounds);if(pins.length)map.fitBounds(pins,{padding:[40,40],maxZoom:14});else map.setView(origin,13);},[map,bounds]);return null;}
function marker(lot){return L.divIcon({className:'ps-price-marker',html:'<span class="'+(lot.availableSlots?'':'full')+'">₹'+Math.round(Number(lot.pricing?.basePrice)||0)+'</span>',iconSize:[60,30],iconAnchor:[30,30]});}
function ParkingCard({lot,onView,saved,onSave}){
 const n=lot.availableSlots??0,price=lot.pricing?.basePrice;
 return <article className="market-card">
  <ParkingPhoto lot={lot}/>
  <div className="market-card-body">
   <div className="d-flex gap-2 justify-content-between align-items-start"><div><h3>{lot.name}</h3><p className="market-address"><i className="bi bi-geo-alt"/> {lot.address?.street}, {lot.address?.city}</p></div><div className="market-price">₹{price??'—'}<small>/hr</small></div></div>
   <div className="d-flex flex-wrap gap-2 align-items-center mb-2"><span className={'availability-pill '+(n?'is-open':'is-full')}>{n} bookable now</span>{lot.isDemo&&<span className="market-demo">Demo location</span>}{lot.rating?.count>0&&!lot.isDemo&&<small><i className="bi bi-star-fill"/> {lot.rating.average.toFixed(1)}</small>}</div>
   <div className="market-amenities">{(lot.amenities||[]).slice(0,4).map(a=><span key={a}>{a.replaceAll('_',' ')}</span>)}</div>
   <button className="btn btn-outline-secondary btn-sm mt-2" aria-pressed={saved} onClick={()=>onSave(lot._id,!saved)}><i className={saved?"bi bi-bookmark-fill me-1":"bi bi-bookmark me-1"}/>{saved?"Saved":"Save parking"}</button>
   <button className="btn btn-secondary w-100 mt-3" onClick={()=>onView(lot._id)}>{n?'View bays & book':'View future availability'} <i className="bi bi-arrow-right ms-2"/></button>
  </div>
 </article>;
}
export default function FindParkingPage(){
 const navigate=useNavigate();
 const [lots,setLots]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[query,setQuery]=useState(''),[search,setSearch]=useState(''),[area,setArea]=useState(''),[radius,setRadius]=useState('10000'),[type,setType]=useState('cars'),[maxPrice,setMaxPrice]=useState(''),[fresh,setFresh]=useState(null);
 const [device,setDevice]=useState(null);
 const [saved,setSaved]=useState([]);
 useEffect(()=>{api.get("/users/favorites").then(r=>setSaved((r.data.data.lots||[]).map(l=>l._id))).catch(()=>{});},[]);
 async function save(id,value){try{await api.put("/users/favorites/"+id,{saved:value});setSaved(list=>value?[...new Set([...list,id])]:list.filter(x=>x!==id));}catch(e){setError(e.response?.data?.message||"Unable to save parking.");}}
 const center=useMemo(()=>area==='device'&&device?device:DEMO_AREAS.find(a=>a.name===area)?.coords||CENTER,[area,device]);
 const load=useCallback(async(signal,silent=false)=>{
  if(!silent)setLoading(true);
  try{const params={q:search,type,maxPrice};if(Boolean(area)){params.lat=center[0];params.lng=center[1];params.maxDistance=radius;}
    const r=await api.get('/search',{params,signal});
    if(signal?.aborted)return;
    setLots(Array.isArray(r.data.data?.parkingLots)?r.data.data.parkingLots:[]);setError('');setFresh(new Date());
  }catch(e){if(!signal?.aborted)setError(e.response?.data?.message||'Parking data could not be refreshed. Please retry.');}
  finally{if(!silent&&!signal?.aborted)setLoading(false);}
 },[search,area,center,radius,type,maxPrice]);
 useEffect(()=>{const ctrl=new AbortController();load(ctrl.signal);const id=setInterval(()=>{if(document.visibilityState==='visible')load(ctrl.signal,true);},15000);const refresh=()=>load(ctrl.signal,true);window.addEventListener('ps-inventory',refresh);return()=>{window.removeEventListener('ps-inventory',refresh);ctrl.abort();clearInterval(id)};},[load]);
 const points=useMemo(()=>lots.map(l=>l.location?.coordinates).filter(c=>c?.length===2&&c.every(Number.isFinite)).map(c=>[c[1],c[0]]),[lots]);
 function locate(){if(!navigator.geolocation){setError('Location access is unavailable. Select an area instead.');return;}navigator.geolocation.getCurrentPosition(p=>{setDevice([p.coords.latitude,p.coords.longitude]);setArea('device');},()=>setError('Location permission denied. You can still search by name or area.'));}
 return <main className="marketplace animate-fade-in">
  <header className="market-header"><div><p className="market-kicker">PARKING DISCOVERY</p><h1>Find your next spot.</h1><p>Choose a parking location, then reserve your exact bay and arrival time.</p></div><div className="market-fresh"><i className="bi bi-arrow-repeat"/> {fresh?'Updated '+fresh.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'Loading inventory'}</div></header>
  <form className="market-search" onSubmit={e=>{e.preventDefault();setSearch(query.trim())}}>
   <label className="market-search-field"><span>Destination or parking name</span><input className="form-control" value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. Koramangala or City Centre"/></label>
   <label><span>Search area</span><select className="form-select" value={area} onChange={e=>setArea(e.target.value)}><option value="">All listed parking</option>{DEMO_AREAS.map(a=><option key={a.name}>{a.name}</option>)}{device&&<option value="device">My location</option>}</select></label>
   <label><span>Radius</span><select className="form-select" value={radius} disabled={!area} onChange={e=>setRadius(e.target.value)}>{[1000,3000,5000,10000,20000].map(r=><option key={r} value={r}>{r/1000} km</option>)}</select></label>
   <label><span>Vehicle</span><select className="form-select" value={type} onChange={e=>setType(e.target.value)}><option value="cars">Cars</option><option value="ev">EV charging</option><option value="accessible">Accessible</option></select></label>
   <label><span>Max ₹/hr</span><select className="form-select" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)}><option value="">Any price</option>{[30,50,75,100].map(p=><option key={p} value={p}>₹{p}</option>)}</select></label>
   <button className="btn btn-secondary" type="submit"><i className="bi bi-search me-2"/>Search</button><button type="button" className="btn btn-outline-secondary" onClick={locate} title="Use my location" aria-label="Use my location"><i className="bi bi-crosshair"/></button>
  </form>
  {error&&<div className="alert alert-warning mt-3" role="alert">{error} <button type="button" className="btn btn-sm btn-outline-dark ms-2" onClick={()=>load()}>Retry</button></div>}
  {!loading&&!error&&<CompareStay lots={lots}/>}
  <section className="market-results"><div className="market-list"><div className="market-list-head"><h2>{loading?'Finding parking…':lots.length+' parking locations'}</h2><span>Availability refreshes every 15 seconds</span></div>{loading?<div className="text-center py-5"><div className="spinner-border" role="status"/></div>:!lots.length?<div className="ps-card p-4"><h4>No matching parking</h4><a href="/demo">Explore sample garages in demo mode</a><p>Try a wider radius, another destination, or clear filters.</p><button className="btn btn-outline-secondary" onClick={()=>{setSearch('');setQuery('');setArea('');setMaxPrice('');setType('cars')}}>Clear filters</button></div>:lots.map(l=><ParkingCard key={l._id} lot={l} saved={saved.includes(l._id)} onSave={save} onView={id=>navigate('/commuter/parking/'+id)}/>)}</div>
   <div className="market-map"><MapContainer center={center} zoom={13} style={{height:'100%',width:'100%'}}><Fit points={points} center={center}/><TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors"/>{lots.filter(l=>l.location?.coordinates?.length===2&&l.location.coordinates.every(Number.isFinite)).map(l=><Marker key={l._id} position={[l.location.coordinates[1],l.location.coordinates[0]]} icon={marker(l)}><Popup><strong>{l.name}</strong><p>{l.availableSlots} bookable · ₹{l.pricing?.basePrice}/hr</p><button className="btn btn-secondary btn-sm" onClick={()=>navigate('/commuter/parking/'+l._id)}>View parking</button></Popup></Marker>)}</MapContainer></div></section>
 </main>;
}
