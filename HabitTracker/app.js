/* Habit Tracker. Same storage idea as Offline Money Manager: JSON lists in this browser's localStorage. */
(() => {
  const $ = (id) => document.getElementById(id);
  const save = (k, v) => {
    try { localStorage.setItem('pmg_hab_' + k, JSON.stringify(v)); return true; }
    catch (e) { toast('Could not save. Browser storage is blocked or full.'); return false; }
  };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pmg_hab_' + k)) ?? d; } catch (e) { return d; } };

  const ICONS = ['💧', '📖', '🏃', '🧘', '💪', '🥗', '😴', '✍️', '🧹', '💊', '🙏', '🎯', '🚭', '📵', '🍬', '☕'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const IDEAS = [
    { name: 'Drink water', icon: '💧', target: 8, unit: 'glasses' },
    { name: 'Read', icon: '📖', target: 10, unit: 'pages' },
    { name: 'Exercise', icon: '🏃' },
    { name: 'Meditate', icon: '🧘' },
    { name: 'No smoking', icon: '🚭', type: 'quit' }
  ];

  let habits = load('habits', []);
  let logs = load('logs', []);   // one entry per habit per day: { id, habitId, date, value, note }

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => new Date(s + 'T12:00:00');
  const shift = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => iso(new Date());
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  let statsView = 'graph', day = today(), lastToday = day, month = new Date(), tab = 'today', editId = null, formType = 'build', formIcon = ICONS[0], formDays = [];

  let logMap;
  const index = () => { logMap = new Map(logs.map((l) => [l.habitId + '|' + l.date, l])); };
  index();
  const logOf = (h, date) => logMap.get(h.id + '|' + date);
  const valueOf = (h, date) => logOf(h, date)?.value || 0;
  const isDone = (h, date) => valueOf(h, date) >= h.target;
  // A habit starts on the day it was added, or earlier if past days were filled in
  const startOf = (h) => logs.reduce((s, l) => (l.habitId === h.id && l.date < s ? l.date : s), h.created);
  const scheduled = (h, date) => h.days.includes(parse(date).getDay());
  const dueOn = (date) => habits.filter((h) => scheduled(h, date) && date >= startOf(h));

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  function setLog(h, date, value, note) {
    let l = logOf(h, date);
    if (!l) { l = { id: uid('log_'), habitId: h.id, date, value: 0, note: '' }; logs.push(l); }
    if (value !== undefined) l.value = Math.max(0, value);
    if (note !== undefined) l.note = note;
    l.updatedAt = new Date().toISOString();
    if (!l.value && !l.note) logs = logs.filter((x) => x !== l);
    index();
    save('logs', logs);
  }

  // Current and best run of scheduled days done. Today does not break a streak until it is over.
  function streaks(h) {
    let run = 0, best = 0;
    const end = today();
    for (let d = startOf(h); d <= end; d = shift(d, 1)) {
      if (!scheduled(h, d)) continue;
      if (isDone(h, d)) best = Math.max(best, ++run);
      else if (d !== end) run = 0;
    }
    return { now: run, best };
  }
  // Share of scheduled days done in the last n days
  function rate(h, n) {
    let due = 0, done = 0;
    const start = startOf(h);
    for (let i = 0; i < n; i++) {
      const d = shift(today(), -i);
      if (d < start || !scheduled(h, d)) continue;
      due++;
      if (isDone(h, d)) done++;
    }
    return due ? Math.round((done / due) * 100) : 0;
  }

  const goalText = (h) => (h.type === 'quit' ? 'Tick if you stayed away from it' : h.target > 1 ? `Goal: ${h.target} ${h.unit}` : 'Once a day');

  function renderToday() {
    const t = today();
    $('day-label').textContent = day === t ? 'Today' : parse(day).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    $('next-day').disabled = day >= t;
    // On today and past days, show every habit scheduled for that weekday, so old days can be filled in
    const list = habits.filter((h) => scheduled(h, day));
    const done = list.filter((h) => isDone(h, day)).length;
    $('progress').hidden = !list.length;
    $('progress').innerHTML = `<b>${done} of ${list.length} done</b> <small>${done === list.length && done ? '🎉 Great work!' : ''}</small><div class="track"><div class="fill" style="width:${list.length ? (done / list.length) * 100 : 0}%"></div></div>`;

    if (!habits.length) {
      $('habit-list').innerHTML = `<div class="empty"><b>Start your first habit</b><br>Tap + or pick one below.<div class="chips">${IDEAS.map((x, i) => `<button type="button" data-idea="${i}">${x.icon} ${x.name}</button>`).join('')}</div></div>`;
      return;
    }
    $('habit-list').innerHTML = list.map((h) => {
      const v = valueOf(h, day), ok = isDone(h, day), note = logOf(h, day)?.note, s = streaks(h).now;
      const count = h.target > 1
        ? `<button type="button" class="step" data-act="minus" aria-label="One less">−</button>` : '';
      return `<div class="habit ${ok ? 'done' : ''}" data-id="${h.id}">
        <span class="ico">${h.icon}</span>
        <button type="button" class="mid" data-act="edit" aria-label="Edit ${esc(h.name)}">
          <b>${esc(h.name)}</b>
          <small>${h.target > 1 ? `${v} / ${h.target} ${esc(h.unit)}` : h.type === 'quit' ? (ok ? 'Avoided ✓' : 'Did you avoid it?') : 'Once a day'}${s ? ` · 🔥 ${s}` : ''}</small>
          ${note ? `<small>📝 ${esc(note)}</small>` : ''}
        </button>
        <button type="button" class="note-btn" data-act="note" aria-label="Add note">📝</button>
        ${count}
        <button type="button" class="check" data-act="plus" aria-label="${h.target > 1 ? 'Add one' : 'Mark done'}">${ok ? '✓' : h.target > 1 ? '+' : ''}</button>
      </div>`;
    }).join('') || '<div class="empty">No habits scheduled on this day.</div>';
  }

  function sheetRows(scope) {
    const prefix = iso(month).slice(0, 7);
    return logs
      .filter((l) => scope === 'all' || l.date.startsWith(prefix))
      .map((l) => ({ l, h: habits.find((x) => x.id === l.habitId) }))
      .filter((r) => r.h)
      .sort((a, b) => b.l.date.localeCompare(a.l.date) || a.h.name.localeCompare(b.h.name));
  }
  function renderSheet() {
    const scope = $('sheet-scope').value, rows = sheetRows(scope);
    $('sheet').innerHTML = rows.length
      ? `<div class="sheet-wrap"><table><thead><tr><th>Date</th><th>Habit</th><th>Progress</th><th>Done</th><th>Note</th></tr></thead><tbody>${rows.map(({ l, h }) => `<tr><td>${l.date}</td><td>${h.icon} ${esc(h.name)}</td><td>${l.value} / ${h.target} ${esc(h.unit)}</td><td>${l.value >= h.target ? '✅' : '—'}</td><td>${esc(l.note)}</td></tr>`).join('')}</tbody></table></div>`
      : '<div class="empty" style="margin-top:10px;">No entries yet. Tick a habit on the Today tab.</div>';
  }

  function renderCalendar() {
    const y = month.getFullYear(), m = month.getMonth(), t = today();
    $('month-label').textContent = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    let html = DAYS.map((d) => `<span>${d}</span>`).join('') + '<span></span>'.repeat(new Date(y, m, 1).getDay());
    for (let n = 1; n <= new Date(y, m + 1, 0).getDate(); n++) {
      const d = iso(new Date(y, m, n));
      const due = dueOn(d), done = due.filter((h) => isDone(h, d)).length;
      const cls = [done && done === due.length ? 'full' : done ? 'part' : '', d === t ? 'today' : ''].join(' ');
      html += `<button type="button" class="${cls}" data-date="${d}" ${d > t ? 'disabled' : ''} aria-label="${d}: ${done} of ${due.length} done">${n}</button>`;
    }
    $('cal').innerHTML = html;
  }

  function renderStats() {
    $('stats').innerHTML = habits.map((h) => {
      const s = streaks(h);
      return `<div class="card"><h2>${h.icon} ${esc(h.name)}</h2><p>${goalText(h).replace(h.unit, () => esc(h.unit))}</p>
        <div class="stats">
          <div><b>🔥 ${s.now}</b><small>Current streak</small></div>
          <div><b>🏆 ${s.best}</b><small>Best streak</small></div>
          <div><b>${logs.filter((l) => l.habitId === h.id && l.value >= h.target).length}</b><small>Times done</small></div>
          <div><b>${rate(h, 7)}%</b><small>Last 7 days</small></div>
          <div><b>${rate(h, 30)}%</b><small>Last 30 days</small></div>
          <div><button type="button" data-edit="${h.id}">✏️ Edit</button></div>
        </div></div>`;
    }).join('') || '<div class="empty">Add a habit to see your stats.</div>';
  }

  // Two charts: how much was done on each of the last 14 days, and each habit over 30 days
  function renderGraph() {
    if (!habits.length) { $('graph').innerHTML = '<div class="empty">Add a habit to see your graph.</div>'; return; }
    const days = Array.from({ length: 14 }, (_, i) => shift(today(), i - 13)).map((d) => {
      const due = dueOn(d), done = due.filter((h) => isDone(h, d)).length;
      return { d, due: due.length, done, pct: due.length ? Math.round((done / due.length) * 100) : 0 };
    });
    const cols = days.map((x) => `<div class="col" title="${x.d}: ${x.done} of ${x.due} done">
        <small>${x.done || ''}</small>
        <div class="bar ${x.pct ? '' : 'zero'}" style="${x.pct ? `height:${x.pct * 0.72}%` : ''}"></div>
        <small>${parse(x.d).getDate()}</small>
      </div>`).join('');
    const bars = habits.map((h) => {
      const p = rate(h, 30);
      return `<div class="hbar"><div><span>${h.icon} ${esc(h.name)}</span><b>${p}%</b></div><div class="track"><div class="fill" style="width:${p}%"></div></div></div>`;
    }).join('');
    const summary = days.map((x) => `${x.d}: ${x.done} of ${x.due}`).join(', ');
    $('graph').innerHTML = `<div class="card"><h2>Last 14 days</h2><p>Taller bar means more of that day's habits were done. The number is how many.</p><div class="cols" role="img" aria-label="Habits done: ${summary}">${cols}</div></div>
      <div class="card"><h2>Each habit, last 30 days</h2><p>Share of its planned days that you completed.</p>${bars}</div>`;
  }

  function showStats(view) {
    statsView = view;
    ['graph', 'list'].forEach((v) => {
      $('show-' + v).classList.toggle('on', v === view);
      $('show-' + v).setAttribute('aria-pressed', v === view);
    });
    $('graph').hidden = view !== 'graph';
    $('stats').hidden = view !== 'list';
    render();
  }

  function render() {
    ({ today: renderToday, sheet: renderSheet, calendar: renderCalendar, stats: statsView === 'graph' ? renderGraph : renderStats, setup: () => {} })[tab]();
  }
  function switchTab(name) {
    tab = name;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== 'view-' + name; });
    $('fab').hidden = name === 'setup' || name === 'sheet';
    render();
    scrollTo(0, 0);
  }

  function renderForm() {
    $('type-build').classList.toggle('on', formType === 'build');
    $('type-quit').classList.toggle('on', formType === 'quit');
    $('goal-row').hidden = formType === 'quit';
    $('icons').innerHTML = ICONS.map((i) => `<button type="button" data-icon="${i}" class="${i === formIcon ? 'on' : ''}">${i}</button>`).join('');
    $('days').innerHTML = DAYS.map((d, i) => `<button type="button" data-day="${i}" class="${formDays.includes(i) ? 'on' : ''}" aria-pressed="${formDays.includes(i)}">${d}</button>`).join('');
  }
  function openForm(h) {
    editId = h?.id || null;
    formType = h?.type || 'build';
    formIcon = h?.icon || ICONS[0];
    formDays = h ? [...h.days] : [0, 1, 2, 3, 4, 5, 6];
    $('modal-title').textContent = h ? 'Edit habit' : 'New habit';
    $('name').value = h?.name || '';
    $('target').value = h?.target || 1;
    $('unit').value = h?.unit || '';
    $('delete').hidden = !h;
    renderForm();
    $('modal-bg').hidden = false;
  }
  const closeForm = () => { $('modal-bg').hidden = true; };

  function addHabit(data) {
    const h = { id: uid('hab_'), name: data.name, icon: data.icon || ICONS[0], type: data.type || 'build', target: data.target || 1, unit: data.unit || '', days: data.days || [0, 1, 2, 3, 4, 5, 6], created: data.created || today() };
    habits.push(h);
    return h;
  }

  $('habit-form').onsubmit = (e) => {
    e.preventDefault();
    const name = $('name').value.trim();
    if (!name) { toast('Enter a habit name'); return; }
    if (!formDays.length) { toast('Choose at least one day'); return; }
    if (habits.some((h) => h.id !== editId && h.name.toLowerCase() === name.toLowerCase())) { toast('You already have a habit with this name'); return; }
    const quit = formType === 'quit';
    const data = { name, icon: formIcon, type: formType, days: [...formDays].sort(), target: quit ? 1 : Math.min(100000, Math.max(1, Math.round(Number($('target').value) || 1))), unit: quit ? '' : $('unit').value.trim() };
    if (editId) Object.assign(habits.find((h) => h.id === editId), data);
    else addHabit(data);
    if (save('habits', habits)) toast('Habit saved');
    closeForm();
    render();
  };
  $('delete').onclick = () => {
    if (!editId || !confirm('Delete this habit and all its history?')) return;
    habits = habits.filter((h) => h.id !== editId);
    logs = logs.filter((l) => l.habitId !== editId);
    index();
    save('habits', habits);
    save('logs', logs);
    closeForm();
    render();
  };

  // ── Export / import ──────────────────────────────
  const HEADER = ['Date', 'Habit', 'Type', 'Value', 'Target', 'Unit', 'Done', 'Note', 'Days', 'Icon'];
  function exportRows(scope) {
    const rows = sheetRows(scope).map(({ l, h }) => [l.date, h.name, h.type, l.value, h.target, h.unit, l.value >= h.target ? 'yes' : 'no', l.note, h.days.join(' '), h.icon]);
    // A habit with no entries still needs a row, so a backup can bring it back
    if (scope === 'all') habits.filter((h) => !logs.some((l) => l.habitId === h.id)).forEach((h) => rows.push(['', h.name, h.type, 0, h.target, h.unit, 'no', '', h.days.join(' '), h.icon]));
    return rows;
  }
  function download(content, mime, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  // Stops a spreadsheet from running typed text as a formula
  const safeText = (v) => (/^[=+\-@']/.test(String(v)) ? "'" + v : String(v));
  const csvCell = (v) => `"${safeText(v).replace(/"/g, '""')}"`;
  function exportCsv(scope) {
    const rows = exportRows(scope);
    if (!rows.length) { toast('Nothing to export yet'); return; }
    download('\uFEFF' + [HEADER, ...rows].map((r) => r.map(csvCell).join(',')).join('\n'), 'text/csv;charset=utf-8;', `habit-sheet-${today()}.csv`);
    toast('CSV exported (ready for Excel / Google Sheets)');
  }
  function exportExcel(scope) {
    const rows = exportRows(scope);
    if (!rows.length) { toast('Nothing to export yet'); return; }
    const tr = (r, tag) => `<tr>${r.map((c) => `<${tag}>${esc(safeText(c))}</${tag}>`).join('')}</tr>`;
    download(`<!doctype html><html><head><meta charset="utf-8"></head><body><table><thead>${tr(HEADER, 'th')}</thead><tbody>${rows.map((r) => tr(r, 'td')).join('')}</tbody></table></body></html>`, 'application/vnd.ms-excel;charset=utf-8;', `habit-sheet-${today()}.xls`);
    toast('Excel file (.xls) exported');
  }
  function parseCsvLine(line) {
    const out = [];
    let cur = '', q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
      else if (c === ',' && !q) { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out.map((v) => v.replace(/^'(?=[=+\-@'])/, ''));
  }
  function importCsv(text) {
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
    if (!/^"?Date"?,"?Habit"?,/.test(lines[0] || '')) { toast('This is not a Habit Tracker CSV'); return; }
    let entries = 0, added = 0;
    lines.slice(1).forEach((line) => {
      const [date, name, type, value, target, unit, , note = '', days = '', icon] = parseCsvLine(line);
      if (!name?.trim() || (date && !/^\d{4}-\d{2}-\d{2}$/.test(date))) return;
      let h = habits.find((x) => x.name.toLowerCase() === name.trim().toLowerCase());
      if (!h) {
        const d = [...new Set(days.split(/\D+/).filter(Boolean).map(Number).filter((n) => n < 7))];
        h = addHabit({ name: name.trim().slice(0, 50), type: type === 'quit' ? 'quit' : 'build', target: Math.max(1, Math.round(Number(target)) || 1), unit: (unit || '').slice(0, 20), days: d.length ? d : null, icon: ICONS.includes(icon) ? icon : ICONS[0] });
        added++;
      }
      if (date) { setLog(h, date, Number(value) || 0, note); entries++; }
    });
    save('habits', habits);
    render();
    toast(`Imported ${added} new habits and ${entries} entries`);
  }

  // ── Events ───────────────────────────────────────
  $('habit-list').onclick = (e) => {
    const idea = e.target.closest('[data-idea]');
    if (idea) { addHabit(IDEAS[idea.dataset.idea]); save('habits', habits); render(); return; }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const h = habits.find((x) => x.id === btn.closest('.habit').dataset.id), v = valueOf(h, day), act = btn.dataset.act;
    if (act === 'edit') { openForm(h); return; }
    if (act === 'note') {
      const note = prompt(`Note for ${h.name}`, logOf(h, day)?.note || '');
      if (note === null) return;
      setLog(h, day, undefined, note.replace(/[\r\n]+/g, ' ').trim().slice(0, 200));
    } else if (act === 'minus') setLog(h, day, v - 1);
    else setLog(h, day, h.target > 1 ? v + 1 : v ? 0 : 1);
    render();
  };
  $('cal').onclick = (e) => { const b = e.target.closest('[data-date]'); if (b) { day = b.dataset.date; switchTab('today'); } };
  $('stats').onclick = (e) => { const b = e.target.closest('[data-edit]'); if (b) openForm(habits.find((h) => h.id === b.dataset.edit)); };
  $('show-graph').onclick = () => showStats('graph');
  $('show-list').onclick = () => showStats('list');
  $('prev-day').onclick = () => { day = shift(day, -1); render(); };
  $('next-day').onclick = () => { day = shift(day, 1); render(); };
  $('prev-month').onclick = () => { month = new Date(month.getFullYear(), month.getMonth() - 1, 1); render(); };
  $('next-month').onclick = () => { month = new Date(month.getFullYear(), month.getMonth() + 1, 1); render(); };
  document.querySelectorAll('.tab-btn').forEach((b) => { b.onclick = () => switchTab(b.dataset.tab); });
  $('fab').onclick = () => openForm(null);
  $('modal-close').onclick = closeForm;
  $('modal-bg').onclick = (e) => { if (e.target === $('modal-bg')) closeForm(); };
  $('type-build').onclick = () => { formType = 'build'; renderForm(); };
  $('type-quit').onclick = () => { formType = 'quit'; renderForm(); };
  $('icons').onclick = (e) => { const b = e.target.closest('[data-icon]'); if (b) { formIcon = b.dataset.icon; renderForm(); } };
  $('days').onclick = (e) => {
    const b = e.target.closest('[data-day]');
    if (!b) return;
    const n = Number(b.dataset.day);
    formDays = formDays.includes(n) ? formDays.filter((x) => x !== n) : [...formDays, n];
    renderForm();
  };
  $('sheet-scope').onchange = render;
  $('sheet-csv').onclick = () => exportCsv($('sheet-scope').value);
  $('sheet-xls').onclick = () => exportExcel($('sheet-scope').value);
  $('export-csv').onclick = () => exportCsv('all');
  $('export-xls').onclick = () => exportExcel('all');
  $('import-csv').onclick = () => $('import-file').click();
  $('import-file').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (file) importCsv(await file.text());
    e.target.value = '';
  };
  // If the page stays open past midnight, move on to the new day
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || lastToday === today()) return;
    if (day === lastToday) day = today();
    lastToday = today();
    render();
  });
  // Saves the app files on the phone, so it also opens without internet
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  render();
})();
