'use strict';
const DAY = 86400000;
const MAX_DURATION = DAY * 7;
const error = (message, statusCode = 400) => Object.assign(new Error(message), { statusCode });
function interval(start, end, now = Date.now(), allowPast = false) {
  const a = new Date(start), b = new Date(end);
  if (!start || !end || !Number.isFinite(+a) || !Number.isFinite(+b) || +b <= +a || +b - +a > MAX_DURATION)
    throw error('Choose a valid booking period of at most seven days.');
  if (!allowPast && +a < +now - 60000) throw error('Choose an arrival time in the future.');
  if (!allowPast && +b <= +now) throw error('Departure must be in the future.');
  return { start: a, end: b };
}
function overlaps(a,b,c,d) { return +new Date(a) < +new Date(d) && +new Date(b) > +new Date(c); }
// All operating schedules are India local time (UTC+05:30), regardless of server timezone.
const INDIA_OFFSET = 330 * 60000;
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const timeMinutes = x => {
  if (typeof x !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(x)) return NaN;
  const [h,m] = x.split(':').map(Number); return h*60+m;
};
function windowsCover(start,end,rules) {
  if (!rules?.length) return true;
  const a = +start + INDIA_OFFSET, b = +end + INDIA_OFFSET;
  const first = Math.floor(a / DAY)*DAY - DAY;
  const windows = [];
  for(let day=first;day<=b;day+=DAY) {
    for(const rule of rules) {
      if (rule.days?.length && !rule.days.includes(DAYS[new Date(day).getUTCDay()])) continue;
      const open=timeMinutes(rule.startTime), close=timeMinutes(rule.endTime);
      if (!Number.isFinite(open)||!Number.isFinite(close)) continue;
      // 00:00–23:59 is the existing representation for all-day availability.
      const ending=close===1439 ? 1440 : close;
      if (open===ending) continue;
      windows.push([day+open*60000,day+(ending<=open?ending+1440:ending)*60000]);
    }
  }
  windows.sort((x,y)=>x[0]-y[0]);
  let covered=a;
  for(const [s,e] of windows) { if(s>covered) break; if(e>covered) covered=e; if(covered>=b) return true; }
  return false;
}
function availableDuring(lot,start,end) {
  if (lot.status !== 'active') return false;
  const hours=lot.operatingHours;
  if(hours && !hours.is24Hours && !windowsCover(start,end,[{startTime:hours.open,endTime:hours.close}])) return false;
  return windowsCover(start,end,lot.timeBasedInventory);
}
function quote(lot,slot,start,end) {
  const base=Number(lot.pricing?.basePrice ?? 0), surcharge=slot.type==='ev'?Number(lot.pricing?.evSurcharge ?? 0):slot.type==='premium'?Number(lot.pricing?.premiumSurcharge ?? 0):0;
  const rate=base+surcharge;
  if(!Number.isFinite(rate)||rate<0||rate>100000) throw error('Parking rate is not configured correctly.',409);
  const commissionRate=Number(lot.commissionRate ?? 0.12);
  if(!Number.isFinite(commissionRate)||commissionRate<0||commissionRate>1) throw error('Commission configuration is invalid.',409);
  const totalPaise=Math.round(rate*100*(end-start)/3600000);
  const commissionPaise=Math.round(totalPaise*commissionRate);
  return { hourlyRate:rate, lockedCommissionRate:commissionRate, totalAmount:totalPaise/100, commission:commissionPaise/100, ownerAmount:(totalPaise-commissionPaise)/100 };
}
function conflictQuery(slot,start,end,now=new Date(),except) {
  return {parkingSlot:slot, ...(except?{_id:{$ne:except}}:{}), $or:[
    {status:'active'},
    {status:'confirmed',startTime:{$lt:end},endTime:{$gt:start}},
    {status:'pending',holdExpiresAt:{$gt:now},startTime:{$lt:end},endTime:{$gt:start}}
  ]};
}
export {error,interval,overlaps,availableDuring,quote};
