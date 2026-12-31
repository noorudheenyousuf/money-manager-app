// The app's own calendar: a sheet from the bottom, used for the month in the header and for every date field.
// Swipe (or use the arrows) for the next month; tap the title for the 12 months, where a swipe changes the year.

const calendar = {
  view: 'days',     // 'days' or 'months'
  month: '',        // the month shown, 'YYYY-MM'
  selected: '',     // the chosen day, 'YYYY-MM-DD'
  onDay: null,      // called with the tapped day
  onMonth: null,    // called with the month shown (the header's calendar only)
  dragged: false,   // a swipe must not count as a tap
  sliding: false
};

const toDayStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const getTodayStr = () => toDayStr(new Date());
const formatDay = (dayStr, options = { day: '2-digit', month: 'short', year: 'numeric' }) =>
  new Date(`${dayStr}T00:00:00`).toLocaleDateString('en-GB', options);

function openCalendar({ month, selected = '', onDay, onMonth = null }) {
  if (document.activeElement) document.activeElement.blur(); // puts the keyboard away
  Object.assign(calendar, { view: 'days', month, selected, onDay, onMonth, dragged: false, sliding: false });
  document.getElementById('calendar-apply').classList.toggle('hidden', !onMonth);
  document.getElementById('calendar-now').textContent = onMonth ? 'This month' : 'Today';
  renderCalendar();
  document.getElementById('calendar-modal').classList.remove('hidden');
}

function closeCalendar() {
  document.getElementById('calendar-modal').classList.add('hidden');
}

// Header: a day opens that day in Entries, the button shows the whole month
function openMonthCalendar() {
  openCalendar({
    month: state.currentMonth,
    selected: state.filterDay,
    onDay: day => showMonth(day.slice(0, 7), day),
    onMonth: month => showMonth(month)
  });
}

// Date fields: a hidden input holds the value, the button shows it
function openDateField(inputId) {
  const value = document.getElementById(inputId).value || getTodayStr();
  openCalendar({ month: value.slice(0, 7), selected: value, onDay: day => setDateField(inputId, day) });
}

function setDateField(inputId, day) {
  document.getElementById(inputId).value = day;
  document.getElementById(`${inputId}-display`).textContent = formatDay(day);
}

// ---------- drawing ----------

const calendarStep = () => (calendar.view === 'days' ? 1 : 12);

function renderCalendar() {
  const { view, month } = calendar;
  const isDays = view === 'days';
  const title = document.getElementById('calendar-title');
  title.querySelector('span').textContent = isDays ? getMonthYearFormatted(month) : month.slice(0, 4);
  title.setAttribute('aria-expanded', String(!isDays));
  document.getElementById('calendar-prev').setAttribute('aria-label', isDays ? 'Previous month' : 'Previous year');
  document.getElementById('calendar-next').setAttribute('aria-label', isDays ? 'Next month' : 'Next year');
  document.getElementById('calendar-weekdays').classList.toggle('is-off', !isDays);
  document.getElementById('calendar-apply').textContent = `Show ${getMonthYearFormatted(month, { month: 'short', year: 'numeric' })}`;

  const page = isDays ? calendarDays : calendarMonths;
  const track = document.getElementById('calendar-track');
  track.innerHTML = [-1, 0, 1].map(n =>
    `<div class="calendar-page ${isDays ? '' : 'is-months'}" ${n ? 'inert' : ''}>${page(shiftMonth(month, n * calendarStep()))}</div>`
  ).join('');
  moveCalendarTrack(0);
}

function calendarDays(month) {
  const [y, m] = month.split('-').map(Number);
  const today = getTodayStr();
  const count = new Date(y, m, 0).getDate();
  let html = '<i></i>'.repeat(new Date(y, m - 1, 1).getDay());
  for (let d = 1; d <= count; d++) {
    const day = `${month}-${String(d).padStart(2, '0')}`;
    html += `<button type="button" data-day="${day}" class="${day === today ? 'is-now' : ''} ${day === calendar.selected ? 'is-on' : ''}"
      aria-label="${formatDay(day, { day: 'numeric', month: 'long', year: 'numeric' })}" ${day === calendar.selected ? 'aria-pressed="true"' : ''}>${d}</button>`;
  }
  return html;
}

function calendarMonths(month) {
  const chosen = calendar.selected.slice(0, 7) || state.currentMonth;
  return Array.from({ length: 12 }, (_, i) => {
    const my = `${month.slice(0, 4)}-${String(i + 1).padStart(2, '0')}`;
    return `<button type="button" data-month="${my}" class="${my === getCurrentMonthStr() ? 'is-now' : ''} ${my === chosen ? 'is-on' : ''}"
      aria-label="${getMonthYearFormatted(my)}">${getMonthYearFormatted(my, { month: 'short' })}</button>`;
  }).join('');
}

// ---------- moving ----------

function moveCalendarTrack(px, animate = false) {
  const track = document.getElementById('calendar-track');
  track.style.transition = animate ? 'transform 0.22s ease-out' : 'none';
  track.style.transform = `translateX(calc(-100% / 3 + ${px}px))`;
}

// dir 1: next, -1: previous, 0: back to where it was
function slideCalendar(dir) {
  if (calendar.sliding) return;
  calendar.sliding = true;
  moveCalendarTrack(-dir * document.getElementById('calendar-window').offsetWidth, true);
  setTimeout(() => {
    calendar.sliding = false;
    if (!dir) return;
    calendar.month = shiftMonth(calendar.month, dir * calendarStep());
    renderCalendar();
  }, 230);
}

function toggleCalendarMonths() {
  if (calendar.sliding) return;
  calendar.view = calendar.view === 'days' ? 'months' : 'days';
  renderCalendar();
}

function pickCalendarDay(day) {
  const { onDay } = calendar;
  closeAfterSubmit(closeCalendar);
  onDay(day);
}

// "Today" in a date field, "This month" in the header
function pickCalendarNow() {
  if (calendar.onMonth) applyCalendarMonth(getCurrentMonthStr());
  else pickCalendarDay(getTodayStr());
}

function applyCalendarMonth(month = calendar.month) {
  if (calendar.sliding) return;
  const { onMonth } = calendar;
  closeAfterSubmit(closeCalendar);
  onMonth(month);
}

function initCalendar() {
  const box = document.getElementById('calendar-window');
  let start = null;

  box.addEventListener('pointerdown', e => {
    calendar.dragged = false;
    start = calendar.sliding || !e.isPrimary ? null : { x: e.clientX, y: e.clientY, at: e.timeStamp };
  });
  box.addEventListener('pointermove', e => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start.x;
    if (!calendar.dragged) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - start.y)) return;
      calendar.dragged = true;
      box.setPointerCapture(e.pointerId);
    }
    moveCalendarTrack(dx);
  });
  const end = e => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start.x;
    const isFlick = Math.abs(dx) > 25 && e.timeStamp - start.at < 300;
    start = null;
    if (!calendar.dragged) return;
    const isFar = Math.abs(dx) > box.offsetWidth / 4;
    slideCalendar(e.type === 'pointerup' && (isFlick || isFar) ? (dx < 0 ? 1 : -1) : 0);
  };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
  // Otherwise the browser takes the swipe for a scroll too, and ignores the first tap after it
  box.addEventListener('touchmove', e => { if (calendar.dragged && e.cancelable) e.preventDefault(); }, { passive: false });

  box.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || calendar.dragged || calendar.sliding) return;
    if (btn.dataset.day) {
      pickCalendarDay(btn.dataset.day);
    } else {
      calendar.month = btn.dataset.month;
      toggleCalendarMonths();
    }
  });
}
