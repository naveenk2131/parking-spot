import React,{useState,useEffect,useCallback} from 'react';
import {Link} from 'react-router-dom';
import api from '../../services/api';
import {useAuth} from '../../state/AuthContext';
export default function NotificationsPage(){
 const {user}=useAuth(),[rows,setRows]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true),[page,setPage]=useState(1),[pages,setPages]=useState(0),[unread,setUnread]=useState(0);
 const load=useCallback(async()=>{try{const r=await api.get('/notifications',{params:{page}}),d=r.data.data;setRows(d.notifications||[]);setPages(d.pages||0);setUnread(d.unread||0);setError('');}catch(e){setError(e.response?.data?.message||'Unable to load notifications.');}finally{setLoading(false);}},[page]);
 useEffect(()=>{load();const t=setInterval(load,15000);window.addEventListener('ps-notifications',load);return()=>{clearInterval(t);window.removeEventListener('ps-notifications',load)};},[load]);
 const mark=async(id)=>{try{await api.patch(id?'/notifications/'+id+'/read':'/notifications/read-all');await load();window.dispatchEvent(new Event('ps-notifications'));}catch(e){setError('Could not update notification.');}};
 function target(n){let e=n.relatedEntity;if(e?.entityType==='ParkingLot'&&user.role==='commuter')return '/commuter/parking/'+e.entityId;if(e?.entityType==='Reservation')return user.role==='owner'?'/owner/bookings':'/commuter/bookings';if(e?.entityType==='ServiceBooking')return '/'+user.role+'/premium-services';return null;}
 return <div className="animate-fade-in"><div className="ps-page-header d-flex justify-content-between flex-wrap align-items-center"><div><h1>Notifications</h1><p>{unread} unread updates</p></div><button className="btn btn-outline-secondary" disabled={!unread} onClick={()=>mark()}>Mark all as read</button></div>
 {error&&<div className="alert alert-danger">{error}</div>}<div className="ps-card">{loading?<div className="p-4">Loading notifications…</div>:rows.length===0?<div className="p-4">You're all caught up.</div>:rows.map(n=><article className={'notification-row '+(!n.isRead?'unread':'')} key={n._id}><i className="bi bi-bell"/><div className="flex-grow-1"><h6>{n.title}</h6><p>{n.message}</p><small>{new Date(n.createdAt).toLocaleString()}</small><div className="mt-2 d-flex gap-2">{target(n)&&<Link className="btn btn-sm btn-outline-secondary" to={target(n)} onClick={()=>mark(n._id)}>View details</Link>}{!n.isRead&&<button className="btn btn-sm btn-light" onClick={()=>mark(n._id)}>Mark as read</button>}</div></div></article>)}</div>
 <div className="d-flex gap-2 mt-3"><button className="btn btn-light" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><button className="btn btn-light" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next</button></div></div>;
}
