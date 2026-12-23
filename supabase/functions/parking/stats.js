export async function analytics({sql,many,mine,admin,managed,edit,lock,add,a,id,b,post,check,num,money}){
 const lotId=id?a:b.lotId;
 const lot=lotId?await mine(lotId):null;
 if(post&&lotId)await lock(lotId);
 const scope=lot?sql`parkinglot_id=${lotId}`:managed;
 const slots=await many('slots',scope),rs=await many('reservations',scope);
 const now=Date.now();
 const reservedNow=new Set(rs.filter(r=>Date.parse(r.startTime)<=now&&now<Date.parse(r.endTime)&&
  (r.status==='confirmed'||(r.status==='pending'&&Date.parse(r.holdExpiresAt)>now))).map(r=>r.parkingSlot));
 for(const s of slots)if(s.status==='available'&&reservedNow.has(s._id))s.status='reserved';
 const count=(list,status)=>list.filter(r=>r.status===status).length;
 const percent=n=>Math.round(100*n/Math.max(rs.length,1));
 const paid=rs.filter(r=>r.paymentStatus==='paid'&&r.status==='completed');
 const sum=(rows,k)=>money(rows.reduce((n,r)=>n+Number(r[k]||0),0));
 const totalRevenue=sum(paid,'ownerAmount'),occupied=count(slots,'occupied'),occupancyPercent=Math.round(100*occupied/Math.max(1,slots.length));
 const health={totalSlots:slots.length,totalRevenue,occupancyRate:occupancyPercent,cancellationRate:percent(count(rs,'cancelled')),noShowRate:percent(count(rs,'no_show'))};
 const insights=slots.length?[`${occupied} of ${slots.length} bays are occupied.`,`${paid.length} completed paid visits.`]:[];
 if(a==='health')return {health,insights};
 if(a==='admin-dashboard'){
  check(admin,'Admin required',403);
  const users=await many('profiles');
  return {dashboard:{users:users.length,owners:users.filter(u=>u.role==='owner').length,lots:(await many('lots')).length,slots:slots.length,totalBookings:rs.length,activeBookings:count(rs,'active')+count(rs,'confirmed'),gmv:sum(paid,'totalAmount'),platformRevenue:sum(paid,'commission')}};
 }
 if(a==='dashboard'){
  function totals(days){
   const from=Math.floor((Date.now()+19800000)/86400000)*86400000-19800000-(days-1)*86400000;
   const rows=paid.filter(r=>Date.parse(r.actualCheckOut||r.endTime)>=from);
   const totalRevenue=sum(rows,'ownerAmount');
   return {totalRevenue,totalBookings:rows.length,avgBookingValue:money(totalRevenue/Math.max(1,rows.length)),totalDuration:rows.reduce((n,r)=>n+(Date.parse(r.endTime)-Date.parse(r.startTime))/3600000,0)};
  }
  return {dashboard:{...health,today:totals(1),week:totals(7),month:totals(30)}};
 }
 if(a==='insights')return {insights,topSlots:slots.map(s=>({_id:{slotNumber:s.slotNumber},uses:paid.filter(r=>r.parkingSlot===s._id).length})).filter(x=>x.uses).sort((x,y)=>y.uses-x.uses).slice(0,5)};
 check(lot);
 if(id==='occupancy')return {occupancy:{total:slots.length,occupied,available:count(slots,'available'),maintenance:count(slots,'maintenance'),reserved:count(slots,'reserved'),occupancyPercent}};
 const rate=lot.pricing.basePrice;
 if(id==='pricing-recommendation')return {pricing:{currentBasePrice:rate,suggestedPrice:money(rate*(occupancyPercent>=80?1.15:1)),demandLevel:occupancyPercent>=80?'High':'Normal',recommendation:occupancyPercent>=80?'Consider a 15% increase for new bookings.':'Keep the current rate.'}};
 check(post);
 if(a==='simulate-revenue'){
  const hours=paid.reduce((n,r)=>n+(Date.parse(r.endTime)-Date.parse(r.startTime))/3600000,0);
  const scenarioEstimated=money(hours*num(b.scenarioPrice)),currentEstimated=money(hours*rate);
  return {currentEstimated,scenarioEstimated,difference:money(scenarioEstimated-currentEstimated),historicalBookingsCount:paid.length,note:'Same historical hours, before fees.'};
 }
 if(id==='no-shows'){
  const missed=rs.filter(r=>r.status==='confirmed'&&Date.parse(r.startTime)<Date.now()-(lot.gracePeriodMinutes??15)*60000);
  for(const r of missed){
   await edit('reservations',r._id,{status:'no_show',passCode:null,gracePeriodPenalty:0,paymentStatus:r.paymentStatus==='due'?'cancelled':r.paymentStatus});
   await add('notifications',{recipient:r.commuter,title:'Reservation missed',message:'Your check-in window expired.',isRead:false});
  }
  return {count:missed.length,message:missed.length+' missed visits'};
 }
 if(id==='overstays'){
  const overdue=rs.filter(r=>r.status==='active'&&Date.parse(r.endTime)<Date.now()).map(r=>({_id:r._id,endTime:r.endTime}));
  return {overdue,count:overdue.length,message:overdue.length+' overdue sessions. No fee collected.'};
 }
 check(false,'Unknown analytics operation',404);
}
