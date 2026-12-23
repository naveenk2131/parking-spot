import React,{useEffect,useState,useCallback} from 'react';
import {Link} from 'react-router-dom';
import api from '../services/api';
import AdminDashboard from './admin/AdminDashboard';
const fields={
 owners:[['Name',r=>[r.firstName,r.lastName].filter(Boolean).join(' ')],['Email',r=>r.email],['Business',r=>r.businessName||'—'],['Status',r=>r.isActive?'Active':'Inactive']],
 parking:[['Parking lot',r=>r.name],['City',r=>r.address?.city],['Capacity',r=>r.totalCapacity],['Status',r=>r.status],['Commission',r=>Math.round((r.commissionRate??.12)*100)+'%']],
 bookings:[['Reservation',r=>r._id.slice(-8).toUpperCase()],['Arrival',r=>new Date(r.startTime).toLocaleString('en-IN')],['Status',r=>r.status],['Total',r=>'₹'+Number(r.totalAmount||0).toFixed(2)]],
 payments:[['Transaction',r=>r.transactionId||r._id.slice(-8)],['Status',r=>r.status],['Amount',r=>'₹'+Number(r.amount||0).toFixed(2)],['Date',r=>new Date(r.createdAt).toLocaleDateString('en-IN')]]
};
function AdminResource({resource,title,commission=false}){
 const [data,setData]=useState({items:[],page:1,pages:0,total:0}),[page,setPage]=useState(1),[busy,setBusy]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState(''),[rates,setRates]=useState({});
 const load=useCallback(async()=>{setBusy(true);try{const r=await api.get('/admin/'+resource,{params:{page}});setData(r.data.data);setError('');}catch(e){setError(e.response?.data?.message||'Unable to load records.');}finally{setBusy(false)}},[resource,page]);
 useEffect(()=>{load()},[load]);
 async function save(row){try{const rate=Number(rates[row._id]??(row.commissionRate??.12)*100);await api.patch('/admin/parking/'+row._id+'/commission',{rate:rate/100});setNotice('Commission saved for '+row.name+'. Existing reservations retain their locked rate.');await load();}catch(e){setNotice('Could not save: '+(e.response?.data?.message||e.message));}}
 return <main><div className="ps-page-header"><h1>{title}</h1><p>{commission?'Set the booking commission for individual facilities.':'Records retrieved from Supabase.'}</p></div>{error&&<div className="alert alert-danger">{error}</div>}{notice&&<div className="alert alert-info">{notice}</div>}<div className="ps-card p-3"><div className="d-flex justify-content-between align-items-center mb-3"><strong>{data.total} records</strong><button onClick={load} className="btn btn-outline-secondary btn-sm">Refresh</button></div>{busy?<p>Loading records…</p>:<div className="table-responsive"><table className="table align-middle"><thead><tr>{fields[resource].map(([label])=><th key={label}>{label}</th>)}{commission&&<th>Update commission</th>}</tr></thead><tbody>{data.items.map(row=><tr key={row._id}>{fields[resource].map(([label,get])=><td key={label}>{get(row)??'—'}</td>)}{commission&&<td><div className="d-flex gap-2"><input aria-label={'Commission % for '+row.name} type="number" min="10" max="15" className="form-control" style={{width:90}} value={rates[row._id]??(row.commissionRate??.12)*100} onChange={e=>setRates(r=>({...r,[row._id]:e.target.value}))}/><button className="btn btn-secondary btn-sm" onClick={()=>save(row)}>Save</button></div></td>}</tr>)}</tbody></table>{!data.items.length&&<p className="text-muted">No records yet.</p>}</div>}<div className="d-flex gap-3 align-items-center justify-content-end"><button className="btn btn-outline-secondary btn-sm" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>{page} / {Math.max(1,data.pages)}</span><button className="btn btn-outline-secondary btn-sm" disabled={page>=data.pages} onClick={()=>setPage(p=>p+1)}>Next</button></div></div></main>;
}
export const AdminOwnersPage=()=> <AdminResource resource="owners" title="Parking operators"/>;
export const AdminParkingPage=()=> <AdminResource resource="parking" title="Parking facilities"/>;
export const AdminBookingsPage=()=> <AdminResource resource="bookings" title="Reservations"/>;
export const AdminPaymentsPage=()=> <AdminResource resource="payments" title="Payment ledger"/>;
export const AdminSettingsPage=()=> <AdminResource resource="parking" title="Commission settings" commission/>;
export const AdminRevenuePage=AdminDashboard;
export function OwnerSlotsPage(){
 const [lots,setLots]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(true);
 useEffect(()=>{api.get('/parking/my-lots').then(r=>setLots(r.data.data.parkingLots||[])).catch(e=>setError(e.response?.data?.message||'Could not load facilities.')).finally(()=>setBusy(false));},[]);
 return <div><div className="ps-page-header"><h1>Parking bays</h1><p>Manage floors and exact parking bays at each location.</p></div>{error&&<div className="alert alert-danger">{error}</div>}{busy?<p>Loading…</p>:lots.length?lots.map(l=><div key={l._id} className="ps-card p-3 mb-3 d-flex flex-row justify-content-between align-items-center"><div><h5>{l.name}</h5><small>{l.availableSlots} currently available · {l.totalCapacity} configured capacity</small></div><Link className="btn btn-secondary" to={'/owner/parking-lots/'+l._id}>Manage bays</Link></div>):<Link className="btn btn-secondary" to="/owner/parking-lots">Create your first parking lot</Link>}</div>;
}
