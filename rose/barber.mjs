import {connectBarber} from './bridge-barber.mjs?v=rose1';
import {analyticsUrl} from './site-config.mjs?v=rose1';
import {now,today,hm,at,thaiDay,syncClock} from './clock.mjs?v=rose1';
import {seenOf,revision,ANNOUNCE_MAX} from './core.mjs?v=rose1';
import {nextTicket,canStartRound} from '../queue-owner.mjs?v=rose1';
import {$,esc,ic,fromPrivate,wait,held,cur,used,left,eta,live,stat,head,gauge,SKY,mood,setSky,sheetBox,mount,watchAlive} from './ui.mjs?v=rose1';
const M=60000,U={tab:'q',open:{},sheet:null,toast:null,min:35,name:'',draft:'',exp:'0',login:null,err:''};
let S=null,raw=null,net='load',seenAt=0,api=null,busy=false,lock=0,shown=null,lastUndo=null,cid=null,annReady=false;
const uid=()=>globalThis.crypto?.randomUUID?.()??now().toString(36)+Math.random().toString(36).slice(2,10);
const oldDay=()=>S&&S.day!==today();
const off=()=>net!=='live'||busy||oldDay();
function row(q,t,x){const s=x.state,w=wait(q),i=w.indexOf(x),c=q.called[x.n],k='o'+x.n,op=U.open[k],D=off()?'disabled':'';
 const lab=s==='serving'?'กำลังตัด':s==='skipped'?(c?'เรียกกลับแล้ว':'ข้ามชั่วคราว'):c?'เรียกกลับแล้ว':i===0?'ถัดไป':'รอคิว',m=eta(q,t,x.n);
 const sub=(x.name?esc(x.name)+' · ':'')+(s==='waiting'&&!q.paused&&!oldDay()?`รอ ~${m} · ตัด ${x.minutes} นาที`:'ตัด '+x.minutes+' นาที');
 const e=oldDay()?'':s==='serving'?(q.paused?'<small>พักเบรก</small>':used(q,t)>x.minutes?`<b>เกิน ${used(q,t)-x.minutes} นาที</b>`:`<b>เหลือ ~${left(q,t)} นาที</b>`):s==='skipped'&&c>1?`<small>เรียก ${hm(c)}</small>`:'';
 const ax=s==='serving'?`<div class="ax"><button class="b" data-a="add" data-n="5" ${D}>+5 นาที</button><button class="b w" data-a="skip" data-n="${x.n}" ${D}>${ic('skip')}ข้ามคิวนี้</button></div>`:`<div class="ax"><button class="b p" data-a="start" data-n="${x.n}" ${D||q.current!=null||s==='skipped'||q.paused?'disabled':''}>${ic('cut')}ตัดเลย</button><button class="b" data-a="call" data-n="${x.n}" ${D}>${ic('bell')}เรียกกลับร้าน</button>${s==='skipped'?`<button class="b" data-a="restore" data-n="${x.n}" ${D}>${ic('undo')}เรียกคืน</button>`:`<button class="b w" data-a="skip" data-n="${x.n}" ${D}>${ic('skip')}ข้ามคิว</button>`}<button class="b d" data-a="ask" data-n="cancel:${x.n}" ${D}>${ic('x')}ยกเลิกคิว</button></div>`;
 const quick=s==='waiting'?`<button class="b w" data-a="skip" data-n="${x.n}" aria-label="ข้ามคิว ${x.ticket}" ${D}>ข้าม</button>`:s==='skipped'&&!op?`<button class="b p" data-a="restore" data-n="${x.n}" aria-label="เรียกคืน ${x.ticket}" ${D}>${ic('undo')}เรียกคืน</button><button class="b ic1" data-a="call" data-n="${x.n}" aria-label="เรียกคิว ${x.ticket} กลับร้าน" ${D}>${ic('bell')}</button>`:'';
 return`<div class="S-${s}">${quick?`<div class="sw ${s==='skipped'?'two':''}">`:''}<button class="rw" ${quick?'style="padding-right:4px"':''} data-a="open" data-n="${k}" aria-expanded="${!!op}"><span class="n">${x.ticket}</span><span><b class="s">${lab}${s==='waiting'&&!q.paused&&!oldDay()?` <span style="font-weight:400;font-size:13px;color:var(--mut)">ราว ${hm(t+m*M)}</span>`:''}</b><small>${sub}</small></span><span class="e">${e}</span></button>${quick?quick+'</div>':''}${op?ax:''}</div>`}
