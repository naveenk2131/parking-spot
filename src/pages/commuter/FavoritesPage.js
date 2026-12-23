import React,{useState,useEffect} from 'react';
import {Link} from 'react-router-dom';
import api from '../../services/api';
import {ParkingPhoto} from '../../components/ParkingPhoto';
export default function FavoritesPage(){
 const [lots,setLots]=useState([]),[busy,setBusy]=useState(true),[error,setError]=useState('');
 useEffect(()=>{api.get('/users/favorites').then(r=>setLots(r.data.data.lots||[])).catch(e=>setError(e.response?.data?.message||'Could not load saved parking.')).finally(()=>setBusy(false));},[]);
 async function remove(id){try{await api.put('/users/favorites/'+id,{saved:false});setLots(ls=>ls.filter(l=>l._id!==id));}catch(e){setError(e.response?.data?.message||'Unable to remove saved parking.');}}
 return <main><div className="ps-page-header"><h1>Saved parking</h1><p>Return to the locations you use most.</p></div>{error&&<div className="alert alert-danger">{error}</div>}{busy?<p>Loading saved parking…</p>:!lots.length?<Link className="btn btn-secondary" to="/commuter/find-parking">Find parking to save</Link>:<div className="row g-3">{lots.map(l=><div className="col-md-6 col-xl-4" key={l._id}><article className="market-card"><ParkingPhoto lot={l}/><div className="p-3"><h5>{l.name}</h5><p>{l.address?.city} · ₹{l.pricing?.basePrice}/hr</p><div className="d-flex gap-2"><Link className="btn btn-secondary" to={'/commuter/parking/'+l._id}>View parking</Link><button className="btn btn-outline-secondary" onClick={()=>remove(l._id)}>Remove</button></div></div></article></div>)}</div>}</main>;
}
