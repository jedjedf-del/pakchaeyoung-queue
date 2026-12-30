import {connectCustomer} from './bridge-customer.mjs?v=rose1';
import {phone,personalLine,customerEntry} from './site-config.mjs?v=rose1';
import {now,today,hm,syncClock,thaiDay} from './clock.mjs?v=rose1';
import {$,esc,ic,fromPublic,wait,held,cur,used,left,eta,live,stat,head,gauge,near,SKY,mood,setSky,sheetBox,copy,mount,watchAlive} from './ui.mjs?v=rose1';
const M=60000,KEY='pcy-rose-my-ticket-v1';
const U={sec:'now',open:{},sheet:null,toast:null};
let data=null,raw=null,net='load',seenAt=0,changedAt=0,noteBad=false,api=null,missAt=0;
let mine=null;try{mine=JSON.parse(localStorage.getItem(KEY))}catch{}
const keep=v=>{mine=v;missAt=0;try{v?localStorage.setItem(KEY,JSON.stringify(v)):localStorage.removeItem(KEY)}catch{}};
// บัตรผูกกับวัน+รอบ+เลข เลข 12 ของเมื่อวานหรือรอบก่อนจะไม่ถูกนับเป็นของวันนี้
if(mine&&(!mine.day||!mine.ticket||mine.day!==today()))keep(null);
const fz=()=>net==='live'?null:{t:seenAt};
function row(q,t,x){const s=x.state,w=wait(q),i=w.indexOf(x),c=q.called[x.n],k='c'+x.n,op=U.open[k],me=mine&&x.ticket===mine.ticket&&q.round===mine.round;
 const lab=s==='serving'?'กำลังตัด':s==='skipped'?(c?'เรียกกลับแล้ว':'ข้ามชั่วคราว'):c?'ช่างเรียกแล้ว':i===0?'ถัดไป':'รอคิว';
 const sub=s==='serving'?'กำลังให้บริการ':s==='skipped'?'กลับถึงร้านแล้วแจ้งช่าง':'ก่อนหน้า '+(i+!!q.current)+' คิว',m=eta(q,t,x.n);
 const e=q.paused&&s!=='skipped'?'<small>พักเบรก</small>':s==='serving'?(near(q,t)?'<b>เกินเวลา</b>':`<b>เหลือ ~${left(q,t)} นาที</b>`):s==='waiting'?(m?`<b>~${m} นาที</b><small>ราว ${hm(t+m*M)}</small>`:'<b>ใกล้ถึง</b>'):c>1?`<small>เรียก ${hm(c)}</small>`:'';
 return`<div class="S-${s} ${me?'me':''}"><button class="rw" data-a="open" data-n="${k}" aria-expanded="${!!op}"><span class="n">${x.ticket}</span><span><b class="s">${lab}${me?' · คิวของฉัน':''}</b><small>${sub}</small></span><span class="e">${e}</span></button>${op?`<p class="hint">${s==='skipped'?'บัตรเดิมยังใช้ได้ ช่างจะคืนคิวให้เมื่อคุณกลับถึงร้าน':'เวลาเป็นการประมาณ ไม่ใช่เวลานัด'}</p>`:''}</div>`}
