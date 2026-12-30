import {nowOverride} from './site-config.mjs?v=rose1';
// ใช้เวลาไทยเสมอ และแก้ให้เมื่อนาฬิกาเครื่องคลาดจากเซิร์ฟเวอร์ที่ให้หน้าเว็บ
let offset=0;
export const now=()=>nowOverride?nowOverride():Date.now()+offset;
const D=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'});
const H=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export const today=(t=now())=>D.format(t);
export const hm=t=>H.format(t)+' น.';
export const at=(day,time)=>Date.parse(day+'T'+time+':00+07:00');
export const thaiDay=day=>new Date(day+'T12:00:00+07:00').toLocaleDateString('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'short',year:'numeric'});
// คำตอบจากแคชอาจเก่าได้ราว 10 นาที จึงแก้เฉพาะเมื่อมั่นใจว่านาฬิกาผิดจริง
export function clockOffset(dateHeader,age,local){
 const server=Date.parse(dateHeader||'');if(!Number.isFinite(server))return 0;
 const diff=server-local,cached=age!=null&&Number(age)!==0;
 return Math.abs(diff)>(cached?15:1)*60000?diff:0;
}
export async function syncClock(){
 if(nowOverride)return;
 try{const r=await fetch(location.pathname+'?clock='+Date.now(),{method:'HEAD',cache:'no-store'});
  offset=clockOffset(r.headers.get('date'),r.headers.get('age'),Date.now())}catch{}
}
