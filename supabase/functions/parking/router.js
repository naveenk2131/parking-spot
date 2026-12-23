import {order,enabled,checkout} from './payments.js';
import {error,interval,overlaps,availableDuring,quote} from './rules.js';
import {analytics} from './stats.js';
const check=(ok,msg='Invalid request',status=400)=>{if(!ok)throw error(msg,status)};
const pick=(o,keys)=>Object.fromEntries(keys.split(' ').filter(k=>Object.hasOwn(o,k)).map(k=>[k,o[k]]));
const money=x=>Math.round(x*100)/100;
const row=r=>r&&({...r.doc,_id:r.id,createdAt:r.created_at});
const str=(s,n=120)=>{check(typeof s==='string'&&s.trim()&&s.length<=n);return s.trim()};
const num=(v,min=0,max=100000)=>{check(v!==''&&v!=null&&Number.isFinite(+v)&&+v>=min&&+v<=max);return +v};
const code=()=>crypto.randomUUID().replaceAll('-','').slice(0,32).toUpperCase();
const distance=([x,y],lng,lat)=>{const r=Math.PI/180;return 12742000*Math.asin(Math.min(1,Math.sqrt(Math.sin((y-lat)*r/2)**2+Math.cos(y*r)*Math.cos(lat*r)*Math.sin((x-lng)*r/2)**2)))};
export async function route(sql,auth,method,path,b,q){
 const [area,a,id,action]=path.split('/'),uid=auth.id;
 const get=method==='GET',post=method==='POST',put=method==='PUT',patch=method==='PATCH',del=method==='DELETE';
 const one=async(t,k)=>{const r=row((await sql`select * from ${sql(t)} where id=${k||null}`)[0]);check(r,'Record not found',404);return r};
 const many=async(t,where=sql`true`)=>(await sql`select * from ${sql(t)} where ${where} order by created_at desc`).map(row);
 const add=async(t,d)=>row((await sql`insert into ${sql(t)}(doc) values(${sql.json(d)}) returning *`)[0]);
 const edit=async(t,k,d)=>row((await sql`update ${sql(t)} set doc=doc||${sql.json(d)}::jsonb where id=${k} returning *`)[0]);
 const lock=async k=>{await sql`select pg_advisory_xact_lock(hashtextextended(${k},0))`};
 const notify=(recipient,title,message,ref)=>add('notifications',{recipient,title,message,isRead:false,relatedEntity:{entityId:ref,entityType:title.startsWith('Service')?'ServiceBooking':'Reservation'}});
 const me=await one('profiles',uid),admin=me.role==='admin',owner=me.role==='owner';
 const allow=ok=>check(ok,'Permission denied',403);
 allow(me.isActive===true);
 const owns=l=>admin||(owner&&l.owner===uid);
 const mine=async k=>{const l=await one('lots',k);allow(owns(l));return l};
 const personal=sql`commuter_id=${uid}`,managed=admin?sql`true`:sql`parkinglot_id in (select id from lots where owner_id=${uid})`;
 const page=Math.max(1,parseInt(q.page)||1),limit=Math.min(100,Math.max(1,parseInt(q.limit)||20));
 const paginate=(arr,key)=>{const pages=Math.ceil(arr.length/limit),total=arr.length;return {[key]:arr.slice((page-1)*limit,page*limit),pages,total,page,pagination:{pages,totalPages:pages,total,page,limit}}};
 const profile={...me,email:auth.email};
 if(!get)await add('audit_log',{actor:uid,method,resource:area,operation:action||id||a||'create'});
 if(get&&['auth/me','users/profile'].includes(path))return {user:profile};
 if(put&&path==='users/profile'){
  const d=pick(b,'firstName lastName phone businessName address');
  for(const k of Object.keys(d))if(k!=='address')d[k]=['phone','businessName'].includes(k)&&!d[k]?'':str(d[k],150);
  return {user:await edit('profiles',uid,d)};
 }
 if(area==='admin'||(area==='users'&&a!=='favorites')){
  allow(admin);
  if(area==='users'&&put&&id==='status'){check(a!==uid&&typeof b.isActive==='boolean');return {user:await edit('profiles',a,{isActive:b.isActive})}}
  if(patch&&a==='parking'&&action==='commission')return {parkingLot:await edit('lots',id,{commissionRate:num(b.rate,.10,.15)})};
  check(get);
  if(area==='users'||a==='owners'){
   const users=(await many('profiles')).filter(u=>a==='owners'?u.role==='owner':(!q.role||u.role===q.role)&&[u.firstName,u.lastName,u.email].join(' ').toLowerCase().includes((q.search||'').toLowerCase()));
   return paginate(users,a?'items':'users');
  }
  check(['parking','bookings','payments'].includes(a));
  const records=await many({parking:'lots',bookings:'reservations',payments:'payments'}[a]);
  if(a==='bookings') for(const record of records)delete record.passCode;
  return paginate(records,'items');
 }
 if(area==='notifications'){
  const where=sql`recipient_id=${uid}`;
  if(get){const ns=await many('notifications',where);return {...paginate(ns,'notifications'),unread:ns.filter(n=>!n.isRead).length}}
  check(patch);
  await sql`update notifications set doc=doc||'{"isRead":true}'::jsonb where ${where} and ${a==='read-all'?sql`true`:sql`id=${a}`}`;return {};
 }
 const vehicle=async k=>{const v=await one('vehicles',k);allow(v.owner===uid&&!v.deleted);return v};
 if(area==='vehicles'){
  if(!get)await lock(uid);
  const vs=await many('vehicles',sql`owner_id=${uid} and doc->>'deleted' is distinct from 'true'`);
  if(get)return a?{vehicle:await vehicle(a)}:{vehicles:vs.sort((x,y)=>Number(y.isDefault)-Number(x.isDefault))};
  const old=a?await vehicle(a):{};
  if(del){
   await sql`update reservations set doc=doc||'{"status":"expired"}'::jsonb where commuter_id=${uid} and vehicle_id=${a} and doc->>'status'='pending' and (doc->>'holdExpiresAt')::timestamptz<=now()`;
   check(a&&!(await sql`select 1 from reservations where vehicle_id=${a} and doc->>'status' in ('active','pending','confirmed') union all select 1 from service_bookings where vehicle_id=${a} and doc->>'status' not in ('cancelled','completed')`).length,'Vehicle has outstanding bookings',409);
   await edit('vehicles',a,{deleted:true});return {};
  }
  check((post&&!a)||(put&&a));
  const d={...pick({...old,...b},'type make model year color isDefault'),licensePlate:str(b.licensePlate??old.licensePlate,25).toUpperCase(),owner:uid};
  for(const key of ['make','model','type','color'])check(d[key]==null||typeof d[key]==='string');
  d.isDefault=!vs.length||!!d.isDefault;
  if(d.isDefault)await sql`update vehicles set doc=doc||'{"isDefault":false}'::jsonb where owner_id=${uid}`;
  return {vehicle:a?await edit('vehicles',a,d):await add('vehicles',d)};
 }
 if(area==='users'&&a==='favorites'){
  if(put){await lock(uid);await one('lots',id);await sql`delete from favorites where ${personal} and parkinglot_id=${id}`;if(b.saved)await add('favorites',{commuter:uid,parkingLot:id});return {}}
  return {lots:await many('lots',sql`id in (select parkinglot_id from favorites where ${personal})`)};
 }
 const busy=async(k,start,end,except=null)=>(await sql`select 1 from reservations where parkingslot_id=${k} and id is distinct from ${except}::uuid and (doc->>'status'='active' or (starts<${end} and ends>${start} and (doc->>'status'='confirmed' or (doc->>'status'='pending' and (doc->>'holdExpiresAt')::timestamptz>now())))) limit 1`).length>0;
 const expire=async k=>sql`update reservations set doc=doc||'{"status":"expired"}'::jsonb where parkinglot_id=${k} and doc->>'status'='pending' and (doc->>'holdExpiresAt')::timestamptz<=now()`;
 if(area==='search'&&get){
  const {start,end}=interval(q.startTime||new Date(),q.endTime||new Date(Date.now()+3600000),Date.now(),true);
  const lots=await many('lots',a?sql`id=${a} and doc->>'status'='active'`:sql`doc->>'status'='active'`);
  const parkingLots=[];
  for(const l of lots){
   if(!a&&q.q&&![l.name,...Object.values(l.address)].join(' ').toLowerCase().includes(q.q.toLowerCase()))continue;
   if(q.maxPrice&&l.pricing.basePrice>+q.maxPrice)continue;
   if(q.lat&&q.lng){if(!l.location)continue;l.distance=distance(l.location.coordinates,+q.lng,+q.lat);if(l.distance>+(q.maxDistance||10000))continue}
   const where=sql`parkinglot_id=${l._id}`;
   const taken=new Set((await sql`select parkingslot_id from reservations where ${where} and (doc->>'status'='active' or (starts<${end} and ends>${start} and (doc->>'status'='confirmed' or (doc->>'status'='pending' and (doc->>'holdExpiresAt')::timestamptz>now()))))`).map(x=>x.parkingslot_id));
   const slots=(await many('slots',where)).map(s=>{const bookable=s.status==='available'&&!taken.has(s._id)&&availableDuring(l,start,end);return {...s,bookable,status:bookable?'available':s.status==='available'?'reserved':s.status}});
   const matches=slots.filter(s=>!q.type||q.type==='cars'||s.type===q.type);
   if(q.type&&q.type!=='cars'&&!matches.length)continue;
   l.availableSlots=matches.filter(s=>s.bookable).length;
   delete l.owner;
   if(a){const floors=(await many('floors',where)).map(f=>{const list=slots.filter(s=>s.floor===f._id);return {...f,slots:list,availableSlots:list.filter(s=>s.bookable).length}});return {parkingLot:l,floors,reviews:await many('reviews',where)}}
   parkingLots.push(l);
  }
  check(!a,'Garage unavailable',404);
  return {parkingLots:parkingLots.sort((x,y)=>Number(!!y.availableSlots)-Number(!!x.availableSlots)||(x.distance||0)-(y.distance||0))};
 }
 if(area==='parking'){
  allow(owner||admin);
  async function counted(lots){
   const counts=await sql`select parkinglot_id, floor_id,count(*)::int as n from slots s where ${managed} and s.doc->>'status'='available'
    and not exists(select 1 from reservations r where r.parkingslot_id=s.id and r.starts<=now() and r.ends>now()
      and (r.doc->>'status' in ('confirmed','active') or (r.doc->>'status'='pending' and (r.doc->>'holdExpiresAt')::timestamptz>now())))
    group by parkinglot_id,floor_id`;
   return lots.map(l=>({...l,availableSlots:counts.filter(c=>c.parkinglot_id===l._id||c.floor_id===l._id).reduce((n,c)=>n+c.n,0)}));
  }
  if(get&&a==='my-lots')return {parkingLots:await counted(await many('lots',admin?sql`true`:sql`owner_id=${uid}`))};
  if(a==='floors'||a==='slots'){
   const floor=a==='floors',table=floor?'floors':'slots';
   const old=post?{}:await one(table,id);
   const parent=!floor?await one('floors',old.floor||b.floor):null;
   const lot=await mine(parent?.parkingLot||old.parkingLot||b.parkingLot||b.parkingLotId);
   const k=lot._id;
   if(get&&floor&&action==='slots')return {slots:await many('slots',sql`floor_id=${id}`)};
   await lock(k);
   if(!post&&!floor)Object.assign(old,await one(table,id));
   if(floor){
    const d={parkingLot:k,label:str(b.label??old.label),floorNumber:num(b.floorNumber??old.floorNumber,-100,500),totalSlots:num(b.totalSlots??old.totalSlots,1)};
    return {floor:post?await add(table,d):await edit(table,id,d)};
   }
   const d={floor:parent._id,parkingLot:k,slotNumber:str(b.slotNumber??old.slotNumber,40),type:b.type??old.type??'standard',status:b.status??old.status??'available'};
   check(['standard','compact','accessible','ev','premium'].includes(d.type)&&['available','reserved','occupied','maintenance'].includes(d.status));
   if(post){
    const slots=await many('slots',sql`parkinglot_id=${k}`);
    check(slots.length<lot.totalCapacity&&slots.filter(s=>s.floor===parent._id).length<parent.totalSlots,'Capacity reached',409);
    return {slot:await add(table,d)};
   }
   check(patch);await expire(k);
   const claims=await many('reservations',sql`parkingslot_id=${id} and doc->>'status' in ('active','pending','confirmed')`);
   for(const r of claims){
    check(d.status==='maintenance'&&r.status!=='active','Cannot override an assigned bay',409);
    const candidates=await many('slots',sql`floor_id=${parent._id} and id<>${id} and doc->>'type'=${old.type} and doc->>'status'='available'`);
    let alt;for(const s of candidates)if(!await busy(s._id,r.startTime,r.endTime)){alt=s;break}
    check(alt,'No compatible replacement. Resolve the booking first.',409);
    await edit('reservations',r._id,{parkingSlot:alt._id,passCode:r.passCode?code():null});
    await notify(r.commuter,'Bay reassigned','Your new bay is '+alt.slotNumber+'. Reopen your pass.',r._id);
   }
   if(old.status!==d.status)await add('events',{parkingLot:k,parkingSlot:id,type:'MANUAL_STATUS',previous:old.status,status:d.status,actor:uid});
   return {slot:await edit(table,id,d)};
  }
  if(get){const [parkingLot]=await counted([await mine(a)]);return id==='floors'?{floors:await counted(await many('floors',sql`parkinglot_id=${a}`))}:{parkingLot}}
  if(!post)await lock(a);
  const old=post?{}:await mine(a);
  if(patch&&id==='deactivate'){
   await expire(a);
   check(!(await many('service_bookings',sql`parkinglot_id=${a} and doc->>'status' not in ('completed','cancelled')`)).length,'Resolve outstanding services first',409);
   check(!(await many('reservations',sql`parkinglot_id=${a} and doc->>'status' in ('active','confirmed','pending')`)).length,'Resolve outstanding reservations first',409);
   return {parkingLot:await edit('lots',a,{status:'inactive'})};
  }
  check(put||post);
  const d=pick({...old,...b},'description address amenities images operatingHours timeBasedInventory');
  for(const v of Object.values(d.address||{}))check(typeof v==='string'&&v.length<500);
  check(!d.amenities||Array.isArray(d.amenities)&&d.amenities.every(v=>typeof v==='string'));
  check(!d.timeBasedInventory||Array.isArray(d.timeBasedInventory)&&d.timeBasedInventory.every(v=>v&&Array.isArray(v.days)&&typeof v.startTime==='string'&&typeof v.endTime==='string'));
  const basePrice=num((b.pricing||old.pricing)?.basePrice);
  check(typeof d.address?.city==='string'&&typeof d.address.street==='string'&&d.address.city&&d.address.street&&Array.isArray(d.images||[])&&(d.images||[]).every(x=>typeof x==='string'&&x.startsWith('https://')));
  Object.assign(d,{name:str(b.name??old.name),owner:old.owner||uid,pricing:{basePrice,baseRate:basePrice,evSurcharge:num(b.pricing?.evSurcharge??old.pricing?.evSurcharge??0),premiumSurcharge:num(b.pricing?.premiumSurcharge??old.pricing?.premiumSurcharge??0)},totalCapacity:num(b.totalCapacity??old.totalCapacity,1),status:old.status||'active',commissionRate:old.commissionRate??.12});
  if(d.description!=null)check(typeof d.description==='string');
  if(b.lng!=null)d.location={type:'Point',coordinates:[num(b.lng,-180,180),num(b.lat,-90,90)]};
  return {parkingLot:post?await add('lots',d):await edit('lots',a,d)};
 }
 async function collect(r,service=false){
  const amount=money((service?r.amount:r.totalAmount)-(r.amountPaid||0));
  check(amount>=0&&b.received===true&&b.amount===amount,'Confirm the current balance received before completing.',409);
  if(amount>0)await add('payments',{[service?'serviceBooking':'reservation']:r._id,parkingLot:r.parkingLot,commuter:r.commuter,amount,transactionId:'SITE-'+code(),status:'paid',method:'at_garage',receivedBy:uid});
 }
 async function hydrate(r,operator=false){
  const item={...r,onlineAvailable:enabled(),parkingLot:await one('lots',r.parkingLot)};
  if(r.status==='completed'&&r.parkingSlot)item.reviewed=!!(await sql`select 1 from reviews where reservation_id=${r._id}`).length;
  if(r.parkingSlot)item.parkingSlot=await one('slots',r.parkingSlot);
  if(r.vehicle)item.vehicle=await one('vehicles',r.vehicle);
  if(r.premiumService)item.premiumService=await one('services',r.premiumService);
  if(operator){delete item.passCode;delete item.orderId;delete item.onlinePaymentId;item.commuter=pick(await one('profiles',r.commuter),'firstName lastName')}
  if(r.status==='pending'&&Date.parse(r.holdExpiresAt)<=Date.now())item.status='expired';
  return item;
 }
 if(area==='bookings'){
  if(get&&['my-bookings','owner-bookings'].includes(a)){
   const operator=a==='owner-bookings';if(operator)allow(owner||admin);
   const scope=operator?managed:personal;
   const [summary]=await sql`select count(*)::int as total,count(*) filter(where doc->>'status'='completed')::int as completed,count(*) filter(where doc->>'status'='confirmed' or (doc->>'status'='pending' and (doc->>'holdExpiresAt')::timestamptz>now()))::int as upcoming,coalesce(sum((doc->>'amountPaid')::numeric) filter(where doc->>'status' in ('confirmed','active','completed')),0)::float as spent from reservations where ${scope}`;
   const pages=Math.ceil(summary.total/limit);
   const result={summary,pagination:{page,pages,total:summary.total},reservations:(await sql`select * from reservations where ${scope} order by created_at desc,id limit ${limit} offset ${(page-1)*limit}`).map(row)};
   result.reservations=await Promise.all(result.reservations.map(r=>hydrate(r,operator)));return result;
  }
  if(get){const r=await one('reservations',a);allow(r.commuter===uid||admin);return {reservation:await hydrate(r,r.commuter!==uid)}}
  check(post);
  if(!a){
   allow(!owner);
   const {start,end}=interval(b.startTime,b.endTime);check(b.parkingLotId&&b.parkingSlotId&&b.vehicleId);
   await lock(uid);await lock(b.parkingLotId);await expire(b.parkingLotId);
   await vehicle(b.vehicleId);
   const lot=await one('lots',b.parkingLotId),slot=await one('slots',b.parkingSlotId);
   check(slot.parkingLot===lot._id&&slot.status==='available'&&availableDuring(lot,start,end)&&!await busy(slot._id,start,end),'Bay unavailable',409);
   const reservation=await add('reservations',{commuter:uid,parkingLot:lot._id,parkingSlot:slot._id,vehicle:b.vehicleId,startTime:start.toISOString(),endTime:end.toISOString(),holdExpiresAt:new Date(Date.now()+600000).toISOString(),status:'pending',paymentStatus:'pending',...quote(lot,slot,start,end)});
   return {reservation};
  }
  const gate=a==='check-in';
  const orig=gate?(await many('reservations',sql`doc->>'passCode'=${str(b.passCode).toUpperCase()}`))[0]:await one('reservations',a);
  check(orig,'Unknown pass',404);
  await lock(orig.parkingLot);await expire(orig.parkingLot);
  const r=await one('reservations',orig._id),lot=await one('lots',r.parkingLot),k=r._id;
  const start=new Date(r.startTime),end=new Date(r.endTime),now=Date.now();
  if(gate||id==='complete'){
   allow(owns(lot));
   check(gate?r.passCode===b.passCode.trim().toUpperCase()&&r.status==='confirmed'&&['paid','due'].includes(r.paymentStatus)&&start<=now&&now<end:r.status==='active','Invalid pass, time or visit status',409);
   if(gate)check((await one('slots',r.parkingSlot)).status==='available','Bay occupied',409);
   if(!gate)await collect(r);
   const reservation=await edit('reservations',k,{...(!gate?{paymentStatus:'paid',amountPaid:r.totalAmount}:{}),status:gate?'active':'completed',[gate?'actualCheckIn':'actualCheckOut']:new Date().toISOString()});
   await edit('slots',r.parkingSlot,{status:gate?'occupied':'available'});
   await add('events',{parkingLot:lot._id,parkingSlot:r.parkingSlot,reservation:k,type:gate?'SLOT_OCCUPIED':'SLOT_RELEASED'});
   await notify(r.commuter,gate?'Checked in':'Visit complete',lot.name,k);
   return {reservation,message:gate?'Checked in':'Checked out'};
  }
  allow(r.commuter===uid);
  if(id==='verify-payment')return checkout(sql,r,b);
  if(['order','pay'].includes(id)){
   if(id==='pay'&&r.status==='confirmed')return {reservation:r};
   check(r.status==='pending'&&Date.parse(r.holdExpiresAt)>now&&end>now&&availableDuring(lot,start,end),'Hold expired or unavailable',409);
   if(id==='order')return order(r,edit);
   check(!r.orderId,'Online checkout started. Complete it or cancel the hold first.',409);
   const reservation=await edit('reservations',k,{paymentStatus:'due',amountPaid:0,status:'confirmed',passCode:'PS-'+code()});
   await notify(lot.owner,'New reservation',lot.name+' · '+r.startTime,k);
   await notify(uid,'Reservation confirmed','Your digital pass is ready.',k);
   return {reservation};
  }
  if(id==='cancel'){
   check(['pending','confirmed'].includes(r.status)&&start>now,'Only future bookings can be cancelled',409);
   if(r.onlinePaymentId)await sql`update payments set doc=doc||'{"status":"refund_required"}'::jsonb where reservation_id=${k} and doc->>'status'='paid'`;
   const reservation=await edit('reservations',k,{status:'cancelled',paymentStatus:r.onlinePaymentId?'refund_required':'cancelled',passCode:null});
   await notify(lot.owner,'Reservation cancelled',lot.name,k);
   const waiters=await many('waitlist',sql`parkinglot_id=${lot._id} and doc->>'status'='waiting'`);
   let next;
   for(const w of waiters.reverse()){
    if(w.commuter!==r.commuter&&Date.parse(w.startTime)>now&&overlaps(start,end,w.startTime,w.endTime)&&availableDuring(lot,new Date(w.startTime),new Date(w.endTime))&&!await busy(r.parkingSlot,w.startTime,w.endTime)){next=w;break}
   }
   if(next){await edit('waitlist',next._id,{status:'notified'});await notify(next.commuter,'Availability changed','Check '+lot.name+' for a released bay.',k)}
   return {reservation};
  }
  check(id==='extend'&&['active','confirmed'].includes(r.status)&&end>now,'Cannot extend this visit',409);
  const next=interval(start,b.additionalEndTime,now,true).end;
  check(next>end&&availableDuring(lot,end,next)&&!await busy(r.parkingSlot,end,next,k),'Extension unavailable',409);
  const amount=money((next-end)*r.hourlyRate/3600000),fee=money(amount*r.lockedCommissionRate);
  await notify(lot.owner,'Visit extended',next.toISOString(),k);
  return {reservation:await edit('reservations',k,{paymentStatus:amount>0?'due':r.paymentStatus,endTime:next.toISOString(),totalAmount:money(r.totalAmount+amount),commission:money(r.commission+fee),ownerAmount:money(r.ownerAmount+amount-fee)})};
 }
 if(area==='waitlist'){
  if(get)return {waitlist:await Promise.all((await many('waitlist',personal)).map(w=>hydrate(w)))};
  allow(!owner&&!admin);check(post&&a==='join');
  const start=new Date(b.requestedDate+'T'+b.requestedStartTime+':00+05:30'),end=new Date(+start+num(b.requestedDuration,1,168)*3600000);
  interval(start,end);await one('lots',b.parkingLotId);await lock(uid);
  check(!(await sql`select 1 from waitlist where commuter_id=${uid} and parkinglot_id=${b.parkingLotId} and doc->>'startTime'=${start.toISOString()} and doc->>'status'='waiting'`).length,'Already on the waitlist',409);if(b.vehicleId)await vehicle(b.vehicleId);
  return {entry:await add('waitlist',{...pick(b,'requestedDate requestedStartTime requestedDuration'),parkingLot:b.parkingLotId,commuter:uid,vehicle:b.vehicleId||null,startTime:start.toISOString(),endTime:end.toISOString(),status:'waiting'})};
 }
 if(area==='reviews'){
  if(get)return {reviews:await many('reviews',sql`parkinglot_id=${id}`)};
  const r=await one('reservations',b.reservationId);allow(r.commuter===uid&&r.status==='completed');
  await lock(r.parkingLot);
  const review=await add('reviews',{commuter:uid,parkingLot:r.parkingLot,reservation:r._id,rating:num(b.rating,1,5),comment:String(b.comment||'').slice(0,1000)});
  const rs=await many('reviews',sql`parkinglot_id=${r.parkingLot}`);
  await edit('lots',r.parkingLot,{rating:{average:rs.reduce((n,x)=>n+x.rating,0)/rs.length,count:rs.length}});
  return {review};
 }
 if(area==='premium-services'){
  if(a==='owner'||put||del||(post&&a==='lot'))allow(owner||admin);
  if(get&&['lot','all','owner'].includes(a)&&(!id||id==='services'||a==='lot')){
   const services=await many('services',a==='owner'?managed:sql`doc->>'status'='ACTIVE' and parkinglot_id in (select id from lots where doc->>'status'='active') and ${a==='lot'?sql`parkinglot_id=${id}`:sql`true`}`);
   return {services:await Promise.all(services.filter(s=>!s.deleted).map(s=>hydrate(s)))};
  }
  if(get&&(a==='my-bookings'||a==='owner')){
   const list=await many('service_bookings',a==='owner'?managed:personal);
   if(id==='analytics'){
    const totals=new Map();
    for(const s of list.filter(s=>s.paymentStatus==='paid')){
     const group=totals.get(s.serviceType)||{_id:s.serviceType,totalRevenue:0,bookings:0};
     group.totalRevenue+=s.ownerAmount;group.bookings++;totals.set(s.serviceType,group);
    }
    const revenueData=[...totals.values()];return {revenueData,totalRevenue:revenueData.reduce((n,s)=>n+s.totalRevenue,0)};
   }
   return {bookings:await Promise.all(list.map(s=>hydrate(s,a==='owner')))};
  }
  if(patch&&(a==='bookings'||a==='owner')){
   const key=a==='owner'?action:id;
   await lock(key);const s=await one('service_bookings',key);
   if(a==='bookings'){
    allow(s.commuter===uid);check(s.status==='confirmed'&&Date.parse(s.startTime)>Date.now(),'Cancellation unavailable',409);
    const lot=await one('lots',s.parkingLot);
    await notify(lot.owner,'Service cancelled',s.serviceType,key);
    return {booking:await edit('service_bookings',key,{status:'cancelled',paymentStatus:'cancelled'})};
   }
   await mine(s.parkingLot);
   const steps=s.serviceType==='VALET'?['confirmed','vehicle_received','parked','ready_for_pickup','completed']:['confirmed','completed'];
   check(steps.includes(s.status)&&steps.indexOf(b.status)===steps.indexOf(s.status)+1,'Choose the next service status');
   check(Date.parse(s.startTime)<=Date.now(),'The service has not started yet',409);
   if(b.status==='completed')await collect(s,true);
   await notify(s.commuter,'Service update',b.status,key);
   return {booking:await edit('service_bookings',key,{status:b.status,...(b.status==='completed'?{paymentStatus:'paid',amountPaid:s.amount}:{})})};
  }
  if((post&&a==='book')||(get&&id==='availability')){
   const key=get?a:b.serviceId;
   if(!get){
    allow(!owner&&!admin);await lock(uid);
    const parent=await one('services',key);
    await lock(parent.parkingLot);await lock(key);
   }
   const svc=await one('services',key),lot=await one('lots',svc.parkingLot);
   const inputs=get?q:b,{start,end}=interval(inputs.startTime,inputs.endTime);
   const used=await many('service_bookings',sql`premiumservice_id=${key} and starts<${end} and ends>${start} and doc->>'status' not in ('cancelled','completed')`);
   // Capacity is concurrent demand, not the sum of adjacent sessions.
   const edges=used.flatMap(r=>[[Date.parse(r.startTime),1],[Date.parse(r.endTime),-1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
   let concurrent=0,peak=0;
   for(const [,change] of edges){concurrent+=change;peak=Math.max(peak,concurrent)}
   const available=!svc.deleted&&svc.status==='ACTIVE'&&availableDuring(lot,start,end)&&availableDuring({...svc,status:'active'},start,end)&&peak<svc.capacity;
   if(get)return {available,remaining:available?svc.capacity-peak:0};
   check(available&&svc.serviceType!=='PREMIUM_SLOT'&&svc.pricingType!=='per_kwh','Service unavailable. Reserve premium bays on the floor plan.',409);
   await vehicle(b.vehicleId);
   const pkgs=svc.serviceType==='CAR_WASH'?svc.carWashConfig?.packages||[]:[],pkg=pkgs.find(p=>p.name===b.selectedPackage?.name);
   check(!pkgs.length||pkg,'Choose a valid package');
   check(end-start>=(pkg?.duration||svc.duration||0)*60000,'Choose a longer time');
   const amount=money(num(pkg?.price??svc.price)*(svc.pricingType==='per_hour'?(end-start)/3600000:1)),commission=money(amount*lot.commissionRate);
   const booking=await add('service_bookings',{parkingLot:lot._id,commuter:uid,premiumService:key,vehicle:b.vehicleId,serviceType:svc.serviceType,startTime:start.toISOString(),endTime:end.toISOString(),amount,commission,ownerAmount:money(amount-commission),status:'confirmed',paymentStatus:'due',amountPaid:0,selectedPackage:pkg||null,passCode:'SVC-'+code()});
   await notify(lot.owner,'Service booked',svc.name,booking._id);return {booking};
  }
  check(put||del||(post&&a==='lot'));
  if(!post)await lock(a);
  const old=post?{}:await one('services',a),lot=await mine(post?id:old.parkingLot);
  if(del){
   check(!(await many('service_bookings',sql`premiumservice_id=${a} and doc->>'status' not in ('completed','cancelled')`)).length,'Complete outstanding services first',409);
   return {service:await edit('services',a,{deleted:true,status:'INACTIVE'})};
  }
  check(!old.deleted,'Service no longer exists',404);
  const d=pick({...old,...b},'serviceType name description price pricingType capacity duration operatingHours status requirements terms evConfig carWashConfig valetConfig premiumSlotConfig');
  d.operatingHours??={is24Hours:true};d.parkingLot=lot._id;d.name=str(d.name);d.price=num(d.price);d.capacity=num(d.capacity,1);d.status=d.status||'ACTIVE';
  check(['EV_CHARGING','VALET','CAR_WASH','PREMIUM_SLOT'].includes(d.serviceType)&&['ACTIVE','INACTIVE','MAINTENANCE'].includes(d.status)&&Number.isInteger(d.capacity)&&typeof d.pricingType==='string');
  return {service:post?await add('services',d):await edit('services',a,d)};
 }
 if(area==='ai'){
  const msg=str(b.message,600);
  const rs=await many('reservations',owner||admin?managed:personal);
  const paid=rs.filter(r=>r.paymentStatus==='paid');
  const reply=/refund|cancel/i.test(msg)?'Open My Bookings and choose a future visit to cancel. Paid cancellations go to the refund queue.':/price|revenue|spent|earn/i.test(msg)?'Your recorded parking total is ₹'+money(paid.reduce((n,r)=>n+(admin?r.commission:owner?r.ownerAmount:r.totalAmount),0)):rs.filter(r=>r.status==='confirmed').length+' confirmed reservations. '+(owner?'Open Bookings for arrivals.':'Use Find Parking to compare available bays.');
  return {reply};
 }
 if(area==='analytics'){
  allow(owner||admin);
  return analytics({sql,many,mine,admin,managed,edit,lock,add,a,id,b,post,check,num,money});
 }
 throw error('Route not found',404);
}
