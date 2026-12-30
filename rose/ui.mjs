// หน้าตาที่ใช้ร่วมกันของหน้าลูกค้าและหน้าช่าง
import {now,today,hm} from './clock.mjs?v=rose1';
import {decodeWaiting} from '../queue-public.mjs?v=rose1';
import {readQueueNotice} from '../queue-notice.mjs?v=rose1';
import {lastCall} from './call-time.mjs?v=rose1';
const M=60000;
export const $=(s,r=document)=>r.querySelector(s);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const P={menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',home:'<path d="M4 11.5 12 4.500l8 7V20a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1Z"/>',dial:'<path d="M3.500 17a8.800 8.800 0 1 1 17 0M12 15l4-5.500M7 17h10"/>',cut:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',tick:'<path d="M3 9V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6ZM14 5v3M14 11v2M14 16v3"/>',list:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',tel:'<path d="M21 16.5v3a2 2 0 0 1-2.2 2A18 18 0 0 1 2.5 5.2 2 2 0 0 1 4.500 3h3a1 1 0 0 1 1 .8l.8 3.600a1 1 0 0 1-.3 1L7.500 10a14 14 0 0 0 6.500 6.500l1.600-1.500a1 1 0 0 1 1-.3l3.600.8a1 1 0 0 1 .8 1Z"/>',chat:'<path d="M21 11.500a8 8 0 0 1-8.500 8 9 9 0 0 1-3.500-.700L3 20.500l1.700-4.700A8 8 0 1 1 21 11.500Z"/>',set:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="M7 4.500v15l12-7.500Z"/>',skip:'<path d="M5 5v14l10-7ZM19 5v14"/>',undo:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2.500 7 2.500 7h-17S6 15 6 9ZM10 20a2 2 0 0 0 4 0"/>',plus:'<path d="M12 5v14M5 12h14"/>',ok:'<path d="m5 12.500 4.500 4.500L19 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',ref:'<path d="M20 11a8 8 0 0 0-14.500-4L3 9.500M3 4v5.500h5.500M4 13a8 8 0 0 0 14.500 4l2.500-2.500M21 20v-5.500h-5.500"/>',dl:'<path d="M12 4v11m-4.500-4 4.500 4.500 4.500-4.500M4 20h16"/>',door:'<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M15 12h.01"/>',rep:'<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',out:'<path d="M9 4H5v16h4M15 8l4 4-4 4M19 12H9"/>',sky:'<path d="M12 3c2 3 5 4 5 8a5 5 0 0 1-10 0c0-4 3-5 5-8ZM12 16v5"/>',chart:'<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',qr:'<path d="M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h2v2h-2ZM18 18h2v2h-2ZM18 14h2M14 18v2"/>',gift:'<path d="M4 11h16v9H4ZM3 7h18v4H3ZM12 7v13M12 7C9 7 7 6 7 4.500S10 2.500 12 7c2-4.500 5-4 5-2.500S15 7 12 7Z"/>',news:'<path d="M4 10v4h3l9 4.500v-13L7 10ZM19.500 10v4M8 14l1 5h2.500l-1-4"/>',eye:'<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12Z"/><circle cx="12" cy="12" r="2.500"/>',vid:'<path d="M14 4v10.500a3.500 3.500 0 1 1-3.500-3.500M14 4c.5 3 2.500 4.500 5 4.500"/>'};
export const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
// ---------- แปลงข้อมูลจริงเป็นรูปที่หน้าจอใช้ (ไม่แก้ข้อมูล)
const callMap=(items,qn,at)=>Object.fromEntries(items.filter(x=>/waiting|skipped/.test(x.state)&&qn?.called.includes(x.ticket)).map(x=>[x.n,at||1]));
const ann=o=>o?{t:o.message,exp:o.expiresAt}:null;
export function fromPrivate(s,raw,t=now()){
 const {ordinary,queue}=readQueueNotice(raw,t),qn=queue&&queue.day===s.day&&queue.round===(s.round??1)?queue:null;
 const items=s.items.map(x=>({n:x.n,ticket:Number(x.ticket??x.n),round:x.round??1,state:x.state,minutes:(Number(x.minutes)||35)+(x.addedMinutes||0),added:x.addedMinutes||0,name:x.nickname||'',startedAt:Number(x.startedAt)||t,pr:x.priority||0,raw:x}));
 const c=s.items.find(x=>x.n===s.current);
 return {day:s.day,items,next:s.next,round:s.round??1,start:s.roundStart??1,current:s.current,closed:!!s.closed,paused:s.paused?(c?.pausedAt||t):0,called:callMap(items.filter(x=>x.round===(s.round??1)),qn,lastCall(raw)),ann:ann(ordinary)};
}
export function fromPublic(d,raw,t=now()){
 const {ordinary,queue}=readQueueNotice(raw,t),old=d.day!==today(t);
 if(old)return {day:d.day,old,items:[],next:1,round:1,start:1,current:null,closed:true,paused:0,called:{},ann:ann(ordinary)};
 const qn=queue&&queue.day===d.day&&queue.round===d.round?queue:null,items=[],c=d.current,w=decodeWaiting(d.waiting);
 if(c)items.push({n:c.ticket,ticket:c.ticket,round:c.round,state:'serving',minutes:c.estimateMinutes,startedAt:c.estimateEndAt?c.estimateEndAt-c.estimateMinutes*M:t});
 w.forEach((x,i)=>items.push({n:x.ticket,ticket:x.ticket,round:x.round,state:'waiting',pr:i,minutes:w[i+1]?w[i+1].offsetMinutes-x.offsetMinutes:35}));
 for(const n of qn?.skipped||[])if(!items.some(x=>x.ticket===n))items.push({n,ticket:n,round:d.round,state:'skipped',minutes:35});
 return {day:d.day,items,next:1,round:d.round,start:1,current:c?c.ticket:null,closed:d.closed,paused:d.paused?1:0,back:d.paused&&d.pauseEstimateUntil>t?d.pauseEstimateUntil:0,called:callMap(items,qn,lastCall(raw)),ann:ann(ordinary)};
}
// ---------- คำนวณ
export const wait=q=>q.items.filter(x=>x.state==='waiting').sort((a,b)=>(a.pr||0)-(b.pr||0)||a.n-b.n);
export const held=q=>q.items.filter(x=>x.state==='skipped').sort((a,b)=>a.n-b.n),cur=q=>q.items.find(x=>x.n===q.current&&x.state==='serving');
export const used=(q,t)=>{const c=cur(q);return !c||q.paused===1?0:Math.max(0,Math.floor(((q.paused||t)-c.startedAt)/M))};
export const left=(q,t)=>{const c=cur(q);return c?Math.max(0,c.minutes-used(q,t)):0};
export const eta=(q,t,n)=>{let s=left(q,t);for(const x of wait(q)){if(x.n===n)break;s+=x.minutes}return s};
export const live=q=>q.items.filter(x=>/serving|waiting|skipped/.test(x.state)).sort((a,b)=>a.n-b.n);
export const stat=q=>q.old?['CLOSED','ยังไม่เปิดคิววันนี้']:q.closed?['CLOSED','ปิดรับคิววันนี้']:q.paused?['PAUSED','พักเบรก']:['OPEN','เปิดรับคิว'];
// ---------- ชิ้นส่วนหน้าจอ
export const head=(lb,cl,btn)=>`<div class="hd"><img class="lo" src="./rose/logo.jpg" width="44" height="44" alt="โลโก้ร้านพัคแชยอง"><div class="t"><b>PARK CHAEYOUNG</b><span>HAIR STUDIO</span></div><span class="lv ${cl}" role="status"><i></i>${lb}</span>${btn}</div>`;
export function gauge(q,t,st){const c=cur(q),u=used(q,t),p=c?Math.min(1,u/c.minutes):0,k=!c?'idle':st?'stale':q.paused?'pause':u>c.minutes?'over':'run',A=Math.PI*(1-p),X=(r,a=A)=>(120+Math.cos(a)*r).toFixed(1),Y=(r,a=A)=>(118-Math.sin(a)*r).toFixed(1);
 return`<svg class="gg ${k}" viewBox="0 0 240 130" role="img" aria-label="${c?`คิว ${c.ticket} ผ่านไป ${u} จากประมาณ ${c.minutes} นาที`:'ยังไม่มีคิวกำลังตัด'}"><path class="tr" d="M20 118A100 100 0 0 1 220 118" fill="none" stroke-width="20" stroke-linecap="round"/>${c&&p>0?`<path class="ar" d="M20 118A100 100 0 0 1 ${X(100)} ${Y(100)}" fill="none" stroke-width="20" stroke-linecap="round"/>`:''}<text x="117" y="117" font-size="${c&&c.ticket>99?66:88}" fill="url(#gn)">${c?c.ticket:'–'}</text></svg>`}
export const near=(q,t)=>used(q,t)>(cur(q)?.minutes??1e9);
export const SKY=[['sakura','ซากุระ'],['snow','หิมะ'],['rain','ฝนตก'],['storm','ฝนฟ้าแลบ'],['fire','พลุสีรุ้ง'],['stars','ดาวประกาย'],['off','ปิดทั้งหมด']];
export const mood={sky:'off'};
const MK='pcy-rose-atmosphere-v1';try{const v=localStorage.getItem(MK);if(SKY.some(x=>x[0]===v))mood.sky=v}catch{}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)mood.sky='off';
let running=false;
export function setSky(v){mood.sky=v;try{localStorage.setItem(MK,v)}catch{}if(v!=='off'&&!running){running=true;requestAnimationFrame(sky)}}
const pt=[...Array(16)].map((_,i)=>({x:Math.random(),y:Math.random(),s:.5+Math.random()*.7,a:i}));let last=0;
function sky(ts){if(mood.sky==='off'){running=false;document.querySelectorAll('.app>canvas').forEach(c=>c.width=1);return}requestAnimationFrame(sky);if(ts-last<33)return;last=ts;for(const c of document.querySelectorAll('.app>canvas')){const w=c.clientWidth,h=c.clientHeight,g=c.getContext('2d');if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.clearRect(0,0,w,h);const k=mood.sky,z=ts/1000;
 if(k==='storm'&&z%7<.18){g.fillStyle='#f2cad822';g.fillRect(0,0,w,h)}
 for(const p of pt){const v=/rain|storm/.test(k)?.55:.035,y=((p.y+z*v*p.s)%1)*h,x=((p.x+Math.sin(z*.4+p.a)*.03+1)%1)*w;g.save();
  if(k==='stars'){g.globalAlpha=.3+.6*Math.abs(Math.sin(z+p.a));g.fillStyle='#FFF0F6';g.beginPath();g.arc(p.x*w,p.y*h,1.8*p.s,0,7);g.fill()}
  else if(k==='fire'){const f=(z*.25+p.a%4*.25)%1,q=p.a%4,cx=[.2,.75,.45,.85][q]*w,cy=[.2,.12,.35,.45][q]*h,A=p.a*1.57+q;g.globalAlpha=1-f;g.fillStyle=`hsl(${p.a*40} 80% 78%)`;for(let j=0;j<5;j++){g.beginPath();g.arc(cx+Math.cos(A+j*.31)*f*90,cy+Math.sin(A+j*.31)*f*90+f*f*26,2.2,0,7);g.fill()}}
  else if(/rain|storm/.test(k)){g.strokeStyle='#F06AA988';g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+16);g.stroke()}
  else if(k==='snow'){g.fillStyle='#fff';g.globalAlpha=.8;g.beginPath();g.arc(x,y,3*p.s,0,7);g.fill()}
  else{g.translate(x,y);g.rotate(z*.5+p.a);g.scale(p.s,p.s*.7);g.fillStyle=['#F1D4DF','#E59CB5','#DFA6BC'][p.a%3];g.globalAlpha=.75;g.beginPath();g.moveTo(0,-4);g.bezierCurveTo(9,-11,11,4,0,10);g.bezierCurveTo(-11,4,-9,-11,0,-4);g.fill()}g.restore()}}}
