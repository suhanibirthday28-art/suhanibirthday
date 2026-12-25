// Hobonichi Techo Original A6 (2027) — Yearly, Monthly, Weekly & Daily page templates

const MONTHS = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
const MONTHS_SHORT = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const WDAYS_EN = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
const WDAYS_JP = ['日','月','火','水','木','金','土'];

const QUOTES = [
  "A warm cup of tea and a quiet page can mend almost any day.",
  "Even the smallest cat knows the sunniest spot in the house.",
  "Write down the little things—they are the ones you will treasure most.",
  "May today bring you soft light, good music, and gentle thoughts.",
  "Every blank grid is a tiny room waiting for your story.",
  "Take your time. Good days are meant to be savoured slowly.",
  "A pocketful of kindness goes a very long way.",
  "Some days are for big adventures; some days are for cosy blankets.",
  "You are doing better than you think you are.",
  "Little joys, collected daily, make a whole happy life.",
  "Listen closely to the quiet moments—they have the sweetest melodies.",
  "Here’s to another page filled with things that made you smile."
];

function quoteForDate(y, m, d) {
  const idx = (y * 372 + m * 31 + d) % QUOTES.length;
  return QUOTES[idx];
}

// Synodic moon phase (0..29.53 days)
function moonInfo(y, m, d) {
  const lp = 2551443;
  const now = Date.UTC(y, m, d, 12, 0, 0) / 1000;
  const newMoon = Date.UTC(1970, 0, 7, 20, 35, 0) / 1000;
  const phase = ((now - newMoon) % lp + lp) % lp;
  const age = Math.floor(phase / 86400);
  const ratio = phase / lp;
  let icon = '🌑';
  if (ratio < 0.06 || ratio >= 0.94) icon = '🌑';
  else if (ratio < 0.22) icon = '🌒';
  else if (ratio < 0.30) icon = '🌓';
  else if (ratio < 0.45) icon = '🌔';
  else if (ratio < 0.56) icon = '🌕';
  else if (ratio < 0.72) icon = '🌖';
  else if (ratio < 0.80) icon = '🌗';
  else icon = '🌘';
  return { age, icon };
}

function daysInMonth(y, m) {
  return new Date(y, m + 1, 0).getDate();
}

function isBirthday(m, d) {
  return m === 11 && d === 28;
}

function miniCalendarHTML(y, m, highlightDay = null) {
  const first = new Date(y, m, 1);
  const startOffset = (first.getDay() + 6) % 7; // Mon=0
  const total = daysInMonth(y, m);
  let cells = '';
  for (let i = 0; i < startOffset; i++) cells += '<span></span>';
  for (let d = 1; d <= total; d++) {
    const hi = d === highlightDay ? ' class="mc-hi"' : (isBirthday(m, d) ? ' class="mc-bday"' : '');
    cells += `<span${hi}>${d}</span>`;
  }
  return `<div class="mini-cal">
    <div class="mc-head"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
    <div class="mc-grid">${cells}</div>
  </div>`;
}

