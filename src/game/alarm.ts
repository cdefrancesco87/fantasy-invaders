// The alarm: one signal for every trap and every attack aimed at a spot. An exclamation mark above the place, that
// goes from yellow to red faster and faster until it strikes (Claudio, 2026-12-26)

const ALARM_YELLOW = '#ffd23f';
const ALARM_RED = '#ff3b2a';
const ALARM_SLOW = 3; // changes of colour in a second at the beginning
const ALARM_FAST = 16; // and just before the strike

/** Is it red now? t: seconds since the warning began; total: how long it lasts. It ends on red */
function alarmRed(t: number, total: number) {
  const k = t / total;
  if (k >= 1) return true;
  const changes = total * (ALARM_SLOW * k + ((ALARM_FAST - ALARM_SLOW) * k ** 3) / 3);
  return Math.floor(changes) % 2 === 1;
}

const alarmColor = (t: number, total: number) => (alarmRed(t, total) ? ALARM_RED : ALARM_YELLOW);
