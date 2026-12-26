export const blank=day=>({day,next:1,items:[],current:null,paused:false,closed:false,pauseUntil:null});
function ticketInRound(s) {
 return s.next - (s.roundStart ?? 1) + 1;
}
export const canStartRound=s=>s.current==null && !s.items.some(x=>['serving','waiting','skipped'].includes(x.state)) && ticketInRound(s)>1;
export const nextTicket=s=>canStartRound(s)?1:ticketInRound(s);
function beginRound(s){
 s.round = Number(s.round ?? 1) + 1;
 s.roundStart = s.next;
}

export function waiting(s){return s.items.filter(x=>x.state==='waiting').sort((a,b)=>(a.priority||0)-(b.priority||0)||a.n-b.n)}
export function transition(snapshot,type,arg,today,now=Date.now()) {
let s=structuredClone(snapshot ?? blank(today));if(!Array.isArray(s.items))throw Error('ข้อมูลคิวไม่ถูกต้อง');
if(s.day!==today&&!['reset','syncPublic'].includes(type))throw Error('ข้อมูลเป็นวันก่อน กรุณาตรวจสอบแล้วกดเริ่มวันใหม่');
const cur=()=>s.items.find(x=>x.n===s.current);
switch(type){
case 'syncPublic':break;
case 'newRound':
 if ((s.round ?? 1) !== arg) throw Error('รอบคิวเปลี่ยนแล้ว กรุณาดูเลขรอบล่าสุด');
 if (!canStartRound(s)) throw Error('ยังเริ่มรอบใหม่ไม่ได้: จัดการคิวเดิมให้หมดก่อน');
 beginRound(s);
 break;
case 'issue':{const duration=Number(arg?.minutes),nickname=String(arg?.nickname||'').trim().slice(0,24);if(![25,35,40,50].includes(duration))throw Error('เวลาไม่ถูกต้อง');if(s.paused||s.closed)throw Error('กำลังพักหรือปิดรับคิว');if(canStartRound(s))beginRound(s);const ticket=ticketInRound(s);s.items.push({ticket,round:s.round ?? 1,n:s.next++,state:'waiting',minutes:duration,nickname,created:now});break;}
case 'start':if(s.current!==null)throw Error('กรุณากดตัดเสร็จหรือข้ามคิวก่อน');{const x=arg==null?waiting(s)[0]:waiting(s).find(item=>item.n===arg);if(!x)throw Error(arg==null?'ไม่มีคิวรอ':'คิวนี้ไม่อยู่ในรายการรอแล้ว กรุณาตรวจคิวล่าสุด');x.state='serving';x.startedAt=now;s.current=x.n;}break;
case 'finish':{const x=cur();if(!x)throw Error('ยังไม่มีคิวที่กำลังตัด');x.state='done';x.finishedAt=now;x.actualMinutes=x.startedAt?Math.max(0,Math.round((x.finishedAt-x.startedAt)/60000)):null;s.current=null;}break;
case 'skip':{const x=cur();if(!x)throw Error('ยังไม่มีคิวที่กำลังตัด');x.state='skipped';s.current=null;}break;
case 'skipWaiting':{const x=waiting(s).find(item=>item.n===arg);if(!x)throw Error('คิวนี้ไม่อยู่ในรายการรอแล้ว');x.state='skipped';break;}
case 'restore':{const x=s.items.find(x=>x.n===arg&&x.state==='skipped');if(!x)throw Error('ไม่พบคิวข้าม');x.state='waiting';x.priority=-1;}break;
case 'cancel':{const x=s.items.find(x=>x.n===arg);if(!x)throw Error('ไม่พบคิว');x.state='cancelled';if(s.current===arg)s.current=null;}break;
case 'duration':{const x=cur();if(!x)throw Error('ยังไม่มีคิวที่กำลังตัด');if(![25,35,40,50].includes(arg))throw Error('เวลาไม่ถูกต้อง');x.minutes=arg;}break;
case 'pause':s.paused=true;s.pauseUntil=arg==null?null:now+arg*60000;break;
case 'resume':s.paused=false;s.pauseUntil=null;break;
case 'close':s.closed=true;break;
case 'reset':s=blank(today);break;
default:throw Error('คำสั่งไม่ถูกต้อง')}
return s;
}