function liveCard(q,t,f){const c=cur(q),n=wait(q)[0],u=used(q,t),ov=c&&!q.paused&&u>c.minutes;
 const m=f?'<span class="st-amb">'+(net==='check'?'กำลังเช็กข้อมูลล่าสุด':'ข้อมูลค้าง รอเน็ตกลับมา')+'</span>':q.paused?'<span class="st-amb">พักเบรก</span>':c?'<span class="st-mint">กำลังตัด</span>':q.old?'ยังไม่เปิดคิววันนี้':q.closed?'ปิดรับคิววันนี้':'ยังไม่มีคิวกำลังตัด';
 const d=f?(c?`ล่าสุดคิว ${c.ticket} ${q.paused?'พักอยู่':'กำลังตัด ผ่านไป '+u+' นาที'}`:'ล่าสุดยังไม่มีคิวกำลังตัด'):q.paused?(q.back?`คาดว่ากลับมาราว ${hm(q.back)}`:c?'หยุดนับเวลาไว้ก่อน':'ช่างพักอยู่ เดี๋ยวกลับมา'):ov?`เกินเวลาที่คาดไว้ ${u-c.minutes} นาที`:c?`ผ่านไป ${u} นาที · เหลือราว ${left(q,t)} นาที`:n?'รอช่างเรียกคิว '+n.ticket:q.old?'รอร้านเริ่มคิวของวันนี้':q.closed?'พบกันใหม่วันที่ร้านเปิด':'รับบัตรที่หน้าร้านได้เลย';
 return`<section class="lq" data-s="now"><div class="h"><b lang="en">Live Queue</b><span>${n?`คิวถัดไป <strong>${n.ticket}</strong>`:'ไม่มีคิวรอ'}</span></div>${gauge(q,t,f)}${c?`<div class="en"><span>0</span><span>~${c.minutes} นาที</span></div>`:''}<p class="m">${m}</p><p class="d">${d}</p><div class="f ${f?'off':''}"><span>${stat(q)[1]}${q.old?'':' · รอบ '+q.round}</span><span>${f?'ข้อมูลเมื่อ '+hm(f.t):'คิวเปลี่ยนล่าสุด '+hm(changedAt)}</span></div></section>`}
function ticket(q,t,f){const c=cur(q),w=wait(q);let say='',cl='',fx='',pth='',no=mine?.ticket;
 const other=mine&&!q.old&&mine.round!==q.round,x=mine&&!other&&!q.old?live(q).find(x=>x.ticket===mine.ticket):null,s=x?.state,i=w.indexOf(x),a=i+!!c;
 if(x&&s!==mine.last&&!f)keep({...mine,last:s});if(x)missAt=0;
 if(!mine){cl='none';say='เลือกเลขบนบัตรกระดาษของคุณ'}
 else if(q.old){cl='none';say='ยังไม่เปิดคิววันนี้'}
 else if(other){cl='none';say='เลขนี้เป็นของรอบก่อน';fx='<p class="nt" style="font-size:14px">ถ้ารับบัตรใหม่แล้ว แตะเปลี่ยนเลข</p>'}
 else if(!x){missAt||=Date.now();cl='none';
  if(Date.now()-missAt<2500){say='กำลังเช็กคิวของคุณ';setTimeout(draw,2600)}
  else if(mine.last==='serving')say='ตัดเสร็จแล้ว ขอบคุณครับ';
  else{say=noteBad?'เช็กเลขนี้ไม่ได้ชั่วคราว':'เลขนี้ไม่อยู่ในคิวแล้ว';fx=`<p class="nt" style="font-size:14px">${noteBad?'อ่านรายการคิวที่ข้ามไม่ได้ สอบถามช่างได้':'อาจตัดเสร็จหรือยกเลิกแล้ว สอบถามช่างได้'}</p>`}}
 else if(s==='serving')say='ถึงคิวคุณแล้ว กำลังตัด';
 else if(s==='skipped'){const k=q.called[x.n];cl='held';say=k?'ช่างเรียกแล้ว กลับมาที่ร้านได้เลย':'ข้ามคิวไว้ชั่วคราว';fx=`<p class="nt" style="font-size:14px">${k>1?'เรียกล่าสุด '+hm(k)+' ':''}บัตรเดิมยังใช้ได้ กลับถึงร้านแล้วแจ้งช่าง</p>`}
 else{say=q.called[x.n]?'ช่างเรียกแล้ว กลับมาที่ร้านได้เลย':a===0?'คิวต่อไปคือคุณ':a===1?'ใกล้ถึงคิวแล้ว':'รอคิว';const m=eta(q,t,x.n);
  fx=`<div class="fx"><div><span>ก่อนถึงคุณ</span><b>${a} <small>คิว</small></b></div><div><span>รอประมาณ</span><b>${q.paused?'<small>รอช่างกลับมา</small>':!m?`<small>${c?'รอคิวก่อนเสร็จ':'รอช่างเรียก'}</small>`:m+' <small>นาที</small>'}</b>${q.paused||(!f&&!m)?'':`<em ${f?'class="st-amb"':''}>${f?'ข้อมูลเมื่อ '+hm(f.t):'ราว '+hm(t+m*M)}</em>`}</div></div>`;
  let ln=[c,...w.slice(0,i+1)].filter(Boolean);if(ln.length>5)ln=[ln[0],...ln.slice(-3)];pth=`<div class="pth" aria-label="ลำดับคิวก่อนถึงคุณ">${ln.map(y=>`<b class="${y===x?'me':''}">${y.ticket}</b>`).join('<i></i>')}</div>`}
 return`<section class="tk ${cl}" data-s="my"><div class="my"><div class="stb"><span>บัตรของฉัน</span><div class="big ${no>99?'w3':''}">${no||'?'}</div></div><div class="inf"><p class="say" role="status">${say}</p>${fx}</div></div>
 <div class="ft">${pth||`<span class="nt">${cl==='held'?'ช่างจะคืนคิวให้เมื่อคุณกลับมา':'ใช้เลขบนบัตรกระดาษ'}</span>`}<button class="chg" data-a="sheet" data-n="mine">${mine?'เปลี่ยนเลข':'เลือกเลข'}</button></div></section>`}
