import {error} from './rules.js';
const env=k=>globalThis.Deno?.env.get(k);
export const enabled=()=>Boolean(env('RAZORPAY_KEY_ID')&&env('RAZORPAY_KEY_SECRET')&&env('RAZORPAY_WEBHOOK_SECRET'));
async function gateway(path,body){
 if(!enabled())throw error('Online payment is not configured. Choose pay at garage.',503);
 const response=await fetch('https://api.razorpay.com/v1/'+path,{
  method:body?'POST':'GET',signal:AbortSignal.timeout(6000),
  headers:{Authorization:'Basic '+btoa(env('RAZORPAY_KEY_ID')+':'+env('RAZORPAY_KEY_SECRET')),'Content-Type':'application/json'},
  body:body?JSON.stringify(body):undefined
 });
 if(!response.ok)throw error('Payment provider unavailable. Check payment status before retrying.',502);
 return response.json();
}
async function verify(secret,text,hex){
 if(!secret||!/^([a-f0-9]{64})$/i.test(hex||''))throw error('Invalid signature',401);
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('HMAC',key,Uint8Array.from(hex.match(/../g),x=>parseInt(x,16)),enc.encode(text)))throw error('Invalid signature',401);
}
export async function order(r,edit){
 if(!enabled())throw error('Online payments unavailable',503);
 const amount=Math.round(r.totalAmount*100);
 if(amount<100)throw error('Use pay at garage for amounts under ₹1');
 const id=r.orderId||(await gateway('orders',{amount,currency:'INR',receipt:r._id})).id;
 if(!/^order_[a-zA-Z0-9]+$/.test(id))throw error('Invalid provider order',502);
 if(!r.orderId)await edit('reservations',r._id,{orderId:id});
 return {order_id:id,key:env('RAZORPAY_KEY_ID'),amount,currency:'INR'};
}
export async function checkout(sql,r,b){
 const id=b.razorpay_payment_id;
 if(!r.orderId||r.orderId!==b.razorpay_order_id||!/^pay_[a-zA-Z0-9]+$/.test(id))throw error('Payment order mismatch');
 await verify(env('RAZORPAY_KEY_SECRET'),r.orderId+'|'+id,b.razorpay_signature);
 const p=await gateway('payments/'+id);
 if(p.id!==id||p.order_id!==r.orderId||p.status!=='captured')throw error('Awaiting capture. Check My Bookings before paying again.',409);
 return capture(sql,p);
}
async function capture(sql,p){
 const [existing]=await sql`select * from reservations where doc->>'orderId'=${p.order_id}`;
 if(!existing)return {ignored:true};
 await sql`select pg_advisory_xact_lock(hashtextextended(${existing.doc.parkingLot},0))`;
 const [current]=await sql`select * from reservations where id=${existing.id}`;
 const r=current.doc;
 if(p.currency!=='INR'||p.amount!==Math.round(100*r.totalAmount)&&!r.onlinePaymentId)throw error('Payment amount mismatch',409);
 const [prior]=await sql`select doc from payments where doc->>'transactionId'=${p.id}`;
 if(prior)return {status:prior.doc.status};
 const valid=r.status==='pending'&&Date.parse(r.holdExpiresAt)>Date.now()&&Date.parse(r.endTime)>Date.now();
 const status=valid?'paid':'refund_required';
 await sql`insert into payments(doc) values(${sql.json({reservation:existing.id,commuter:r.commuter,parkingLot:r.parkingLot,amount:p.amount/100,transactionId:p.id,status,method:'razorpay'})})`;
 if(valid){
  const patch={paymentStatus:'paid',onlinePaymentId:p.id,amountPaid:p.amount/100,status:'confirmed',passCode:'PS-'+crypto.randomUUID().toUpperCase()};
  await sql`update reservations set doc=doc||${sql.json(patch)}::jsonb where id=${existing.id}`;
 }
 const [lot]=await sql`select owner_id from lots where id=${r.parkingLot}`;
 for(const recipient of [lot.owner_id,r.commuter]){
  await sql`insert into notifications(doc) values(${sql.json({recipient,isRead:false,title:valid?'Booking confirmed':'Payment requires refund',message:valid?'Payment captured. Your reservation has been updated.':'Payment arrived after the hold changed. Contact the garage with reference '+p.id,relatedEntity:{entityType:'Reservation',entityId:existing.id}})})`;
 }
 return {status};
}
export async function webhook(db,req){
 const raw=await req.text();
 await verify(env('RAZORPAY_WEBHOOK_SECRET'),raw,req.headers.get('x-razorpay-signature'));
 const e=JSON.parse(raw);
 return db.begin(async sql=>{
  await sql`set local search_path=parking,pg_catalog`;
  if(e.event==='payment.captured'){
   const p=e.payload.payment.entity;
   if(!p.order_id||p.status!=='captured')return {ignored:true};
   return capture(sql,p);
  }
  if(e.event==='refund.processed'){
   const refund=e.payload.refund.entity;
   const [payment]=await sql`select * from payments where doc->>'transactionId'=${refund.payment_id} and doc->>'method'='razorpay'`;
   if(!payment)return {ignored:true};
   await sql`select pg_advisory_xact_lock(hashtextextended(${payment.doc.parkingLot},0))`;
   const full=refund.amount===Math.round(payment.doc.amount*100);
   const status=full?'refunded':'partial_refund_review';
   await sql`update payments set doc=doc||${sql.json({status,refundId:refund.id})}::jsonb where id=${payment.id} and doc->>'status'<>'refunded'`;
   if(full)await sql`update reservations set doc=doc||'{"paymentStatus":"refunded","amountPaid":0}'::jsonb where id=${payment.reservation_id} and doc->>'onlinePaymentId'=${refund.payment_id}`;
   return {status};
  }
  return {ignored:true};
 });
}
