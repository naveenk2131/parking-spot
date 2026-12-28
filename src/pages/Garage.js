import React,{useEffect,useRef,useState} from 'react';
import {MapContainer,TileLayer,Marker,Tooltip,useMap,CircleMarker} from 'react-leaflet';
import L from 'leaflet';
import {sites,seed,transition,predict,changed,bay} from './garageLogic';
import './garage.css';
const KEY='ps-judges-v3';
function read(){return JSON.parse(localStorage.getItem(KEY)||'null')||seed();}
function Focus({k,me}){
 const m=useMap();
 useEffect(()=>{const pos=sites[k].slice(1,3);if(me)m.fitBounds([pos,me],{padding:[35,35],maxZoom:16});else m.setView(pos,14);},[k,me,m]);
 return null;
}
function Camera({closeBay,canClose}){
 const ref=useRef(),base=useRef(),[diff,show]=useState(null),[msg,tell]=useState('Point a fixed camera at one empty bay.');
 useEffect(()=>{const v=ref.current;return ()=>v.srcObject?.getTracks().forEach(t=>t.stop());},[]);
 async function start(){
 try{const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});
 if(!ref.current){stream.getTracks().forEach(t=>t.stop());return;}
 ref.current.srcObject?.getTracks().forEach(t=>t.stop());ref.current.srcObject=stream;base.current=null;show(null);tell('Capture the empty bay before comparing.');}
 catch{tell('Camera unavailable. Allow camera access or manage this bay manually.');}}
 function snap(reset){
 const v=ref.current;if(!v.videoWidth)return tell('Start the camera and wait for video.');
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=72;
 const c=canvas.getContext('2d');c.drawImage(v,0,0,96,72);const frame=c.getImageData(0,0,96,72).data;
 if(reset){base.current=frame;show(null);tell('Empty reference saved. Keep the camera still.');}
 else if(base.current){show(changed(base.current,frame));tell('Lighting or movement can cause false alerts. Confirm visually.');}
 else tell('Capture an empty reference first.');
 }
 return <div><video muted autoPlay playsInline ref={ref}/><p role="status">{msg}</p>
 <button onClick={start}>Start camera</button><button onClick={()=>snap(true)}>Save empty view</button><button onClick={()=>snap(false)}>Compare now</button>
 {diff!==null&&<p>{diff}% changed · {diff>=22?'Possible occupancy':'No substantial change'}</p>}
 {diff>=22&&canClose&&<button onClick={closeBay}>Confirm and block bay</button>}
 <button onClick={()=>{ref.current.srcObject?.getTracks().forEach(t=>t.stop());ref.current.srcObject=null;base.current=null;show(null);tell('Camera stopped.');}}>Stop camera</button></div>;
}
function Forecast({k}){
 const [history,set]=useState(null),[err,error]=useState('');
 const rows=history||Array.from({length:168},(_,i)=>[i%24,Math.min(12,Math.round(2+7*Math.exp(-(((i%24-17-k)/4)**2))+(i*7%5)/2))]);
 const h=Number(new Date().toLocaleString('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Kolkata'}));
 async function upload(e){
 const f=e.target.files[0];if(!f)return;
 try{if(f.size>150000)throw Error();
 const a=(await f.text()).trim().split(/\r?\n/).map(x=>x.trim()).filter((x,i)=>i||x!=='hour,occupied');
 if(a.length<5||a.some(x=>!/^([01]?\d|2[0-3]),([0-9]|1[012])$/.test(x)))throw Error();
 set(a.map(x=>x.split(',').map(Number)));error('');}catch{error('Use at least 5 rows with hour 0–23 and occupied 0–12. Previous data retained.');}}
 return <section><h2>Demand forecast</h2><p>Estimated occupied bays · {history?'Imported':'Synthetic'} history · {rows.length} readings</p>
 {[1,2,3].map(n=>{const hour=(h+n)%24,value=predict(rows,hour);return <div key={n}>{hour}:00 IST <progress max="12" value={value}/> {value}/12</div>;})}
 <p>Five nearest observations by time of day. Experimental estimate, independent of bookings.</p>
 <label>Import CSV · hour,occupied<input type="file" accept=".csv" onChange={upload}/></label><p role="alert">{err}</p></section>;
}
function Impact(){
 const [v,set]=useState([20,1.2,12,2.3]);
 const valid=v.every(x=>x!==''&&Number.isFinite(x)&&x>=0&&x<=100000)&&v[2]>0&&Number.isInteger(v[0]);
 const fuel=v[0]*v[1]/v[2];
 return <section><h2>What could we save?</h2><p>Editable assumptions for avoided driving. Estimates exclude idling and lifecycle emissions.</p><div className="ginputs">{['Trips','km avoided / trip','km per litre','kg CO₂ / litre'].map((name,i)=><label key={name}>{name}<input type="number" min="0" step="any" value={v[i]} onChange={e=>set(v.map((a,j)=>j===i?(e.target.value===''?'':Number(e.target.value)):a))}/></label>)}</div>
 <strong>{valid?fuel.toFixed(2)+' L · '+(fuel*v[3]).toFixed(2)+' kg CO₂ avoided':'Check trips and fuel efficiency.'}</strong></section>;
}
export default function Garage(){
 const [data,set]=useState(read),[k,site]=useState(0),[i,select]=useState(0),[owner,role]=useState(false),[msg,tell]=useState(''),[tilt,rotate]=useState(-12),[me,loc]=useState(null),[offline,warn]=useState(false);
 useEffect(()=>{function sync(e){if(e.key===KEY){set(read());tell('Garage updated from another tab.');}}window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
 const s=sites[k],b=data[k][i],available=j=>data[j].filter(x=>x.state==='Open').length;
 function choose(j){site(j);select(Math.max(0,data[j].findIndex(x=>x.state==='Open')));tell('');}
 async function act(to){
 function save(){try{const next=to==='Reset'?seed():transition(read(),k,i,to,b.code);localStorage.setItem(KEY,JSON.stringify(next));set(next);tell(to==='Reset'?'Sample garages restored.':s[0]+' · '+bay(i)+' · '+to);}
 catch(e){tell(e.message);set(read());}}
 if(navigator.locks)await navigator.locks.request(KEY,save);else save();
 }
 return <main className="garage"><nav><a href="/">← ParkingSpot</a><a href="/event">Event planner</a><button onClick={()=>act('Reset')}>Reset demo</button></nav>
 <small>BENGALURU / INTERACTIVE DEMO</small><h1>One bay, two views.</h1>
 <p>Fictional garages and passes. Shared across tabs in this browser only. No payments or real reservations.</p>
 <button aria-pressed={!owner} onClick={()=>role(false)}>Commuter</button><button aria-pressed={owner} onClick={()=>role(true)}>Owner</button>
 <span role="status">{msg}</span>
 <div className="gcols"><section>
 <MapContainer center={s.slice(1,3)} zoom={14} style={{height:260,borderRadius:16}}><Focus k={k} me={me}/>
 <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors" eventHandlers={{tileerror:()=>warn(true)}}/>
 {me&&<CircleMarker center={me} radius={7}/>}
 {sites.map(([name,x,y,rate],j)=><Marker key={name} position={[x,y]} title={name} eventHandlers={{click:()=>choose(j)}} icon={L.divIcon({className:'gpin'+(k===j?' chosen':''),html:'₹'+rate,iconSize:[52,30]})}><Tooltip>{name} · {available(j)} open</Tooltip></Marker>)}</MapContainer>
 {offline&&<p>Some tiles failed to load. Select a garage from the list.</p>}
 <button onClick={()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{loc([p.coords.latitude,p.coords.longitude]);tell('Blue dot shows your location.');},()=>tell('Location unavailable. Choose from the list.'),{timeout:8000}):tell('Location unsupported.')}>Locate me</button>
 <button onClick={()=>loc(null)}>Garage view</button>
 {sites.map(([name,x,y,rate,img],j)=><button key={name} className="growbox" aria-pressed={j===k} onClick={()=>choose(j)}><img src={'/studio/'+img+'480.webp'} alt=""/><span>{name}<br/>{available(j)} open</span><b>₹{rate}/h</b></button>)}</section>
 <section><small>{s[0]} / LEVEL A</small><h2>{available(k)} of 12 bays open</h2>
 <div className="gstage"><div className="gdeck" style={{transform:'rotateX(38deg) rotateZ('+tilt+'deg)'}}>{data[k].map((x,j)=><button key={j} className={x.state} aria-label={bay(j)+' '+x.state} aria-pressed={i===j} onClick={()=>{select(j);tell('');}}>{x.state==='Parked'&&<i className="bi bi-car-front-fill"/>}{bay(j)}</button>)}</div></div>
 <label>Rotate deck <input type="range" min="-22" max="22" value={tilt} onChange={e=>rotate(e.target.value)}/></label>
 <p>Mint = open · Gold = reserved · Car = parked · Grey = closed</p>
 <h2>{bay(i)} · {b.state}</h2>{b.code&&<p>Demo pass <b>{b.code}</b></p>}
 {!owner&&b.state==='Open'&&<button onClick={()=>act('Reserved')}>Reserve 1 hour · ₹{s[3]}</button>}
 {!owner&&b.state==='Reserved'&&<button onClick={()=>act('Open')}>Cancel reservation</button>}
 {owner&&<button onClick={()=>act(({Reserved:'Parked',Parked:'Open',Closed:'Open',Open:'Closed'})[b.state])}>{{Reserved:'Check in',Parked:'Check out',Closed:'Reopen bay',Open:'Close bay'}[b.state]}</button>}
 <p>{owner?'Select a bay to manage arrivals and closures.':'Switch to Owner to process a reserved pass.'}</p>
 {owner&&<details onToggle={e=>{if(!e.currentTarget.open)e.currentTarget.querySelector("video")?.srcObject?.getTracks().forEach(t=>t.stop());}} key={k+'-'+i}><summary>Camera occupancy check · {bay(i)}</summary><Camera canClose={b.state==='Open'} closeBay={()=>act('Closed')}/></details>}
 </section><Forecast key={k} k={k}/><Impact/></div></main>;
}
