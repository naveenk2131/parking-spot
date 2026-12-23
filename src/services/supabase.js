import {createClient} from '@supabase/supabase-js';
export const url=process.env.REACT_APP_SUPABASE_URL;
export const demo=url==='http://127.0.0.1:54321';
export const key=demo ? document.querySelector('meta[name="parking-demo-key"]')?.content : process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;
if (demo && !key) throw new Error('Use npm run demo to open the local application.');
if(!demo && !key?.startsWith('sb_publishable_')) throw new Error('Configure the public Supabase key');
export const supabase=createClient(url,key);
export async function uploadPhoto(file){
 if(!file||file.size>4194304||!['image/png','image/jpeg','image/webp'].includes(file.type))throw new Error('Choose a JPEG, PNG or WebP up to 4 MB.');
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)throw new Error('Sign in first');
 const bucket=supabase.storage.from('garage-photos');
 const path=user.id+'/'+crypto.randomUUID()+'.'+file.type.split('/')[1];
 const {error}=await bucket.upload(path,file);
 if(error)throw error;
 return bucket.getPublicUrl(path).data.publicUrl;
}
export function subscribe(){
 let timer;
 const channel=supabase.channel('parking-changes').on('postgres_changes',{event:'INSERT',schema:'public',table:'parking_updates'},({new:row})=>{
 if(row.kind==='inventory'){
   clearTimeout(timer);
   timer=setTimeout(()=>window.dispatchEvent(new Event('ps-inventory')),200);
 }else window.dispatchEvent(new Event('ps-notifications'));
 }).subscribe();
 return ()=>{clearTimeout(timer);supabase.removeChannel(channel)};
}
