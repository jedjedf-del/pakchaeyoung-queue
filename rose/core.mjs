// ชั้นกันพลาดที่ครอบ "ระบบคิวเดิม" (queue-owner.mjs) ไว้ ไม่เขียนกติกาคิวใหม่
// หลัก: ทุกคำสั่งบอกว่าหน้าจอเห็นอะไรอยู่ ถ้าฐานข้อมูลเปลี่ยนไปแล้วจะไม่เดาให้
import {blank,transition,waiting} from '../queue-owner.mjs?v=rose1';
import {projectQueue} from '../queue-public.mjs?v=rose1';
import {nextQueueNotice,readQueueNotice} from '../queue-notice.mjs?v=rose1';
import {SEP,isQueueNotice,lastCall} from './call-time.mjs?v=rose1';
export {blank,waiting,isQueueNotice,lastCall};
const sortKeys=(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v;
export const revision=s=>JSON.stringify([s.day,s.next,s.round??1,s.roundStart??1,s.current,s.closed,s.paused,s.pauseUntil,s.items],sortKeys);
export const ANNOUNCE_MAX=250,ADDED_MAX=120;
const MOVED='คิวนี้เปลี่ยนไปแล้ว ดูรายการล่าสุดแล้วกดอีกครั้ง';
export const OLD_DAY='ข้อมูลเป็นของวันก่อน สำรองข้อมูลแล้วกดเริ่มวันใหม่';
// สิ่งที่หน้าจอเห็นตอนกด: กันเลขซ้ำข้ามวัน ข้ามรอบ และหลังเริ่มวันใหม่
export const seenOf=(s,x)=>({day:s.day,n:x.n,ticket:Number(x.ticket??x.n),round:x.round??1,created:x.created??0});
export function pick(s,seen){
 if(!seen||seen.day!==s.day)throw Error(MOVED);
 const x=s.items.find(i=>i.n===seen.n);
 if(!x||Number(x.ticket??x.n)!==seen.ticket||(x.round??1)!==seen.round||(x.created??0)!==seen.created)throw Error(MOVED);
 return x;
}
export function apply(snapshot,cmd,today,now){
 const s=snapshot??blank(today),t=cmd.type;
 if(!Array.isArray(s.items))throw Error('ข้อมูลคิวไม่ถูกต้อง');
 const go=(type,arg)=>transition(s,type,arg,today,now),done=(state,extra)=>({state,already:false,...extra}),same=extra=>({state:s,already:true,...extra});
 if(t==='syncPublic')return done(s);
 if(t==='reset'){
  if(s.day===today&&!s.items.length&&s.next===1&&!s.closed&&!s.paused)return same();
  if(cmd.stamp!==revision(s))throw Error('คิวเปลี่ยนไปหลังเปิดหน้ายืนยัน ตรวจสอบแล้วยืนยันใหม่อีกครั้ง');
  return done(go('reset'));
 }
 if(s.day!==today)throw Error(OLD_DAY);
 if(t==='undo'){
  if(cmd.before?.day!==today||cmd.after!==revision(s))throw Error('มีรายการใหม่หลังจากนั้นแล้ว เลิกทำไม่ได้');
  return done(structuredClone(cmd.before));
 }
 if(t==='issue'){
  const old=cmd.cid&&s.items.find(x=>x.cid===cmd.cid);if(old)return same({ticket:Number(old.ticket)});
  const n=go('issue',{minutes:cmd.minutes,nickname:cmd.nickname}),x=n.items[n.items.length-1];if(cmd.cid)x.cid=cmd.cid;
  return done(n,{ticket:x.ticket});
 }
 if(t==='pause'){if(s.paused)return same();const n=go('pause',null),c=n.items.find(x=>x.n===n.current);if(c)c.pausedAt=now;return done(n)}
 if(t==='resume'){if(!s.paused)return same();const n=go('resume'),c=n.items.find(x=>x.n===n.current);
  if(c?.pausedAt){c.startedAt=Number(c.startedAt)+Math.max(0,now-c.pausedAt);delete c.pausedAt}return done(n)}
 if(t==='close')return s.closed?same():done(go('close'));
 if(t==='reopen')return s.closed?done({...structuredClone(s),closed:false}):same();
 if(t==='newRound')return (s.round??1)===cmd.round+1?same():done(go('newRound',cmd.round));
 const x=pick(s,cmd.seen),ticket=cmd.seen.ticket,cur=s.current===x.n;
 if(t==='start'){
  if(cur)return same({ticket});if(x.state!=='waiting')throw Error(MOVED);
  if(s.paused)throw Error('ร้านพักเบรกอยู่ กดรับคิวต่อก่อนเริ่มตัด');
  const n=go('start',x.n),c=n.items.find(i=>i.n===x.n);delete c.addedMinutes;delete c.pausedAt;return done(n,{ticket});
 }
 if(t==='finish'){
  if(x.state==='done')return same({ticket});if(!cur)throw Error(MOVED);
  const n=go('finish'),c=n.items.find(i=>i.n===x.n);
  if(s.paused&&c.pausedAt)c.actualMinutes=Math.max(0,Math.round((c.pausedAt-c.startedAt)/60000));delete c.pausedAt;return done(n,{ticket});
 }
 if(t==='skip'){
  if(x.state==='skipped')return same({ticket});if(!cur&&x.state!=='waiting')throw Error(MOVED);
  const n=cur?go('skip'):go('skipWaiting',x.n),c=n.items.find(i=>i.n===x.n);delete c.pausedAt;return done(n,{ticket});
 }
 if(t==='restore'){if(x.state==='waiting')return same({ticket});if(x.state!=='skipped')throw Error(MOVED);return done(go('restore',x.n),{ticket})}
 if(t==='cancel'){if(x.state==='cancelled')return same({ticket});if(!['waiting','skipped'].includes(x.state))throw Error(MOVED);return done(go('cancel',x.n),{ticket})}
 if(t==='extend'){
  if(!cur||![5,10].includes(cmd.by))throw Error(MOVED);const have=x.addedMinutes||0;
  if(have===cmd.from+cmd.by)return same({ticket});if(have!==cmd.from)throw Error(MOVED);
  if(have+cmd.by>ADDED_MAX)throw Error('เพิ่มเวลาได้ไม่เกิน '+ADDED_MAX+' นาที');
  const n=structuredClone(s);n.items.find(i=>i.n===x.n).addedMinutes=have+cmd.by;return done(n,{ticket});
 }
 throw Error('คำสั่งไม่ถูกต้อง');
}
// เอกสารสาธารณะใช้ช่องเดิมทุกช่อง แค่รวมเวลาที่ช่างกดเพิ่ม
export function project(s){
 const p=projectQueue(s),c=s.items.find(x=>x.n===s.current),add=c?.addedMinutes||0;
 if(p.current&&add){p.current.estimateMinutes+=add;if(p.current.estimateEndAt)p.current.estimateEndAt+=add*60000}
 return p;
}
const POLITE='\nกรุณากลับมาที่ร้านและแจ้งช่างเมื่อมาถึง',LAST='\nเรียกล่าสุด: ';
const clock=t=>new Date(t+7*3600000).toISOString().slice(11,19);
// ใช้ข้อความรูปแบบเดิมที่หน้าเก่าอ่านได้ แต่ประกาศยาวต้องไม่ทำให้ข้ามคิวไม่ได้
export function notice(state,raw,opts={}){
 const now=opts.now,prev=readQueueNotice(raw,now),ordinary=opts.ordinaryOverride===undefined?prev.ordinary:opts.ordinaryOverride;
 const q=nextQueueNotice(state,raw,{...opts,ordinaryOverride:null});
 if(!q)return {next:ordinary??null,trimmed:false};
 const calls=/\nเรียกกลับร้าน: \d/.test(q.message),last=opts.callId!=null?now:prev.queue?lastCall(raw):0;
 let head=q.message+(calls&&last?LAST+clock(last):''),trimmed=false,tail='';
 if(ordinary){
  const pre=SEP+ordinary.expiresAt+'\n';let text=ordinary.message;
  if((head+pre+text).length>500)head=head.replace(POLITE,'');
  const room=500-(head+pre).length;
  if(text.length>room){trimmed=true;text=room>20?text.slice(0,room-1)+'…':''}
  if(text)tail=pre+text;
 }
 return {next:{message:head+tail,expiresAt:Math.max(q.expiresAt,ordinary?.expiresAt||0)},trimmed};
}
export {readQueueNotice};
