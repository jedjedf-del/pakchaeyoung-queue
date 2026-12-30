// ต่อ Firestore เอกสารเดิม 3 ฉบับ: shopQueue/main, shopQueuePublic/main, shopAnnouncements/main
import {firebaseConfig,sdkBase} from './site-config.mjs?v=rose1';
export async function open(){
 if(!firebaseConfig)throw Object.assign(Error('ยังไม่ได้ใส่ค่าระบบของร้าน'),{code:'not-configured'});
 const [{initializeApp},fs]=await Promise.all([import(sdkBase+'firebase-app.js'),import(sdkBase+'firebase-firestore.js')]);
 const app=initializeApp(firebaseConfig),db=fs.getFirestore(app);
 return {app,db,fs,pub:fs.doc(db,'shopQueuePublic','main'),note:fs.doc(db,'shopAnnouncements','main')};
}
export const watchNote=(fs,ref,ev)=>fs.onSnapshot(ref,s=>ev.notice(s.exists()?s.data():null),e=>ev.noticeError(e));
