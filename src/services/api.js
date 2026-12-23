import axios from 'axios';
import {supabase,url,key} from './supabase';
const api=axios.create({baseURL:url+'/functions/v1/parking',headers:{apikey:key},timeout:20000});
api.interceptors.request.use(async config=>{
 const {data:{session}}=await supabase.auth.getSession();
 if(!session)throw new Error('Please sign in again.');
 config.headers.Authorization='Bearer '+session.access_token;
 return config;
});
api.interceptors.response.use(r=>r,async e=>{
 if(e.response?.status===401){
 await supabase.auth.signOut({scope:'local'});
 if(!['/login','/register','/'].includes(window.location.pathname))window.location.replace('/login');
 }
 return Promise.reject(e);
});
export default api;
