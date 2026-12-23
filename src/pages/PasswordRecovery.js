import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {supabase} from '../services/supabase';

export default function PasswordRecovery({reset=false}){
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[done,setDone]=useState(false);
 async function submit(e){
  e.preventDefault();
  const form=new FormData(e.currentTarget);
  setBusy(true);
  try{
   if(reset){
    if(form.get('password')!==form.get('repeat'))throw new Error('Passwords must match.');
    const {error}=await supabase.auth.updateUser({password:form.get('password')});
    if(error)throw error;
    await supabase.auth.signOut();
    setNotice('Password changed. Sign in with your new password.');
   }else{
    const {error}=await supabase.auth.resetPasswordForEmail(form.get('email').trim(),{redirectTo:window.location.origin+'/reset-password'});
    if(error)throw error;
    setNotice('If the email is registered, check your inbox for a recovery link.');
   }
   setDone(true);
  }catch(err){setNotice(err.message)}finally{setBusy(false)}
 }
 return <main className="container py-5" style={{maxWidth:490}}>
 <form className="ps-card p-4" onSubmit={submit}>
 <h1 className="h3">{reset?'Choose a new password':'Recover your account'}</h1>
 {notice&&<p role="status" className="my-3">{notice}</p>}
 {!done&&<>{reset?['password','repeat'].map((name,i)=><label key={name} className="my-2">{i?'Repeat password':'New password'}<input name={name} type="password" className="form-control" autoComplete="new-password" minLength={8} required/></label>):<label>Email<input type="email" name="email" className="form-control" required autoComplete="email"/></label>}
 <button className="btn btn-primary my-3" disabled={busy}>{reset?'Save password':'Send recovery link'}</button></>}
 <Link to="/login">Return to sign in</Link>
 </form></main>
}