const LINKS=[['sakura-qr-queue.png','qr','หน้าดูคิว','ลิงก์เดียวกับป้าย QR ในร้าน','<button class="b" data-a="copy">คัดลอกลิงก์</button>'],['sakura-qr-line.png','chat','LINE ร้าน','@045gopqn','<a class="b" href="https://lin.ee/SHQxfwXu" target="_blank" rel="noopener noreferrer">แอด LINE</a>'],['sakura-qr-tiktok.png','vid','TikTok','@koonjed_barberclub','<a class="b" href="https://www.tiktok.com/@koonjed_barberclub" target="_blank" rel="noopener noreferrer">เปิด</a>'],['','gift','บัตรสะสมแต้ม','บัตรเดิมใน LINE OA','<a class="b" href="https://u.lin.ee/YjmhVll" target="_blank" rel="noopener noreferrer">เปิดบัตร</a>']];
const contact=()=>`<section data-s="tel"><div class="hh"><h2>ติดต่อร้าน</h2><span>ถามคิวได้ ไม่รับจอง</span></div><div class="ct">${phone?`<a class="b p" href="tel:${esc(phone)}">${ic('tel')}โทรหาช่าง</a>`:''}${personalLine?`<a class="b" href="${esc(personalLine)}" target="_blank" rel="noopener noreferrer">${ic('chat')}LINE ช่าง</a>`:''}</div>${phone?`<p class="etn">${esc(phone)}</p>`:''}
 <div class="ls" style="margin:12px 0 16px">${LINKS.map(l=>`<div class="li"><span class="q">${l[0]?`<img src="./${l[0]}" alt="QR ${l[2]}" data-i="${l[1]}">`:ic(l[1])}</span><span><b>${l[2]}</b><small>${l[3]}</small></span>${l[4]}</div>`).join('')}</div>
 <div class="hr"><div><span>เปิดร้าน</span><b>10:00–21:00</b></div><div><span>รับคิวสุดท้าย</span><b>20:30 น.</b></div><div><span>วันหยุด</span><b>ทุกวันจันทร์</b></div></div><div class="wm"><b>PARK CHAEYOUNG</b><span>HAIR STUDIO</span><small>รับบัตรกระดาษที่ร้าน Walk-in เท่านั้น</small></div></section>`;
