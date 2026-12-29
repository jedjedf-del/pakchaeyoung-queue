import {preview} from './sakura-runtime.mjs';
import {blank, nextTicket, waiting, transition} from './queue-owner.mjs?v=skip-20261226';
import {projectQueue, asLocalQueue} from './queue-public.mjs';
import {parseAnnouncement, parseBangkokInput, bangkokInput} from './queue-announcement.mjs';
import {readQueueNotice,nextQueueNotice} from './queue-notice.mjs?v=atomic-20261229';
const date = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format();
const row = x => ({id:x.n,number:Number(x.ticket??x.n),name:x.nickname??'',duration:Number(x.minutes)||35,startedAt:Number(x.startedAt)||0});
const emptyAnnouncement = () => ({active:false,text:'',expires:''});
function presentation(s, owner) {
 const current = s.items.find(x=>x.n===s.current);
 return {shopStatus:s.closed?'CLOSED':s.paused?'PAUSED':'OPEN',round:s.round??1,nextTicket:owner?nextTicket(s):1,
   currentQueue:current?row(current):null, waitingQueues:waiting(s).map(row),
   skippedQueues:owner?s.items.filter(x=>x.state==='skipped').map(row):[], completedToday:owner?s.items.filter(x=>x.state==='done').length:0, queueDay:s.day};
}
function synthetic() {
 const day=date(), now=Date.now();
 return {...blank(day),next:4,current:1,items:[
  {n:1,ticket:1,state:'serving',minutes:35,startedAt:now-12*60000},
  {n:2,ticket:2,state:'waiting',minutes:25},{n:3,ticket:3,state:'waiting',minutes:40}]};
}
export async function connect(role, events) {
 const owner=role==='barber';
 let snapshot, notice, stopQueue=()=>{}, stopNotice=()=>{}, authorized=false, busy=false;
 const report = () => {const {ordinary,queue}=readQueueNotice(notice);events.notice({...ordinary?{active:true,text:ordinary.message,expires:bangkokInput(ordinary.expiresAt),expiresAt:ordinary.expiresAt}:emptyAnnouncement(),queueNotice:queue})};
 const update = (s, ready=true) => {
  snapshot=s;
  const display=!owner && s.day!==date()?{...blank(date()),closed:true}:s;
  events.queue(presentation(display,owner),ready);
 };
 const emitCustomer = data => {
  const view=asLocalQueue(data);
  update({...view,round:data.round});
 };
 const sendError=(e,where)=>events.error(e,where);
 const validateWrite=()=>{if(!owner||!authorized||!snapshot||busy) throw Error('กรุณาเชื่อมต่อด้วยบัญชีหน้าช่างก่อน');};
 const noticeData=(message,input)=>{
  const expiresAt=parseBangkokInput(input);
  if(!message||message.length>500||!expiresAt||expiresAt<=Date.now()||expiresAt>Date.now()+31*86400000) throw Error('กรุณาใส่ข้อความไม่เกิน 500 ตัวอักษรและเลือกเวลาหมดอายุภายใน 31 วัน');
  return {message,expiresAt};
 };
 // Reopen preserves everything else. The existing transition handles all standard actions.
 const apply=(s,action,arg)=>{
  if(action==='reopen') {
   if(!s||s.day!==date()) throw Error('กรุณาตรวจสอบวันที่คิวก่อนเปิดรับคิว');
   return {...s,closed:false};
  }
  if(action==='reset' && (!s || arg!==revision(s))) throw Error('คิวเปลี่ยนแล้ว กรุณาตรวจสอบและยืนยันอีกครั้ง');
  return transition(s,action,arg,date());
 };
 const revision = s => JSON.stringify([s.day,s.next,s.round??1,s.current,s.closed,s.paused,s.pauseUntil,s.items],(_,value)=>value && typeof value==='object' && !Array.isArray(value) ? Object.fromEntries(Object.keys(value).sort().map(key=>[key,value[key]])) : value);
 const guarded = async fn=>{validateWrite();busy=true;try{return await fn()}finally{busy=false}};
 const backup = () => {validateWrite(); return structuredClone(snapshot);};
 if(preview){
  const key='sakura-preview-v2';
  const read=()=>JSON.parse(localStorage.getItem(key)||'null')??{queue:synthetic(),notice:null};
  if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(read()));
  const emit=()=>{const d=read();if(owner){if(authorized)update(d.queue)}else emitCustomer(projectQueue(d.queue));notice=parseAnnouncement(d.notice); report()};
  const write=fn=>{const d=read();fn(d);localStorage.setItem(key,JSON.stringify(d));emit()};
  addEventListener('storage',e=>{if(e.key===key)emit()});
  if(owner) events.auth(false);else emit();
  return {
   login:async()=>{if(!owner)return;authorized=true;events.auth(true);emit()},
   logout:async()=>{authorized=false;snapshot=null;events.auth(false)},
   write:(action,arg)=>guarded(()=>write(d=>{if(action==='callTicket'){d.notice=nextQueueNotice(d.queue,d.notice,{callId:arg});return}d.queue=apply(d.queue,action,arg);try{d.notice=nextQueueNotice(d.queue,d.notice,{action,arg})}catch(e){events.error(e,'noticeWrite')}})),
   post:(msg,input)=>guarded(()=>write(d=>{d.notice=noticeData(msg,input)})),
   clear:()=>guarded(()=>write(d=>{d.notice=null})),backup, stamp:()=>revision(backup())
  };
 }
 const sdk='https://www.gstatic.com/firebasejs/12.4.0/';
 const [{initializeApp},fs]=await Promise.all([import(sdk+'firebase-app.js'),import(sdk+'firebase-firestore.js')]);
 const firebase=initializeApp({apiKey:'AIzaSyBHl0bgvwRxvp4tJkIoQiBD_tpSr6OTfao',authDomain:'pakchaeyoung-queue.firebaseapp.com',projectId:'pakchaeyoung-queue',appId:'1:432679835961:web:3a3b63d953b9d0757af0e8'});
 const db=fs.getFirestore(firebase), publicRef=fs.doc(db,'shopQueuePublic','main'), noticeRef=fs.doc(db,'shopAnnouncements','main');
 const subscribeNotice=()=>fs.onSnapshot(noticeRef,s=>{notice=parseAnnouncement(s.exists()?s.data():null);report()},e=>sendError(e,'notice'));
 if(!owner){
  subscribeNotice();
  fs.onSnapshot(publicRef,{includeMetadataChanges:true},s=>{
   if(s.exists()&&!s.metadata.fromCache)emitCustomer(s.data());
   else if(!s.metadata.fromCache)sendError(Error('ยังไม่มีข้อมูลคิว'),'queue');
   else events.stale();
  },e=>sendError(e,'queue'));
  return {};
 }
 const a=await import(sdk+'firebase-auth.js'), auth=a.getAuth(firebase), ref=fs.doc(db,'shopQueue','main');
 a.onAuthStateChanged(auth,user=>{
  stopQueue();stopNotice();authorized=false;snapshot=null;events.auth(Boolean(user));
  if(!user)return;
  stopQueue=fs.onSnapshot(ref,{includeMetadataChanges:true},s=>{
   authorized=!s.metadata.fromCache&&!s.metadata.hasPendingWrites;
   update(s.exists()?s.data():blank(date()),authorized);
  },e=>{authorized=false;snapshot=null;sendError(e,'queue')});
  stopNotice=subscribeNotice();
 });
 return {
  login:(email,pw)=>a.signInWithEmailAndPassword(auth,email,pw),
  logout:()=>a.signOut(auth),
  write:(action,arg)=>guarded(async()=>{
    // Calling is an announcement only; never starts a haircut or alters the queue.
    const syncNotice=(opts)=>fs.runTransaction(db,async tx=>{
      const qs=await tx.get(ref), ns=await tx.get(noticeRef);
      const old=ns.exists()?ns.data():null;
      const next=nextQueueNotice(qs.exists()?qs.data():blank(date()),old,opts);
      if(next&&(!old||next.message!==old.message||next.expiresAt!==old.expiresAt))tx.set(noticeRef,next);
      else if(!next&&old&&(opts.ordinaryOverride!==undefined||old.message?.startsWith('แจ้งคิวหน้าร้าน | ')))tx.delete(noticeRef);
    });
    if(action==='callTicket'){await syncNotice({callId:arg});return}
    // Commit queue and its public skipped/called projection atomically.
    await fs.runTransaction(db,async tx=>{
      const snap=await tx.get(ref), ns=await tx.get(noticeRef);
      const value=apply(snap.exists()?snap.data():blank(date()),action,arg);
      const old=ns.exists()?ns.data():null;
      const next=nextQueueNotice(value,old,{action,arg});
      if(action!=='syncPublic')tx.set(ref,value);
      tx.set(publicRef,projectQueue(value));
      if(next&&(!old||next.message!==old.message||next.expiresAt!==old.expiresAt))tx.set(noticeRef,next);
      else if(!next&&old&&old.message?.startsWith('แจ้งคิวหน้าร้าน | '))tx.delete(noticeRef);
    });
  }),
  post:(msg,input)=>guarded(()=>fs.runTransaction(db,async tx=>{
    const qs=await tx.get(ref),ns=await tx.get(noticeRef);
    const next=nextQueueNotice(qs.exists()?qs.data():blank(date()),ns.exists()?ns.data():null,{ordinaryOverride:noticeData(msg,input)});
    if(next)tx.set(noticeRef,next);else if(ns.exists())tx.delete(noticeRef);
  })),
  clear:()=>guarded(()=>fs.runTransaction(db,async tx=>{
    const qs=await tx.get(ref),ns=await tx.get(noticeRef);
    const next=nextQueueNotice(qs.exists()?qs.data():blank(date()),ns.exists()?ns.data():null,{ordinaryOverride:null});
    if(next)tx.set(noticeRef,next);else if(ns.exists())tx.delete(noticeRef);
  })),backup,stamp:()=>revision(backup())
 };
}
