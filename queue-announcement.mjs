// Separate from queue transactions. Local expiry also works before a data refresh.
export const ANNOUNCEMENT_COLLECTION = 'shopAnnouncements';
export const ANNOUNCEMENT_ID = 'main';
export const MAX_AGE_MS = 31 * 86400000;
export function parseAnnouncement(data, now = Date.now()) {
  if (!data || typeof data.message !== 'string' || !Number.isSafeInteger(data.expiresAt)) return null;
  const message = data.message.trim();
  return message && message.length <= 500 && data.expiresAt > now ? { message, expiresAt:data.expiresAt } : null;
}
export function parseBangkokInput(value, now = Date.now()) {
  if (!/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(value)) return null;
  const ms = Date.parse(value + ':00+07:00');
  return Number.isSafeInteger(ms) && bangkokInput(ms) === value && ms > now && ms <= now + MAX_AGE_MS ? ms : null;
}
export function bangkokInput(ms) {
  return new Date(ms + 7 * 3600000).toISOString().slice(0, 16);
}
export function bindPublicAnnouncement({subscribe, box, text}) {
  let active = null, timer = null;
  const render = () => {
    clearTimeout(timer);
    const post = parseAnnouncement(active);
    text.textContent = post?.message || '';
    box.hidden = !post;
    if (post) timer = setTimeout(render, Math.min(60000, Math.max(5, post.expiresAt-Date.now())));
  };
  const stop = subscribe(data => { active=data; render(); }, () => { active=null; render(); });
  return () => { stop(); clearTimeout(timer); };
}
export function bindAnnouncementEditor({ subscribe, authWatch, save, remove, get }) {
  const form=get('announcementForm'), text=get('announcementText'), expiry=get('announcementExpiry');
  const post=get('announcementPost'), drop=get('announcementRemove'), status=get('announcementStatus');
  let stop=null, session=0, ready=false, busy=false, hasPost=false, dirty=false;
  const buttons=()=>{post.disabled=!ready||busy;drop.disabled=!ready||busy||!hasPost;};
  text.addEventListener('input',()=>{dirty=true});
  expiry.addEventListener('input',()=>{dirty=true});
  authWatch(user=>{
    session++; if(stop){stop();stop=null}
    ready=busy=hasPost=dirty=false;buttons();text.value='';expiry.value='';
    if(!user){status.textContent='';return}
    const ownSession=session;
    status.textContent='กำลังตรวจการเข้าถึงประกาศ…';
    stop=subscribe(data=>{
      if(ownSession!==session)return;
      ready=true;hasPost=!!data;buttons();
      if(!dirty&&!busy){
        text.value=typeof data?.message==='string'?data.message:'';
        expiry.value=Number.isSafeInteger(data?.expiresAt)?bangkokInput(data.expiresAt):bangkokInput(Date.now()+86400000);
        status.textContent=parseAnnouncement(data)?'มีประกาศแสดงอยู่':'ไม่มีประกาศแสดงอยู่';
      }
    },()=>{if(ownSession!==session)return;ready=false;buttons();status.textContent='ยังเข้าถึงประกาศไม่ได้ กรุณาตรวจสิทธิ์ของร้าน'});
  });
  const run=async(fn, done)=>{if(!ready||busy)return;const ownSession=session;busy=true;buttons();status.textContent='กำลังบันทึก…';
    try{await fn();if(ownSession!==session)return;dirty=false;status.textContent=done;}
    catch{if(ownSession===session)status.textContent='บันทึกไม่สำเร็จ กรุณาตรวจสิทธิ์และลองอีกครั้ง';}
    finally{if(ownSession===session){busy=false;buttons();}}
  };
  form.addEventListener('submit',e=>{
    e.preventDefault();const message=text.value.trim(),expiresAt=parseBangkokInput(expiry.value);
    if(!message||message.length>500||!expiresAt){status.textContent='ใส่ข้อความไม่เกิน 500 ตัวอักษร และเลือกเวลาหมดอายุภายใน 31 วัน';return}
    run(()=>save({message,expiresAt}),'โพสต์แล้ว ลูกค้าดูได้ผ่าน QR เดิม');
  });
  drop.addEventListener('click',()=>{if(!hasPost)return;run(async()=>{await remove();text.value='';expiry.value=bangkokInput(Date.now()+86400000);},'นำประกาศลงแล้ว');});
}
