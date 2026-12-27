const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const day = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'});
const shortDay = new Intl.DateTimeFormat('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'short'});
export function estimateClock(waitMinutes, now=Date.now()) {
 const n=Number(waitMinutes);
 if(!Number.isFinite(n))return '';
 const d=new Date(now+Math.max(0,n)*60000);
 return (day.format(d)===day.format(new Date(now))?'':shortDay.format(d)+' ')+clock.format(d)+' น.';
}
export function queueStartClock(current, previousMinutes, now=Date.now()) {
 const plus=Math.max(0,Number(previousMinutes)||0);
 const end=current&&Number(current.startedAt)>0
  ? Number(current.startedAt)+Math.max(0,Number(current.duration)||0)*60000 : now;
 return estimateClock((Math.max(now,end)-now)/60000+plus,now);
}