const nav=()=>`<nav class="nav" aria-label="เมนูลูกค้า">${[['now','dial','คิวสด'],['all','list','รายการคิว'],['my','tick','บัตรคิวของฉัน'],['tel','tel','ติดต่อ']].map(n=>`<button class="${n[0]==='my'?'hot':''}" data-a="sec" data-n="${n[0]}" aria-current="${U.sec===n[0]}">${n[0]==='my'?`<span>${ic(n[1])}</span>`:ic(n[1])}${n[2]}</button>`).join('')}</nav>`;
const menu=`<button class="ib" data-a="sheet" data-n="menu" aria-label="เมนู">${ic('menu')}</button>`;
function sheet(q){const k=U.sheet;if(!k)return'';
 if(k==='mine')return sheetBox('เลขบนบัตรของคุณคือ?',`<p>เลขนี้จำไว้ในเครื่องคุณเท่านั้น ไม่ใช่การจองคิว</p>${q&&live(q).length?`<div class="tl">${live(q).map(x=>`<button data-a="pick" data-n="${x.ticket}" aria-pressed="${!!mine&&mine.ticket===x.ticket&&mine.round===q.round}">${x.ticket}<small>${{serving:'กำลังตัด',waiting:'รอ',skipped:'ข้าม'}[x.state]}</small></button>`).join('')}</div>`:'<p>ตอนนี้ยังไม่มีเลขให้เลือก</p>'}<button class="b" data-a="pick" data-n="0">ไม่ติดตามคิว</button>`);
 return sheetBox('เมนู',`<div class="mn">${[['now','dial','คิวสดตอนนี้'],['all','list','รายการคิวทั้งหมด'],['my','tick','บัตรคิวของฉัน'],['tel','tel','ติดต่อและเวลาเปิดร้าน']].map(m=>`<button data-a="sec" data-n="${m[0]}">${ic(m[1])}${m[2]}</button>`).join('')}</div><h3 style="font-size:15px">บรรยากาศหน้าจอ</h3><div class="gr">${SKY.map(x=>`<button class="b ${mood.sky===x[0]?'p':''}" data-a="sky" data-n="${x[0]}">${x[1]}</button>`).join('')}</div><button class="b" data-a="privacy">ตั้งค่าความเป็นส่วนตัว</button>`)}
function html(){const f=fz();
 if(!data){const bad=net==='error';return`<div class="v c">${head(bad?'อ่านไม่ได้':'กำลังโหลด','off',menu)}<div class="sc"><section class="lq" data-s="now"><div class="h"><b lang="en">Live Queue</b></div><p class="m">${bad?'<span class="st-amb">อ่านคิวไม่ได้ตอนนี้</span>':'กำลังอ่านคิวล่าสุด'}</p><p class="d">${bad?'ไม่ได้แปลว่าร้านไม่มีคิว ลองใหม่หรือสอบถามช่าง':'ยังไม่ทราบจำนวนคิว รอสักครู่'}</p>${bad?'<button class="b full" style="margin-top:12px" data-a="reload">ลองใหม่</button>':''}</section>${contact()}</div>${nav()}</div>${sheet(null)}`}
 const t=f?f.t:now(),q=fromPublic(data,raw,t),W=wait(q),H=held(q),ca=q.items.filter(x=>q.called[x.n]),rows=live(q).map(x=>row(q,t,x)).join(''),lc=ca.length?q.called[ca[0].n]:0;
 return`<div class="v c">${head(f?(net==='check'?'กำลังเช็ก':'เน็ตหลุด'):'คิวสด',f?'off':'',menu)}
 ${f?`<div class="net off" role="status">ตัวเลขด้านล่างเป็นข้อมูลเมื่อ ${hm(f.t)}</div>`:''}
 <div class="sc" data-k="c">${ca.length?`<div class="al c" role="status">${ic('bell')}<div><b>เรียกคิว ${ca.map(x=>x.ticket).join(', ')}${lc>1?' · '+hm(lc):''}</b>กลับมาที่ร้านแล้วแจ้งช่างได้เลย</div></div>`:''}${q.ann&&q.ann.exp>now()?`<div class="al a">${ic('news')}<div><b>ประกาศจากร้าน</b>${esc(q.ann.t)}</div></div>`:''}
 ${liveCard(q,t,f)}${ticket(q,t,f)}<section class="qa" data-s="all"><div class="hh"><h2>รายการคิว</h2><span>รอ ${W.length}${H.length?' · ข้าม '+H.length:''}${q.old?'':' · รอบ '+q.round}</span></div><div class="ls">${rows||`<div class="rw" style="display:block;padding:22px;text-align:center"><b>${q.old?'ยังไม่เปิดคิววันนี้':'ยังไม่มีคิว'}</b><small>รับบัตรที่หน้าร้าน</small></div>`}</div>${noteBad?'<p class="etn st-amb">อ่านรายการคิวที่ข้ามไม่ได้ชั่วคราว</p>':''}<p class="etn">เวลาเป็นการประมาณ ไม่ใช่เวลานัด</p></section>${contact()}</div>${nav()}</div>${sheet(q)}${U.toast?`<div class="to" role="status" style="--tb:84px"><span>${esc(U.toast)}</span></div>`:''}`}
