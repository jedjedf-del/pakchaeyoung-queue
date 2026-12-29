// Queue messages use the existing public announcement channel and its existing two-field schema.
const marker='แจ้งคิวหน้าร้าน | ';
const sep='\nประกาศร้านเดิม: ';
const safeNumber=n=>Number.isSafeInteger(n)&&n>0;
const numbers=s=>s?s.split(',').map(Number).filter(safeNumber):[];
const sorted=a=>[...new Set(a)].sort((x,y)=>x-y);
const queueDay=now=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
const dayEnd=day=>Date.parse(day+'T23:59:59+07:00')+1000;
export function readQueueNotice(raw,now=Date.now()){
 if(!raw||typeof raw.message!=='string'||raw.expiresAt<=now)return {ordinary:null,queue:null};
 const lines=raw.message.split('\n'), m=lines[0].match(/^แจ้งคิวหน้าร้าน \| (\d{4}-\d{2}-\d{2}) \| รอบ (\d+)$/);
 if(!m)return {ordinary:raw,queue:null};
 const day=m[1],round=Number(m[2]),skip=lines[1]?.match(/^ข้ามชั่วคราว: ([0-9,]*)$/),call=lines[2]?.match(/^เรียกกลับร้าน: ([0-9,]*)$/);
 if(!skip||!call)return {ordinary:raw,queue:null};
 let ordinary=null; const i=raw.message.indexOf(sep);
 if(i>=0){const tail=raw.message.slice(i+sep.length); const e=tail.indexOf('\n');const expiry=Number(tail.slice(0,e));if(e>=0&&Number.isSafeInteger(expiry)&&expiry>now)ordinary={message:tail.slice(e+1),expiresAt:expiry}}
 return {ordinary,queue:day===queueDay(now)?{day,round,skipped:numbers(skip[1]),called:numbers(call[1])}:null};
}
export function nextQueueNotice(state,raw,{callId=null,clearCall=false,action='',arg=null,ordinaryOverride=undefined,now=Date.now()}={}){
 const prev=readQueueNotice(raw,now), ordinary=ordinaryOverride===undefined?prev.ordinary:ordinaryOverride;
 if(state.day!==queueDay(now)){if(callId!==null)throw Error('ข้อมูลคิวเป็นวันก่อน');return ordinary}
 const round=Number(state.round??1), active=state.items.filter(x=>['waiting','skipped'].includes(x.state)&&(x.round??1)===round);
 const ticket=x=>Number(x.ticket??x.n);
 let called=prev.queue?.day===state.day&&prev.queue?.round===round?prev.queue.called.filter(t=>active.some(x=>ticket(x)===t)):[];
 if(clearCall)called=[];
 if(['restore','cancel'].includes(action))called=called.filter(t=>!state.items.some(x=>x.n===arg&&ticket(x)===t));
 if(callId!==null){
   const ids=Array.isArray(callId)?callId:[callId];
   const items=ids.map(id=>active.find(x=>x.n===id));
   if(items.some(x=>!x))throw Error('บางคิวไม่ได้อยู่ในรายการรอหรือพักแล้ว กรุณาตรวจอีกครั้ง');
   called=sorted([...called,...items.map(ticket)]);
 }
 const skipped=sorted(active.filter(x=>x.state==='skipped').map(ticket).filter(safeNumber));
 if(!skipped.length&&!called.length)return ordinary;
 const msg=marker+state.day+' | รอบ '+round+'\nข้ามชั่วคราว: '+skipped.join(',')+'\nเรียกกลับร้าน: '+called.join(',')+'\nกรุณากลับมาที่ร้านและแจ้งช่างเมื่อมาถึง'+(ordinary?sep+ordinary.expiresAt+'\n'+ordinary.message:'');
 if(msg.length>500)throw Error('ข้อความแจ้งคิวยาวเกินไป กรุณาตรวจประกาศร้าน');
 return {message:msg,expiresAt:Math.max(dayEnd(state.day),ordinary?.expiresAt||0)};
}