export function getSpreadSpec(state) {
  if (state.view === 'yearly') {
    const h = state.yearlyHalf || 0;
    return {
      leftId: `year-2027-${h}-L`,
      rightId: `year-2027-${h}-R`,
      label: '2027 Yearly Index',
      progress: h === 0 ? 0.04 : 0.08,
      leftSpec: { kind: 'yearly', half: h, side: 'L' },
      rightSpec: { kind: 'yearly', half: h, side: 'R' }
    };
  }
  if (state.view === 'monthly') {
    const m = state.monthIdx ?? 0;
    return {
      leftId: `month-2027-${m}-L`,
      rightId: `month-2027-${m}-R`,
      label: `${MONTHS[m]} 2027`,
      progress: 0.1 + (m / 11) * 0.12,
      leftSpec: { kind: 'monthly', y: 2027, m, side: 'L' },
      rightSpec: { kind: 'monthly', y: 2027, m, side: 'R' }
    };
  }
  if (state.view === 'weekly') {
    const w = state.weekIdx ?? 0;
    const start = new Date(2027, 0, 4 + w * 7);
    return {
      leftId: `week-2027-${w}-L`,
      rightId: `week-2027-${w}-R`,
      label: `Week ${w + 1} · ${MONTHS_SHORT[start.getMonth()]} ${start.getFullYear()}`,
      progress: 0.22 + (w / 51) * 0.22,
      leftSpec: { kind: 'weekly', w, start, side: 'L' },
      rightSpec: { kind: 'weekly', w, start, side: 'R' }
    };
  }
  const sIdx = state.dailySpreadIdx ?? 0;
  const d1 = new Date(2027, 0, 1 + sIdx * 2);
  const d2 = new Date(2027, 0, 2 + sIdx * 2);
  const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  return {
    leftId: `day-${fmt(d1)}`,
    rightId: `day-${fmt(d2)}`,
    label: `${MONTHS_SHORT[d1.getMonth()]} ${d1.getDate()}–${d2.getDate()}, ${d1.getFullYear()}`,
    progress: 0.12 + (sIdx / 182) * 0.84,
    leftSpec: { kind: 'daily', date: d1, side: 'L' },
    rightSpec: { kind: 'daily', date: d2, side: 'R' }
  };
}

export function renderPageHTML(spec, pageRecord) {
  if (spec.kind === 'yearly') return renderYearly(spec);
  if (spec.kind === 'monthly') return renderMonthly(spec);
  if (spec.kind === 'weekly') return renderWeekly(spec);
  return renderDaily(spec, pageRecord);
}

function renderYearly(spec) {
  const startMonth = spec.half === 0 ? (spec.side === 'L' ? 0 : 3) : (spec.side === 'L' ? 6 : 9);
  let cols = '';
  for (let i = 0; i < 3; i++) {
    const m = startMonth + i;
    const total = daysInMonth(2027, m);
    let rows = '';
    for (let d = 1; d <= total; d++) {
      const dow = new Date(2027, m, d).getDay();
      const cls = dow === 0 ? 'yr-sun' : (dow === 6 ? 'yr-sat' : '');
      const bday = isBirthday(m, d) ? ' 🎂' : '';
      rows += `<div class="yr-row ${cls}"><span class="yr-d">${d}</span><span class="yr-w">${WDAYS_EN[dow][0]}</span><span class="yr-note">${bday}</span></div>`;
    }
    cols += `<div class="yr-col"><div class="yr-mhead">${MONTHS_SHORT[m]} <span>${String(m + 1).padStart(2, '0')}</span></div>${rows}</div>`;
  }
  return `<div class="tpl-yearly">
    <div class="yr-top"><span>2027</span><span>YEARLY INDEX</span></div>
    <div class="yr-cols">${cols}</div>
  </div>`;
}