export const sheetBox=(h,b)=>`<div class="sh" data-a="bg"><div role="dialog" aria-modal="true" aria-label="${h}"><div class="x"><h2>${h}</h2><button class="ib" data-a="shut" aria-label="ปิด">${ic('x')}</button></div>${b}</div></div>`;
export const copy=async text=>{try{await navigator.clipboard.writeText(text);return true}catch{
 const a=document.createElement('textarea');a.value=text;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();return ok}};
// วาดหน้าใหม่โดยไม่ทำให้ปุ่มเปลี่ยนใต้นิ้ว ไม่ตัดคำไทยที่กำลังพิมพ์ และไม่เลื่อนจอ
export function mount(html){
 const app=$('#app');app.innerHTML='<canvas aria-hidden="true"></canvas><div class="vv"></div>';const v=$('.vv',app);let down=false,typing=false,late=false;
 const draw=()=>{
  if(down||typing){late=true;return}late=false;
  const f=document.activeElement?.id,p=document.activeElement?.selectionStart,keep=[...v.querySelectorAll('.sc,.qa,.st1')].map(e=>e.scrollTop);
  v.innerHTML=html();v.querySelectorAll('.sc,.qa,.st1').forEach((e,i)=>e.scrollTop=keep[i]||0);
  if(f&&v.contains(document.getElementById(f))){const e=document.getElementById(f);e.focus({preventScroll:true});try{if(p!=null)e.setSelectionRange(p,p)}catch{}}
 };
 const free=()=>setTimeout(()=>{down=false;if(late)draw()},60);
 addEventListener('pointerdown',()=>{down=true},true);for(const e of['pointerup','pointercancel'])addEventListener(e,free,true);
 addEventListener('compositionstart',()=>{typing=true});addEventListener('compositionend',()=>{typing=false;if(late)draw()});
 if(mood.sky!=='off')setSky(mood.sky);
 return draw;
}
// จับจอที่ถูกพักหรือค้าง: พอกลับมาให้ถามเซิร์ฟเวอร์ใหม่ก่อนถือว่าเป็นข้อมูลสด
export function watchAlive(sleepy,offline){
 let last=Date.now();const wake=()=>{const gap=Date.now()-last;last=Date.now();if(gap>45000)sleepy()};
 setInterval(wake,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
 addEventListener('pageshow',e=>{if(e.persisted)sleepy()});addEventListener('offline',offline);addEventListener('online',sleepy);
}
