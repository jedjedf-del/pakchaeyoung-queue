// หน้าลูกค้า: ไฟล์นี้มีแต่คำสั่งอ่าน ไม่มีคำสั่งเขียนหรือล็อกอิน
import {open,watchNote} from './sdk.mjs?v=rose1';
export async function connectCustomer(ev){
 const {fs,pub,note}=await open();
 watchNote(fs,note,ev);
 fs.onSnapshot(pub,{includeMetadataChanges:true},s=>{
  if(s.metadata.fromCache)ev.stale();else if(s.exists())ev.queue(s.data());else ev.error(Error('ยังไม่มีข้อมูลคิว'));
 },e=>ev.error(e));
 return {check:async()=>{const s=await fs.getDocFromServer(pub);if(s.exists())ev.queue(s.data())}};
}