function renderMonthly(spec) {
  const { y, m, side } = spec;
  const first = new Date(y, m, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const total = daysInMonth(y, m);
  // Left page: Mon, Tue, Wed (cols 0,1,2). Right page: Thu, Fri, Sat, Sun (cols 3,4,5,6)
  const colIndices = side === 'L' ? [0, 1, 2] : [3, 4, 5, 6];
  let headers = '';
  for (const c of colIndices) {
    const dow = (c + 1) % 7;
    const cls = dow === 0 ? 'mo-sun-h' : (dow === 6 ? 'mo-sat-h' : '');
    headers += `<div class="mo-whead ${cls}"><span>${WDAYS_JP[dow]}</span> ${WDAYS_EN[dow]}</div>`;
  }
  let grid = '';
  for (let row = 0; row < 5; row++) {
    for (const c of colIndices) {
      const cellNum = row * 7 + c - startOffset + 1;
      const valid = cellNum >= 1 && cellNum <= total;
      const dow = (c + 1) % 7;
      const cls = dow === 0 ? 'mo-sun' : (dow === 6 ? 'mo-sat' : '');
      const bday = valid && isBirthday(m, cellNum) ? '<span class="mo-bday">🎂 Suhani</span>' : '';
      grid += `<div class="mo-cell ${cls}">${valid ? `<span class="mo-num">${cellNum}</span>${bday}` : ''}</div>`;
    }
  }
  const tab = side === 'L' ? `<div class="mo-title-box"><span>2027</span><b>${MONTHS_SHORT[m]}</b></div>` : '';
  return `<div class="tpl-monthly tpl-monthly-${side}">
    ${tab}
    <div class="mo-headers" style="grid-template-columns:repeat(${colIndices.length},1fr)">${headers}</div>
    <div class="mo-grid" style="grid-template-columns:repeat(${colIndices.length},1fr)">${grid}</div>
  </div>`;
}

function renderWeekly(spec) {
  const { start, side, w } = spec;
  const indices = side === 'L' ? [0, 1, 2, 3] : [4, 5, 6];
  let bands = '';
  for (const idx of indices) {
    const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + idx);
    const dow = dt.getDay();
    const cls = dow === 0 ? 'wk-sun' : (dow === 6 ? 'wk-sat' : '');
    const bday = isBirthday(dt.getMonth(), dt.getDate()) ? ' 🎂 Happy Birthday!' : '';
    bands += `<div class="wk-band ${cls}">
      <div class="wk-dayhead"><b>${dt.getDate()}</b> <span>${WDAYS_EN[dow]}</span> <small>${MONTHS_SHORT[dt.getMonth()]}${bday}</small></div>
    </div>`;
  }
  if (side === 'R') {
    bands += `<div class="wk-band wk-focus"><div class="wk-dayhead"><span>WEEK ${w + 1} FOCUS</span></div></div>`;
  }
  return `<div class="tpl-weekly">${bands}</div>`;
}

function renderDaily(spec, pageRecord) {
  const dt = spec.date;
  const y = dt.getFullYear(), m = dt.getMonth(), d = dt.getDate(), dow = dt.getDay();
  const moon = moonInfo(y, m, d);
  const checks = pageRecord?.checks || [false, false, false, false, false];
  const isSun = dow === 0;
  const bday = isBirthday(m, d);
  const bdayBadge = bday ? `<div class="day-bday">✦ Happy Birthday, Suhani ✦</div>` : '';
  const bdayPetals = bday ? `<div class="bday-petals" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>` : '';

  let chkHTML = '';
  for (let i = 0; i < 5; i++) {
    chkHTML += `<button type="button" class="day-chk ${checks[i] ? 'checked' : ''}" data-chk="${i}" aria-label="Check ${i + 1}">${checks[i] ? '✓' : ''}</button>`;
  }

  const hours = [6, 9, 12, 15, 18, 21, 24, 3];
  const timeHTML = hours.map(h => `<span>${h}</span>`).join('');

  return `<div class="tpl-daily${bday ? ' is-bday-page' : ''}">
    ${bdayPetals}
    <div class="day-top">
      <div class="day-datebox ${isSun ? 'is-sun' : ''}">
        <span class="dd-mo">${MONTHS_SHORT[m]}</span>
        <span class="dd-num">${d}</span>
        <span class="dd-wd">${WDAYS_EN[dow]}</span>
        <span class="dd-moon" title="Moon age ${moon.age}">${moon.icon} <small>${moon.age}</small></span>
      </div>
      <div class="day-checks">${chkHTML}</div>
      ${bdayBadge}
    </div>
    <div class="day-timeline">${timeHTML}</div>
    <div class="day-bottom">
      <p class="day-quote">${quoteForDate(y, m, d)}</p>
      ${miniCalendarHTML(y, m, d)}
    </div>
    ${spec.side === 'R' ? `<div class="edge-tab">${m + 1}</div>` : ''}
  </div>`;
}
