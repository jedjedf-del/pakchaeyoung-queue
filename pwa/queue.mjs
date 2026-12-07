const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit'
});
const minute = 60000;
export const durations = [25, 35, 40, 50];
export const bangkokDay = (now = Date.now()) => formatter.format(now);

export function blank(day) {
  return { day, next: 1, items: [], current: null, paused: false, closed: false, pauseUntil: null };
}

export function normalize(state, day) {
  if (!state) return blank(day);
  if (!Array.isArray(state.items) || !Number.isSafeInteger(state.next) || state.next < 1) {
    throw new Error('รูปแบบข้อมูลคิวไม่ถูกต้อง');
  }
  return { ...state, current: state.current ?? null, round: state.round ?? 1, roundStart: state.roundStart ?? 1 };
}

export const sortedWaiting = (items) => items.filter(item => item.state === 'waiting')
  .sort((a, b) => (a.priority || 0) - (b.priority || 0) || a.n - b.n);
export const ticket = (item) => Number(item.ticket ?? item.n);
export const nextTicket = (state) => state.next - (state.roundStart ?? 1) + 1;
export const liveItems = (state) => state.items.filter(item =>
  ['serving', 'waiting', 'skipped'].includes(item.state));
export const serviceMinutes = item => Number(item?.minutes) > 0 ? Number(item.minutes) : 35;

export function statusText(state) {
  if (state.closed && state.paused) return 'ปิดรับคิวใหม่ · กำลังพัก';
  if (state.closed) return 'ปิดรับคิวใหม่';
  if (state.paused) return 'พักชั่วคราว';
  return 'เปิดรับคิวหน้าร้าน';
}

export function publicView(state, now = Date.now()) {
  const day = bangkokDay(now);
  if (!state || state.day !== day) return null;
  const current = state.items.find(item => item.n === state.current) ?? null;
  const remaining = current ? serviceMinutes(current) * minute -
    (current.startedAt > 0 ? Math.max(0, now - current.startedAt) : 0) : 0;
  const pause = state.paused ? Math.max(0, Number(state.pauseUntil || 0) - now) : 0;
  const uncertain = (state.paused && pause <= 0) || (current !== null && remaining <= 0);
  let wait = pause + Math.max(0, remaining);
  const waiting = sortedWaiting(state.items).map(item => {
    const row = { item, waitMinutes: Math.ceil(wait / minute), eta: now + wait };
    wait += serviceMinutes(item) * minute;
    return row;
  });
  return { current, waiting, uncertain, pauseMinutes: Math.ceil(pause / minute) };
}

function requireDuration(minutes) {
  if (!durations.includes(minutes)) throw new Error('กรุณาเลือกเวลาตัดที่กำหนด');
}

export function applyAction(snapshot, action, now = Date.now()) {
  const day = bangkokDay(now);
  let state = normalize(structuredClone(snapshot), day);
  if (action.type === 'reset') {
    if (state.day !== action.day || state.next !== action.next || state.current !== action.current || liveItems(state).length) {
      throw new Error('ข้อมูลคิวเปลี่ยนแล้ว หรือยังมีคิวค้าง กรุณาตรวจสอบอีกครั้ง');
    }
    return blank(day);
  }
  if (state.day !== action.day) throw new Error('วันของคิวเปลี่ยนแล้ว กรุณาตรวจสอบข้อมูลล่าสุด');
  if (state.day !== day) {
    if (action.type === 'issue' && liveItems(state).length === 0) state = blank(day);
    else if (!['finish', 'skip', 'cancel'].includes(action.type)) throw new Error('กรุณาเคลียร์คิววันก่อนแล้วเริ่มวันใหม่');
  }
  const current = state.items.find(item => item.n === state.current);
  const target = state.items.find(item => item.n === action.id);
  switch (action.type) {
    case 'issue':
      requireDuration(action.minutes);
      if (state.paused || state.closed) throw new Error('ร้านกำลังพักหรือปิดรับคิวใหม่');
      state.items.push({ n: state.next, ticket: nextTicket(state), round: state.round ?? 1,
        state: 'waiting', minutes: action.minutes, nickname: String(action.nickname ?? '').trim().slice(0, 24), created: now });
      state.next++;
      break;
    case 'start':
      if (current || state.paused) throw new Error('กรุณาจบคิวปัจจุบันหรือเปิดร้านต่อก่อนเรียกคิว');
      if (!target || sortedWaiting(state.items)[0]?.n !== target.n) throw new Error('คิวถัดไปเปลี่ยนแล้ว');
      target.state = 'serving';
      target.startedAt = now;
      state.current = target.n;
      break;
    case 'finish':
    case 'skip':
      if (!current || current.n !== action.id) throw new Error('คิวที่กำลังตัดเปลี่ยนแล้ว');
      if (action.type === 'finish') {
        current.state = 'done';
        current.finishedAt = now;
        current.actualMinutes = current.startedAt ? Math.max(0, Math.round((now - current.startedAt) / minute)) : null;
      } else current.state = 'skipped';
      state.current = null;
      break;
    case 'duration':
      if (!current || current.n !== action.id) throw new Error('คิวที่กำลังตัดเปลี่ยนแล้ว');
      requireDuration(action.minutes);
      current.minutes = action.minutes;
      break;
    case 'restore':
      if (target?.state !== 'skipped') throw new Error('คิวนี้กลับเข้ารายการแล้วหรือถูกยกเลิก');
      target.state = 'waiting';
      target.priority = -1;
      break;
    case 'cancel':
      if (!target || !['waiting', 'skipped'].includes(target.state)) throw new Error('คิวนี้เปลี่ยนสถานะแล้ว');
      target.state = 'cancelled';
      break;
    case 'pause':
      if (!Number.isInteger(action.minutes) || action.minutes < 1 || action.minutes > 240) throw new Error('กรุณาระบุเวลาพัก 1–240 นาที');
      state.paused = true;
      state.pauseUntil = now + action.minutes * minute;
      break;
    case 'resume':
      state.paused = false;
      state.pauseUntil = null;
      break;
    case 'close':
      state.closed = true;
      break;
    case 'reopen':
      state.closed = false;
      break;
    case 'round':
      if (state.round !== action.round || state.next !== action.next) throw new Error('เลขบัตรเปลี่ยนแล้ว');
      state.round++;
      state.roundStart = state.next;
      break;
    default: throw new Error('ไม่พบคำสั่ง');
  }
  return state;
}
