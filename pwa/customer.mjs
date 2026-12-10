import { publicView, statusText, ticket } from './queue.mjs';

import { asLocalQueue } from '../queue-public.mjs';

const $ = id => document.getElementById(id);
const clock = new Intl.DateTimeFormat('th-TH', {
  timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
let state = null;
let connection = 'loading';

function node(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function render() {
  const live = connection === 'live' && navigator.onLine;
  const view = live ? publicView(state) : null;
  const connectionLabel = live ? 'อัปเดตสด' : !navigator.onLine ? 'ออฟไลน์' :
    connection === 'error' ? 'เชื่อมต่อข้อมูลไม่ได้' : 'กำลังเชื่อมต่อ';
  if ($('connection').textContent !== connectionLabel) $('connection').textContent = connectionLabel;
  $('connection').dataset.live = String(live);
  $('current').textContent = view?.current ? ticket(view.current) : '—';
  $('current-meta').textContent = view?.current ? 'รอบ ' + (view.current.round ?? 1) :
    view ? 'ยังไม่มีคิวที่กำลังตัด' : '';
  $('status').textContent = view ? statusText(state) : live ? 'ยังไม่เปิดคิววันนี้' : 'รอข้อมูลคิว';
  $('count').textContent = view ? view.waiting.length + ' คิว' : '—';

  const rows = (view?.waiting ?? []).map(({ item, waitMinutes, eta }) => {
    const entry = node('li', 'queue-entry', '');
    const title = node('div', 'row', '');
    const number = node('strong', 'ticket', 'คิว ' + ticket(item));
    title.append(number, node('span', 'subtle small', 'รอบ ' + (item.round ?? 1)));
    const time = node('div', 'eta', '');
    time.append(node('strong', '', waitMinutes ? 'ประมาณ ' + waitMinutes + ' นาที' :
      view.uncertain ? 'รอเรียกคิว' : 'พร้อมเรียกคิว'));
    if (!view.uncertain && waitMinutes) time.append(node('span', 'subtle small', 'ราว ' + clock.format(eta) + ' น.'));
    entry.append(title, time);
    return entry;
  });
  $('waiting').replaceChildren(...rows);
  $('empty').hidden = rows.length > 0;
  $('empty').textContent = view ? 'ยังไม่มีคิวรอ' : live ? 'ยังไม่มีข้อมูลคิวของวันนี้' :
    connection === 'error' || !navigator.onLine ? 'เช็กอินเทอร์เน็ต แล้วเปิดหน้านี้ใหม่' : 'กำลังโหลดคิวหน้าร้าน';
  $('timing').hidden = !rows.length;
  $('timing').textContent = view?.pauseMinutes ? 'ร้านพักอีกประมาณ ' + view.pauseMinutes + ' นาที รวมในเวลารอแล้ว' :
    view?.uncertain ? 'เวลาเรียกคิวอาจช้ากว่าที่แสดง' : 'เวลารอโดยประมาณ อาจเปลี่ยนตามคิวหน้าร้าน';
}

setInterval(render, 15000);
window.addEventListener('online', render);
window.addEventListener('offline', render);
try {
  const [{ connectQueue }, { onSnapshot }] = await Promise.all([
    import('./firebase.mjs'),
    import('https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js')
  ]);
  onSnapshot(connectQueue().queue, { includeMetadataChanges: true }, snapshot => {
    try {
      state = snapshot.exists() ? asLocalQueue(snapshot.data()) : null;
      connection = snapshot.metadata.fromCache ? 'loading' : 'live';
    } catch {
      connection = 'error';
    }
    render();
  }, () => {
    connection = 'error';
    render();
  });
} catch {
  connection = 'error';
  render();
}