function html(){
 const eye=`<a class="ib" href="./index.html" aria-label="ดูหน้าลูกค้า">${ic('eye')}</a>`;
 if(U.login!==true)return`<div class="v o">${head('หน้าช่าง','off',eye)}<div class="lg">${U.login===null?`<p>${esc(U.err||'กำลังเชื่อมระบบล็อกอิน…')}</p>${U.err?'<button class="b" data-a="reload">ลองใหม่</button>':''}`:`<h2>เข้าสู่ระบบหน้าช่าง</h2><form id="lf"><label>อีเมล<input class="in" id="em" type="email" name="email" required autocomplete="username"></label><label>รหัสผ่าน<input class="in" id="pw" type="password" name="password" required autocomplete="current-password"></label><p class="er" role="alert">${esc(U.err)}</p><button class="b p" type="submit">เข้าสู่ระบบ</button></form>`}</div></div>`;
 if(!S)return`<div class="v o">${head('รอข้อมูล','off',eye)}<div class="lg"><h2>${net==='error'?'อ่านคิวไม่ได้':'กำลังอ่านคิวล่าสุด'}</h2><p>${esc(U.err||'รอสักครู่')}</p>${net==='error'?'<button class="b p" data-a="reload">ลองใหม่</button>':''}<button class="b" data-a="logout">${ic('out')}ออกจากระบบ</button></div></div>`;
 shown=S;const f=net!=='live',od=oldDay(),sv=S.items.find(x=>x.n===S.current),t=od?(sv?Number(sv.startedAt):at(S.day,'21:00')):f?seenAt:now(),q=fromPrivate(S,raw,t),c=cur(q),W=wait(q),n=W[0],H=held(q),u=used(q,t),lk=Date.now()<lock,T=U.tab,D=off(),d=D?'disabled':'',rows=live(q).map(x=>row(q,t,x)).join('');
 const done=q.items.filter(x=>x.state==='done').length,tot=left(q,t)+W.reduce((a,x)=>a+x.minutes,0);
 return`<div class="v o ${busy?'busy':''}">${head(f?(net==='check'?'กำลังเช็ก':'เน็ตหลุด'):od?'วันก่อน':q.closed?'ปิดคิว':q.paused?'พักเบรก':'เปิดคิว',f||od?'off':stat(q)[0],eye)}
 ${f?`<div class="net off" role="status">ดูได้อย่างเดียว ข้อมูลเมื่อ ${hm(seenAt)} ปุ่มจะกลับมาเมื่อเน็ตต่อได้</div>`:od?`<div class="net bad" role="alert">ข้อมูลของวันที่ ${thaiDay(S.day)} ไปที่ร้านและตั้งค่า สำรองข้อมูลแล้วกดเริ่มวันใหม่</div>`:''}
 <div class="bd"><div class="sc" data-k="b"><section class="bn ${T==='q'?'':'hide'}">${gauge(q,t,f||od)}<div><b class="sf" lang="en">Now Serving</b><p>${od&&c?'<span class="st-amb">ค้างจากวันก่อน</span>':q.paused?'<span class="st-amb">พักเบรก</span>':c?'<span class="st-mint">กำลังตัด</span>':'เก้าอี้ว่าง'}</p><small>${od?'เริ่มวันใหม่ก่อนรับคิว':c?`${c.name?esc(c.name)+' · ':''}ใช้ไป ${u} จาก ${c.minutes} นาที`:n?'คิวถัดไป '+n.ticket:'ยังไม่มีคิวรอ'}</small>${c&&!od?`<small ${u>c.minutes?'style="color:var(--amb)"':''}>${q.paused?'หยุดเวลาไว้':u>c.minutes?`เกินเวลา ${u-c.minutes} นาที`:`เหลือราว ${left(q,t)} นาที`}</small>`:''}</div></section>
 <section class="qa ${T==='q'?'':'hide'}"><div class="hh mid"><div><h2>${od?'คิววันที่ '+thaiDay(S.day):'คิววันนี้'}</h2><span>รอ ${W.length}${H.length?' · ข้าม '+H.length:''} · รอบ ${q.round}</span></div>${H.length>1?`<button class="b w all" data-a="ask" data-n="callall" aria-label="เรียกคิวที่ข้ามทั้งหมด" ${d}>${ic("bell")}เรียกคิวที่ข้าม</button>`:''}</div><div class="ls">${rows||'<div class="rw" style="display:block;padding:22px;text-align:center"><b>ยังไม่มีคิว</b><small>กด “ออกบัตร” เมื่อลูกค้าเข้าร้าน</small></div>'}</div></section>
 <div class="st1 ${T==='s'?'':'hide'}" style="display:grid;gap:14px"><div class="kp"><div><b>${c?c.ticket:'–'}</b><span>กำลังตัด</span></div><div><b>${W.length}</b><span>รอ</span></div><div><b>${done}</b><span>เสร็จแล้ว</span></div><div><b>${tot}</b><span>นาทีรวม</span></div></div>
 <div class="cd"><div class="hh"><h2>สถานะร้าน</h2><span>ข้อมูลวันที่ ${thaiDay(S.day)}</span></div><div class="gr"><button class="b" data-a="${q.paused?'resume':'pause'}" ${d}>${ic(q.paused?'play':'pause')}${q.paused?'กลับมารับคิว':'พักเบรก'}</button><button class="b w" data-a="ask" data-n="${q.closed?'reopen':'close'}" ${d}>${ic('door')}${q.closed?'เปิดรับคิว':'ปิดรับคิว'}</button><button class="b" data-a="syncPublic" ${f||busy?'disabled':''}>${ic('ref')}ซิงก์หน้าลูกค้า</button>${analyticsUrl?`<a class="b" href="${esc(analyticsUrl)}" target="_blank" rel="noopener noreferrer">${ic('chart')}ดูสถิติ</a>`:''}</div></div>
 <div class="fl cd"><label for="an">ประกาศหน้าลูกค้า</label><textarea class="in" id="an" rows="2" maxlength="${ANNOUNCE_MAX}" placeholder="เช่น วันนี้ปิดเร็ว 19:00 น.">${esc(U.draft)}</textarea><div class="two2"><label for="ex">แสดงถึง</label><select class="in" id="ex">${[['0','ปิดร้านวันนี้'],['1','1 วัน'],['7','7 วัน'],['31','31 วัน']].map(o=>`<option value="${o[0]}" ${U.exp===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div><div class="gr"><button class="b p" data-a="post" ${f||busy?'disabled':''}>โพสต์</button><button class="b" data-a="unpost" ${q.ann&&!f&&!busy?'':'disabled'}>นำลง</button></div></div>
 <div class="cd"><div class="hh"><h2>เครื่องมือ</h2></div><div class="gr"><button class="b" data-a="sheet" data-n="sky">${ic('sky')}บรรยากาศ</button><button class="b" data-a="logout">${ic('out')}ออกจากระบบ</button><button class="b full" style="grid-column:1/-1" data-a="backup">${ic('dl')}สำรองข้อมูล JSON</button></div></div>
 <div class="dz"><h2>โซนล้างข้อมูล</h2><p>สำรองข้อมูลก่อนทุกครั้ง ทุกปุ่มในนี้ถามยืนยันก่อน</p><div class="gr"><button class="b" data-a="ask" data-n="newRound" ${canStartRound(S)&&!D?'':'disabled'}>${ic('rep')}เริ่มรอบใหม่</button><button class="b d" data-a="ask" data-n="reset" ${f||busy?'disabled':''}>${ic('undo')}เริ่มวันใหม่</button></div></div></div></div>
 <div class="dk ${T==='q'?'':'hide'}"><div class="r1"><div class="grp" role="group" aria-label="เวลาตัด"><span aria-hidden="true">เวลาตัด</span><div><button class="b" data-a="add" data-n="5" ${c&&!D?'':'disabled'}><b>+5</b>นาที</button><button class="b" data-a="add" data-n="10" ${c&&!D?'':'disabled'}><b>+10</b>นาที</button></div></div><div class="grp" role="group" aria-label="จัดลำดับคิว"><span aria-hidden="true">จัดลำดับคิว</span><div><button class="b w" data-a="sheet" data-n="skip" ${(c||n)&&!D?'':'disabled'}>${ic('skip')}ข้ามคิว</button><button class="b re" data-a="${H.length===1?'restore':'sheet'}" data-n="${H.length===1?H[0].n:'back'}" ${H.length&&!D?'':'disabled'}>${H.length?`<b>${H.length===1?H[0].ticket:H.length+' คิว'}</b>`:ic('undo')}เรียกคืน</button></div></div><div class="grp" role="group" aria-label="ร้าน"><span aria-hidden="true">ร้าน</span><div><button class="b" data-a="${q.paused?'resume':'pause'}" ${d}>${ic(q.paused?'play':'pause')}${q.paused?'รับคิวต่อ':'พักเบรก'}</button></div></div></div>
 <div class="r2" role="group" aria-label="บัตรและการตัด"><button class="b t" data-a="sheet" data-n="issue" ${q.paused||q.closed||D?'disabled':''}>ออกบัตร<b>${nextTicket(S)}</b></button><button class="b st" data-a="start" data-n="${n?.n}" ${lk||c||!n||D||q.paused?'disabled':''}>เริ่มตัด<b>${n?n.ticket:'–'}</b></button><button class="b fi" data-a="finish" data-n="${c?.n}" ${lk||!c||D?'disabled':''}>ตัดเสร็จ<b>${c?c.ticket:'–'}</b></button></div></div></div>
 <nav class="nav" aria-label="เมนูช่าง">${[['q','cut','คิววันนี้'],['s','set','ร้านและตั้งค่า']].map(n=>`<button data-a="tab" data-n="${n[0]}" aria-current="${T===n[0]}">${ic(n[1])}${n[2]}</button>`).join('')}</nav></div>${sheet(q,t)}${toastBox()}`}
const toastBox=()=>U.toast?`<div class="to" role="status" style="--tb:${U.tab==='q'?186:54}px"><span>${esc(U.toast.m)}</span>${U.toast.u?`<button data-a="undo">${ic('undo')}เลิกทำ</button>`:''}</div>`:'';
const ASK={callall:['เรียกคิวที่ข้ามทั้งหมด?','หน้าลูกค้าจะขึ้นแถบเรียก โดยยังไม่เริ่มตัด','เรียกทั้งหมด'],reset:['เริ่มวันใหม่?','คิวและประวัติในระบบจะถูกล้าง เลขเริ่มที่ 1 และย้อนกลับไม่ได้ สำรองข้อมูลก่อน','ล้างและเริ่มใหม่'],newRound:['เริ่มรอบใหม่?','เลขบัตรจะเริ่มที่ 1 ประวัติเดิมยังอยู่','เริ่มรอบใหม่'],close:['ปิดรับคิววันนี้?','เปลี่ยนเฉพาะสถานะร้าน คิวที่รออยู่ไม่หาย','ปิดรับคิว'],reopen:['เปิดรับคิว?','เปลี่ยนเฉพาะสถานะร้าน คิวที่รออยู่ไม่หาย','เปิดรับคิว']};
function sheet(q,t){const s=U.sheet;if(!s)return'';const d=off()?'disabled':'',tiles=(l,a)=>`<div class="tl">${l.map(x=>`<button class="hs" data-a="${a}" data-n="${x.n}" ${d}>${x.ticket}<small>${{serving:'กำลังตัด',waiting:'รอ',skipped:'ข้ามไว้'}[x.state]}</small></button>`).join('')}</div>`;
 if(s.k==='issue'){const e=eta(q,t,-1),end=t+(e+U.min)*M,late=end>at(S.day,'21:00'),last=t>at(S.day,'20:30'),no=nextTicket(S);
  return sheetBox('ออกบัตร '+no,`<div class="fl"><label>เวลาตัด</label><div class="tl" style="grid-template-columns:repeat(4,1fr)">${[25,35,40,50].map(m=>`<button data-a="min" data-n="${m}" aria-pressed="${U.min===m}">${m}<small>นาที</small></button>`).join('')}</div><label for="nm">ชื่อเล่น (ไม่บังคับ)</label><input class="in" id="nm" maxlength="24" autocomplete="off" value="${esc(U.name)}"></div><p ${late||last?'style="color:var(--amb)"':''}>${last?'เลยเวลารับคิวสุดท้าย 20:30 น. แล้ว ':''}${late?'คาดว่าเสร็จหลัง 21:00 น. แจ้งลูกค้าก่อนออกบัตร':`คาดว่าได้ตัดราว ${hm(t+e*M)}`}</p><button class="go" data-a="issue" ${q.paused||q.closed?'disabled':d}>${ic('tick')}ออกบัตร <b>${no}</b></button>`)}
 if(s.k==='skip')return sheetBox('ข้ามคิวไหน?',`<p>เลขจะยังอยู่ในรายการ และเรียกคืนได้</p>${tiles([cur(q),...wait(q)].filter(Boolean),'skip')}`);
 if(s.k==='back')return sheetBox('เรียกคืนคิวไหน?',`<p>ลูกค้ากลับถึงร้านแล้ว เลขเดิมจะกลับไปเป็นคิวต้น ๆ</p>${tiles(held(q),'restore')}`);
 if(s.k==='sky')return sheetBox('บรรยากาศ',`<div class="gr">${SKY.map(x=>`<button class="b ${mood.sky===x[0]?'p':''}" data-a="sky" data-n="${x[0]}">${x[1]}</button>`).join('')}</div>`);
 const m=s.act==='cancel'?[`ยกเลิกคิว ${s.seen.ticket}?`,'ลูกค้าจะต้องรับบัตรใหม่ ถ้าแค่ยังไม่มา ให้ใช้ข้ามคิวแทน','ยกเลิกคิว '+s.seen.ticket]:ASK[s.act];
 return sheetBox(m[0],`<p>${m[1]}</p>${s.act==='reset'?`<button class="b" data-a="backup">${ic('dl')}สำรองข้อมูลก่อน</button>`:''}<div class="gr"><button class="b" data-a="shut">ไม่ใช่ตอนนี้</button><button class="b ${/reset|cancel/.test(s.act)?'d':'p'}" data-a="yes" ${net==='live'&&!busy?'':'disabled'}>${m[2]}</button></div>`)}
const draw=mount(html);let tt;
const toast=(m,u=false,ms)=>{U.toast={m,u};clearTimeout(tt);tt=setTimeout(()=>{U.toast=null;draw()},ms||(u?6500:3600));draw()};
const vague=e=>['unavailable','deadline-exceeded','internal','unknown','cancelled','aborted','resource-exhausted','late'].includes(String(e?.code||'').replace('firestore/',''));
const why=e=>e?.code==='permission-denied'||e?.code==='firestore/permission-denied'?'บัญชีนี้ไม่มีสิทธิ์ หรือกฎความปลอดภัยไม่อนุญาตรายการนี้ ยังไม่มีอะไรถูกบันทึก':vague(e)?'ยังไม่ยืนยันว่าบันทึกสำเร็จ ดูรายการก่อน ถ้ายังไม่เปลี่ยนกดซ้ำได้ ไม่เกิดคิวซ้ำ':e?.message||'ทำรายการไม่สำเร็จ';
async function run(job,ok,{undo=false,fail,win}={}){
 if(busy)return;busy=true;lastUndo=null;toast('กำลังบันทึก…',false,20000);
 const task=job();let slow=false;const timer=setTimeout(()=>{slow=true;toast('เน็ตช้า ยังรอผลอยู่ อย่าเพิ่งปิดหน้านี้',false,60000)},9000);
 try{const r=await task;if(undo&&!r.already&&r.before)lastUndo={before:r.before,after:r.after};win?.(r);
  toast((r.already?'รายการนี้บันทึกไปแล้ว ไม่ทำซ้ำ · ':'')+(typeof ok==='function'?ok(r):ok)+(r.trimmed?' (ประกาศร้านถูกย่อให้พอดี)':''),!!lastUndo)}
 catch(e){if(fail?.(e)!==true)toast(why(e),false,7000)}
 finally{clearTimeout(timer);busy=false;lock=Date.now()+1100;setTimeout(draw,1150);draw()}
}
const send=(cmd,ok,o)=>run(()=>api.write(cmd),ok,o);
const seen=n=>{const x=shown?.items.find(x=>x.n===+n);return x&&seenOf(shown,x)};
function saveFile(){if(!S)return;const u=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='pakchaeyoung-queue-backup-'+S.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);toast('ดาวน์โหลดไฟล์สำรองแล้ว')}
const ACT={
 start:n=>{const s=seen(n);send({type:'start',seen:s},'เริ่มตัดคิว '+s.ticket,{undo:true})},
 finish:n=>{const s=seen(n);send({type:'finish',seen:s},'คิว '+s.ticket+' ตัดเสร็จแล้ว',{undo:true})},
 skip:n=>{const s=seen(n);send({type:'skip',seen:s},'ข้ามคิว '+s.ticket+' แล้ว',{undo:true})},
 restore:n=>{const s=seen(n);send({type:'restore',seen:s},'เรียกคืนคิว '+s.ticket+' แล้ว เป็นคิวต้น ๆ',{undo:true})},
 call:n=>{const s=seen(n);run(()=>api.call([s]),'เรียกคิว '+s.ticket+' บนหน้าลูกค้าแล้ว')},
 add:m=>{const c=shown.items.find(x=>x.n===shown.current);if(c)send({type:'extend',seen:seenOf(shown,c),by:+m,from:c.addedMinutes||0},`เพิ่มเวลาให้คิว ${c.ticket??c.n} อีก ${m} นาที`,{undo:true})},
 pause:()=>send({type:'pause'},'พักเบรก หยุดนับเวลาไว้ให้แล้ว'),resume:()=>send({type:'resume'},'กลับมารับคิวแล้ว'),syncPublic:()=>send({type:'syncPublic'},'ซิงก์หน้าลูกค้าแล้ว'),
 issue:()=>{cid||=uid();const mark=cid;send({type:'issue',cid,minutes:U.min,nickname:U.name.trim()},r=>'ออกบัตร '+r.ticket+' แล้ว',{undo:true,win:()=>{if(cid===mark)cid=null;U.name=''},fail:e=>{const x=S?.items.find(x=>x.cid===mark);
  // สัญญาณตอบกลับหาย แต่บัตรขึ้นในรายการแล้ว = สำเร็จ บัตรถัดไปต้องเป็นใบใหม่
  if(x){cid=null;U.name='';toast('ออกบัตร '+(x.ticket??x.n)+' แล้ว');return true}if(!vague(e)&&cid===mark)cid=null}})},
 undo:()=>{const u=lastUndo;if(u)send({type:'undo',...u},'เลิกทำแล้ว')},
 post:()=>{const m=U.draft.trim(),t=now();if(!m)return toast('พิมพ์ข้อความประกาศก่อน');if(m.startsWith('แจ้งคิวหน้าร้าน |')||m.includes('ประกาศร้านเดิม:'))return toast('ข้อความนี้ชนกับรูปแบบของระบบ ลองเปลี่ยนคำขึ้นต้น');
  const expiresAt=Math.floor(+U.exp?t+U.exp*864e5-M:Math.max(at(today(),'21:00'),t+60*M));run(()=>api.announce({message:m.slice(0,ANNOUNCE_MAX),expiresAt}),'โพสต์ประกาศแล้ว')},
 unpost:()=>run(()=>api.announce(null),'นำประกาศลงแล้ว',{win:()=>{U.draft=''}})
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,n=b.dataset.n;
 if(a==='bg'){if(e.target===b){U.sheet=null;draw()}return}
 if(a==='open')U.open[n]=!U.open[n];else if(a==='sheet'){U.sheet={k:n};U.toast=null}else if(a==='shut')U.sheet=null;
 else if(a==='tab'){U.tab=n;draw();setTimeout(()=>{const s=$('.sc');if(s)s.scrollTop=0},70)}else if(a==='min')U.min=+n;else if(a==='sky'){setSky(n);U.sheet=null}
 else if(a==='ask'){const[k,m]=n.split(':');U.sheet={k:'ask',act:k,seen:m&&seen(m),stamp:revision(shown),round:shown.round??1,list:shown.items.filter(x=>x.state==='skipped').map(x=>seenOf(shown,x))}}
 else if(a==='yes'){const s=U.sheet;U.sheet=null;
  if(s.act==='cancel')send({type:'cancel',seen:s.seen},'ยกเลิกคิว '+s.seen.ticket+' แล้ว',{undo:true});else if(s.act==='callall')run(()=>api.call(s.list),'เรียกคิวที่ข้ามทั้งหมดแล้ว');
  else if(s.act==='reset')send({type:'reset',stamp:s.stamp},'เริ่มวันใหม่แล้ว',{win:()=>{U.tab='q';U.open={}}});else if(s.act==='newRound')send({type:'newRound',round:s.round},'เริ่มรอบใหม่แล้ว');else send({type:s.act},s.act==='close'?'ปิดรับคิววันนี้แล้ว':'เปิดรับคิวแล้ว');return}
 else if(a==='backup')return saveFile();else if(a==='reload')return location.reload();
 else if(a==='logout'){api?.logout().catch(()=>toast('ออกจากระบบไม่สำเร็จ'));return}
 else if(ACT[a]){if(busy)return;U.sheet=null;ACT[a](n);return}
 draw()});
const REASON={'auth/invalid-credential':'อีเมลหรือรหัสไม่ตรงกับบัญชีหน้าช่างเดิม','auth/wrong-password':'รหัสไม่ตรงกับบัญชีหน้าช่างเดิม','auth/user-not-found':'ไม่พบบัญชีหน้าช่างนี้','auth/invalid-email':'รูปแบบอีเมลไม่ถูกต้อง','auth/network-request-failed':'เชื่อมระบบล็อกอินไม่ได้ ตรวจอินเทอร์เน็ต','auth/too-many-requests':'ลองผิดหลายครั้ง ระบบให้พักชั่วคราว','auth/unauthorized-domain':'โดเมนนี้ยังไม่ได้รับอนุญาตให้ล็อกอิน','auth/operation-not-allowed':'ระบบยังไม่เปิดให้ล็อกอินด้วยอีเมล','auth/user-disabled':'บัญชีหน้าช่างนี้ถูกปิดใช้งาน','auth/app-not-authorized':'ระบบไม่อนุญาตให้หน้านี้ล็อกอิน'};
document.addEventListener('submit',async e=>{e.preventDefault();if(e.target.id!=='lf'||!api)return;const f=e.target,b=f.querySelector('button'),er=f.querySelector('.er');b.disabled=true;er.textContent='กำลังตรวจสอบบัญชี…';
 try{await api.login(f.email.value.trim(),f.password.value);f.reset()}catch(x){er.textContent=REASON[x?.code]||'เข้าสู่ระบบไม่สำเร็จ'}finally{b.disabled=false}});
document.addEventListener('input',e=>{const i=e.target.id;if(i==='nm')U.name=e.target.value;if(i==='an')U.draft=e.target.value;if(i==='ex')U.exp=e.target.value});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&U.sheet){U.sheet=null;draw()}});
addEventListener('beforeunload',e=>{if(busy)e.preventDefault()});
const redraw=()=>{if(U.login===true)draw()};// ไม่วาดทับฟอร์มล็อกอินที่กำลังพิมพ์
const stale=()=>{if(net!=='error')net=S?'stale':'load';redraw()};
const check=async()=>{if(!api||!S)return;if(net==='live')net='check';redraw();setTimeout(()=>{if(net==='check')stale()},9000);try{await api.check()}catch{if(net==='check')stale()}};
draw();setInterval(redraw,15000);watchAlive(check,stale);
syncClock().then(redraw);
connectBarber({
 auth:ok=>{U.login=ok;U.err='';S=null;shown=null;lastUndo=null;net='load';U.sheet=null;draw()},
 queue:s=>{S=s;seenAt=now();net='live';U.err='';if(cid&&!busy&&s.items.some(x=>x.cid===cid)){const x=s.items.find(x=>x.cid===cid);cid=null;U.name='';toast('ออกบัตร '+x.ticket+' แล้ว')}draw()},
 notice:r=>{raw=r;if(!annReady&&S){annReady=true;const q=fromPrivate(S,r);if(q.ann&&!U.draft)U.draft=q.ann.t}redraw()},
 noticeError:()=>toast('อ่านประกาศและรายการเรียกคิวไม่ได้ชั่วคราว'),stale,
 error:e=>{net='error';U.err=why(e);S=null;draw()}
}).then(x=>{api=x}).catch(e=>{U.login=null;U.err=e.code==='not-configured'?'ยังไม่ได้ใส่ค่าระบบของร้าน ให้ผู้ดูแลทำตาม README':'เชื่อมต่อระบบไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่';draw()});
