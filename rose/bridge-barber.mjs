import {open,watchNote} from './sdk.mjs?v=rose1';
import {sdkBase} from './site-config.mjs?v=rose1';
import {now,today} from './clock.mjs?v=rose1';
import {blank,apply,project,notice,isQueueNotice,pick,revision} from './core.mjs?v=rose1';
export async function connectBarber(ev){
 const {app,db,fs,pub,note}=await open(),a=await import(sdkBase+'firebase-auth.js'),auth=a.getAuth(app),ref=fs.doc(db,'shopQueue','main');
 let stop=[],busy=false,ok=false;
 a.onAuthStateChanged(auth,user=>{
  stop.forEach(f=>f());stop=[];ok=false;ev.auth(Boolean(user));if(!user)return;
  stop=[fs.onSnapshot(ref,{includeMetadataChanges:true},s=>{
   ok=!s.metadata.fromCache&&!s.metadata.hasPendingWrites;
   if(ok)ev.queue(s.exists()?s.data():blank(today()));else ev.stale();
  },e=>{ok=false;ev.error(e)}),watchNote(fs,note,ev)];
 });
 const guarded=async fn=>{if(!ok)throw Error('ยังไม่ได้เชื่อมต่อ รอข้อมูลล่าสุดก่อน');if(busy)throw Error('กำลังบันทึกรายการก่อนหน้า');busy=true;try{return await fn()}finally{busy=false}};
 const save=(tx,ref,old,next)=>{
  if(next){if(!old||old.message!==next.message||old.expiresAt!==next.expiresAt)tx.set(ref,next)}else if(old)tx.delete(ref);
 };
 const both=async tx=>{const q=await tx.get(ref),n=await tx.get(note);return [q.exists()?q.data():blank(today()),n.exists()?n.data():null]};
 return {
  login:(email,pw)=>a.signInWithEmailAndPassword(auth,email,pw),logout:()=>a.signOut(auth),
  check:async()=>{const s=await fs.getDocFromServer(ref);if(s.exists()){ok=true;ev.queue(s.data())}},
  // คิว สำเนาสาธารณะ และรายการข้าม บันทึกพร้อมกันทั้งหมดหรือไม่บันทึกเลย
  write:cmd=>guarded(()=>fs.runTransaction(db,async tx=>{
   const [s,old]=await both(tx),t=now(),out=apply(s,cmd,today(t),t);
   if(out.already)return {already:true,ticket:out.ticket};
   const action={restore:'restore',cancel:'cancel'}[cmd.type]||cmd.type,{next,trimmed}=notice(out.state,old,{action,arg:cmd.seen?.n,now:t});
   if(cmd.type!=='syncPublic')tx.set(ref,out.state);
   tx.set(pub,project(out.state));
   if(next)save(tx,note,old,next);else if(isQueueNotice(old))tx.delete(note);
   return {ticket:out.ticket,before:s,after:revision(out.state),trimmed};
  })),
  call:list=>guarded(()=>fs.runTransaction(db,async tx=>{
   const [s,old]=await both(tx),t=now(),{next}=notice(s,old,{callId:list.map(x=>pick(s,x).n),now:t});save(tx,note,old,next);return {};
  })),
  announce:data=>guarded(()=>fs.runTransaction(db,async tx=>{
   const [s,old]=await both(tx),{next,trimmed}=notice(s,old,{ordinaryOverride:data,now:now()});save(tx,note,old,next);return {trimmed};
  }))
 };
}
