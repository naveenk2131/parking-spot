import React,{useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import authService,{authMessage} from '../services/auth.service';

export default function ConfirmAccount(){
  const {state}=useLocation();
  const [email,setEmail]=useState(state?.email||'');
  const [seconds,setSeconds]=useState(state?.fresh?60:0);
  const [busy,setBusy]=useState(false);
  const [feedback,setFeedback]=useState('');
  useEffect(()=>{
    if(!seconds)return;
    const timer=setTimeout(()=>setSeconds(s=>s-1),1000);
    return ()=>clearTimeout(timer);
  },[seconds]);
  async function resend(event){
    event.preventDefault();
    if(busy||seconds)return;
    setBusy(true);
    setFeedback('');
    try{
      await authService.resend(email);
      setSeconds(60);
      setFeedback('If confirmation is pending, look for the latest email in your inbox or spam folder.');
    }catch(err){
      setFeedback(authMessage(err)||'Unable to request a link. Check your connection or contact the garage administrator.');
    }finally{setBusy(false)}
  }
  return <main className="container py-5" style={{maxWidth:530}}>
    <Link to="/" className="fw-bold text-decoration-none">ParkingSpot</Link>
    <section className="ps-card p-4 mt-4">
      <i aria-hidden="true" className="bi bi-envelope-check fs-1 text-success"/>
      <h1 className="h3 mt-3">Confirm your email</h1>
      <p>Open the latest confirmation link before signing in. Check your spam folder if it hasn’t arrived.</p>
      <p className="small text-muted">Already confirmed? Sign in with your existing account. Registering again won’t change its role.</p>
      <Link to="/login" state={{email}} className="btn btn-primary w-100">Go to sign in</Link>
      <form className="mt-4" onSubmit={resend}>
        <label htmlFor="confirm-email" className="form-label">Registered email</label>
        <input required type="email" id="confirm-email" className="form-control" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/>
        <button className="btn btn-outline-primary w-100 mt-3" disabled={busy||seconds>0}>{busy?'Requesting link…':seconds?'Resend in '+seconds+'s':'Resend confirmation link'}</button>
        <div className="mt-2 small" role="status">{feedback}</div>
      </form>
      <Link to="/register" className="small">Register with a different email</Link>
    </section>
  </main>;
}
