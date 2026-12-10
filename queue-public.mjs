// Explicitly select fields. Never copy owner items or state into the public document.
export function projectQueue(state) {
  const current = state.items.find(item => item.n === state.current) ?? null;
  const waiting = state.items.filter(item => item.state === 'waiting')
    .sort((a,b) => (a.priority || 0) - (b.priority || 0) || a.n - b.n);
  const ticket = item => ({ ticket: Number(item.ticket ?? item.n), round: Number(item.round ?? 1) });
  const duration = item => Number(item.minutes) > 0 ? Number(item.minutes) : 35;
  let offsetMinutes = 0;
  return {
    day: state.day, round: Number(state.round ?? 1),
    closed: Boolean(state.closed), paused: Boolean(state.paused),
    pauseEstimateUntil: state.paused ? Number(state.pauseUntil) || 0 : 0,
    current: current ? {
      ...ticket(current),
      estimateEndAt: current.startedAt > 0 ? Number(current.startedAt) + duration(current) * 60000 : 0,
      estimateMinutes: duration(current)
    } : null,
    waiting: waiting.map(item => {
      const row = {...ticket(item), offsetMinutes};
      offsetMinutes += duration(item);
      return [row.ticket, row.round, row.offsetMinutes].join(':');
    }).join(';')
  };
}

export function decodeWaiting(encoded) {
  if (encoded === '') return [];
  return encoded.split(';').map(entry => {
    const [ticket, round, offsetMinutes] = entry.split(':').map(Number);
    return {ticket, round, offsetMinutes};
  });
}

// Local adapter for the installed PWA's existing estimate and status rendering.
export function asLocalQueue(view) {
  const current = view.current;
  const waiting = decodeWaiting(view.waiting);
  const items = waiting.map((row,index) => ({
    n:index+2, ticket:row.ticket, round:row.round, state:'waiting',
    minutes:waiting[index+1] ? waiting[index+1].offsetMinutes-row.offsetMinutes : 35
  }));
  if (current) items.unshift({
    n:1, ticket:current.ticket, round:current.round, state:'serving',
    minutes:current.estimateMinutes,
    startedAt:current.estimateEndAt ? current.estimateEndAt-current.estimateMinutes*60000 : 0
  });
  return {day:view.day,closed:view.closed,paused:view.paused,pauseUntil:view.pauseEstimateUntil,current:current?1:null,items};
}