const draw=mount(html);let tt;const toast=m=>{U.toast=m;clearTimeout(tt);tt=setTimeout(()=>{U.toast=null;draw()},2600);draw()};
document.addEventListener('error',e=>{const k=e.target.dataset?.i;if(k)e.target.parentNode.innerHTML=ic(k)},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,n=b.dataset.n;
 if(a==='bg'){if(e.target!==b)return;U.sheet=null}
 else if(a==='open')U.open[n]=!U.open[n];else if(a==='sheet')U.sheet=n;else if(a==='shut')U.sheet=null;
 else if(a==='pick'){const q=data&&fromPublic(data,raw);keep(+n&&q&&!q.old?{day:q.day,round:q.round,ticket:+n}:null);U.sheet=null}
 else if(a==='sky'){setSky(n);U.sheet=null}
 else if(a==='privacy'){U.sheet=null;$('#queue-analytics-settings')?.click()}
 else if(a==='reload'){location.reload();return}
 else if(a==='copy'){copy(customerEntry).then(ok=>toast(ok?'คัดลอกลิงก์ดูคิวแล้ว':customerEntry));return}
 else if(a==='sec'){U.sheet=null;U.sec=n;draw();setTimeout(()=>{const w=$('.sc'),s=$(`[data-s=${n}]`);if(s)w.scrollTo({top:n==='now'?0:s.offsetTop-w.offsetTop-4,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},80);return}
 draw()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&U.sheet){U.sheet=null;draw()}});
const stale=()=>{if(net==='live'||net==='check'){net='stale'}draw()};
const check=async()=>{if(!api||!data)return;if(net==='live')net='check';draw();let done=false;setTimeout(()=>{if(!done&&net==='check')stale()},9000);try{await api.check()}catch{if(net==='check')stale()}done=true};
draw();setInterval(draw,15000);watchAlive(check,stale);
syncClock().then(draw);
connectCustomer({
 queue:d=>{const s=JSON.stringify(d);if(!data||s!==JSON.stringify(data))changedAt=now();data=d;seenAt=now();net='live';draw()},
 notice:r=>{raw=r;noteBad=false;draw()},noticeError:()=>{noteBad=true;draw()},stale,error:()=>{net=data?'stale':'error';draw()}
}).then(x=>{api=x}).catch(e=>{net='error';draw();if(e.code==='not-configured')console.warn(e.message)});
setTimeout(()=>{if(!data&&net==='load'){net='error';draw()}},20000);
