(function () {
  'use strict';
  const KEY = 'pmg_moodai_entries';
  const $ = id => document.getElementById(id);
  const MOODS = [['😞', 'Awful'], ['🙁', 'Low'], ['😐', 'Okay'], ['🙂', 'Good'], ['😄', 'Great']];
  const FEELINGS = ['Calm', 'Happy', 'Grateful', 'Hopeful', 'Proud', 'Tired', 'Anxious', 'Stressed', 'Sad', 'Angry', 'Lonely', 'Confused'];
  const ACTIVITIES = ['Work', 'Study', 'Family', 'Friends', 'Exercise', 'Sleep', 'Food', 'Outdoors', 'Hobby', 'Health', 'Money', 'Screen time'];
  const PROMPTS = ['What is on your mind right now?', 'What gave you energy today?', 'What felt heavy today?', 'What is one thing you are grateful for?',
    'When did you feel most like yourself today?', 'What would you tell a friend who had your day?', 'What do you want tomorrow to look like?'];
  const WORDS = {
    Calm: 'calm|relaxed|peaceful|at ease|rested', Happy: 'happy|glad|joy|fun|enjoyed|great|excited|awesome|love', Grateful: 'grateful|thankful|blessed|appreciate',
    Hopeful: 'hope|hopeful|optimistic|looking forward', Proud: 'proud|achieved|accomplished|finished|completed|success', Tired: 'tired|exhausted|sleepy|drained|fatigued',
    Anxious: 'anxious|worried|worry|nervous|scared|afraid|panic', Stressed: 'stress|stressed|pressure|deadline|overwhelmed|busy', Sad: 'sad|upset|cried|crying|hurt|miss|unhappy|depressed',
    Angry: 'angry|mad|annoyed|frustrated|irritated|furious', Lonely: 'lonely|alone|ignored|isolated', Confused: 'confused|unsure|stuck|lost|don\'t know'
  };
  const ASK = {
    Calm: 'What helped you feel calm, and can you make room for it again?', Happy: 'What made this moment good? Note it so you can return to it.',
    Grateful: 'Is there someone you would like to thank?', Hopeful: 'What is one small step toward what you are hoping for?',
    Proud: 'What did it take from you to get there?', Tired: 'What could you set down or postpone to get some rest?',
    Anxious: 'Which part of this worry can you influence today?', Stressed: 'What is the one thing that matters most right now?',
    Sad: 'What do you need most right now, and who could you share this with?', Angry: 'What feels unfair or crossed a line for you?',
    Lonely: 'Is there one person you could send a short message to?', Confused: 'If you had to name the question you are stuck on, what is it?'
  };
  const CRISIS = /suicid|kill (myself|me)\b|end(ing)? (my life|it all)|want(ed)? to die|wish i (was|were) dead|don'?t want to (live|be alive)|self[- ]?harm|(hurt|cut)(ting)? myself|no reason to live|better off without me|marna chaht|mar jana|aatmahatya|आत्महत्या|मरना चाहत|આત્મહત્યા|મરી જવું/i;

  let memory = [];
  function load() {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(valid) : []; }
    catch (e) { return memory; }
  }
  function save(list) {
    memory = list;
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  const valid = e => e && typeof e.id === 'string' && Number.isFinite(e.t) && !isNaN(new Date(e.t)) && [0, 1, 2, 3, 4].includes(e.mood) &&
    typeof e.text === 'string' && Array.isArray(e.feelings) && e.feelings.every(x => FEELINGS.includes(x)) &&
    Array.isArray(e.activities) && e.activities.every(x => ACTIVITIES.includes(x));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dayKey = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };

  const STICKERS = ['🌸', '☀️', '🌧️', '⭐', '❤️', '🎉', '☕', '🌙', '🏆', '🐾', '🎵', '🌿'];
  let stickers = new Set(), day = null;
  const now = new Date();
  let calMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  function drawCalendar(list) {
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    let html = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<small>${d}</small>`).join('') + '<span></span>'.repeat(new Date(y, m, 1).getDay());
    for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
      const key = dayKey(new Date(y, m, d));
      const moods = list.filter(e => dayKey(e.t) === key).map(e => e.mood);
      html += `<button type="button" data-day="${key}" aria-pressed="${day === key}">${d}<br>${moods.length ? MOODS[Math.round(avg(moods))][0] : '·'}</button>`;
    }
    $('calTitle').textContent = calMonth.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
    $('cal').innerHTML = html;
  }

  let mood = null, feelings = new Set(), activities = new Set(), editing = null;

  function detect(text) {
    const s = text.toLowerCase().replace(/’/g, "'");
    return Object.keys(WORDS).filter(k => {
      const re = new RegExp(`(\\b(not|no|never|isn't|wasn't|don't feel)\\s+(\\w+\\s+)?)?\\b(${WORDS[k]})\\b`, 'g');
      return [...s.matchAll(re)].some(m => !m[1]);
    });
  }

  function reflect(e) {
    if (CRISIS.test(e.text)) return { crisis: true };
    const found = [...new Set([...e.feelings, ...detect(e.text)])];
    let line = found.length ? `This entry carries ${found.slice(0, 3).join(', ').toLowerCase()}.`
      : `You rated this moment ${MOODS[e.mood][1].toLowerCase()}.`;
    if (e.activities.length) line += ` It was connected with ${e.activities.slice(0, 3).join(', ').toLowerCase()}.`;
    const hard = found.find(f => ['Sad', 'Anxious', 'Lonely', 'Angry', 'Stressed', 'Confused', 'Tired'].includes(f));
    const lead = e.mood <= 1 ? (hard || found[0]) : found[0];
    const ask = ASK[lead] || (e.mood >= 3 ? 'What would you like to remember about today?' : 'What would make the next few hours a little easier?');
    return { line, ask };
  }

  const help = `<div class="card help"><h2>You do not have to carry this alone</h2>
    <p>What you wrote sounds very painful. Please talk to someone now.</p>
    <p><b>India: Tele-MANAS <a href="tel:14416">14416</a></b> (free, 24 hours). In immediate danger, call <a href="tel:112">112</a>. Outside India, call your local emergency number.</p>
    <p>If you can, tell someone near you and stay with them.</p></div>`;

  function chips(el, list, chosen) {
    el.innerHTML = list.map(x => `<button type="button" data-v="${x}" aria-pressed="${chosen.has(x)}">${x}</button>`).join('');
  }
  function drawForm() {
    $('moods').innerHTML = MOODS.map((m, i) => `<button type="button" data-v="${i}" aria-pressed="${mood === i}"><span>${m[0]}</span>${m[1]}</button>`).join('');
    chips($('feelings'), FEELINGS, feelings);
    chips($('activities'), ACTIVITIES, activities);
    chips($('stickers'), STICKERS, stickers);
    $('save').textContent = editing ? 'Update entry' : 'Save entry';
    $('cancel').hidden = !editing;
  }
  function reset() { mood = null; feelings = new Set(); activities = new Set(); editing = null; stickers = new Set(); $('text').value = ''; drawForm(); }

  function streak(list) {
    const days = new Set(list.map(e => dayKey(e.t)));
    const d = new Date();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function drawHistory(list) {
    const q = $('search').value.trim().toLowerCase();
    const shown = list.filter(e => !day || dayKey(e.t) === day).filter(e => !q || (e.text + ' ' + e.feelings.join(' ') + ' ' + e.activities.join(' ')).toLowerCase().includes(q))
      .sort((a, b) => b.t - a.t);
    $('history').innerHTML = shown.length ? shown.map(e => `<article class="card">
      <div class="meta"><span class="big">${MOODS[e.mood][0]}</span><span>${new Date(e.t).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span></div>
      <p class="stick">${(e.stickers || []).filter(x => STICKERS.includes(x)).join(' ')}</p>
      ${e.text ? `<p class="body">${esc(e.text)}</p>` : ''}
      <p class="tags">${[...e.feelings, ...e.activities].join(' · ')}</p>
      <button type="button" data-edit="${esc(e.id)}">Edit</button> <button type="button" data-del="${esc(e.id)}">Delete</button>
    </article>`).join('') : `<p class="muted">${list.length ? 'No matching entries.' : 'Your journal is empty. Add your first entry on the Today tab.'}</p>`;
  }

  const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  function drawInsights(list) {
    if (list.length < 3) { $('insights').innerHTML = `<p class="muted">Add ${3 - list.length} more ${list.length === 2 ? 'entry' : 'entries'} to see your patterns.</p>`; return; }
    const overall = avg(list.map(e => e.mood));
    const effects = ACTIVITIES.map(a => {
      const m = list.filter(e => e.activities.includes(a)).map(e => e.mood);
      return { a, n: m.length, diff: m.length ? avg(m) - overall : 0 };
    }).filter(x => x.n >= 2);
    const rows = arr => arr.length ? arr.slice(0, 3).map(x => `<li>${x.a} <small>(${x.n} entries)</small></li>`).join('') : '<li class="muted">Not enough data yet</li>';
    const counts = {};
    list.forEach(e => new Set([...e.feelings, ...detect(e.text)]).forEach(f => { counts[f] = (counts[f] || 0) + 1; }));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $('insights').innerHTML = `
      <div class="card"><h2>Mood over the last 30 days</h2>${lineChart(list)}</div>
      <div class="card"><h2>Your moods</h2>${donut(list)}</div>
      <div class="card"><h2>Higher mood than usual with</h2><ul>${rows(effects.filter(x => x.diff > 0.2).sort((a, b) => b.diff - a.diff))}</ul>
        <h2>Lower mood than usual with</h2><ul>${rows(effects.filter(x => x.diff < -0.2).sort((a, b) => a.diff - b.diff))}</ul>
        <p class="muted">These are patterns in your entries, not proof of cause.</p></div>
      <div class="card"><h2>Feelings you note most</h2>${top.map(([f, n]) => `<div class="hbar"><span>${f}</span><i style="width:${n / top[0][1] * 55}%"></i><b>${n}</b></div>`).join('') || '<p class="muted">None yet</p>'}</div>`;
  }

  /* ── Sheet: view and export ── */
  const HEADER = ['Date', 'Time', 'Mood', 'Score (1-5)', 'Feelings', 'Activities', 'Stickers', 'Note', 'ID'];
  const pad = n => String(n).padStart(2, '0');
  const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function sheetRows(scope) {
    const month = isoDate(new Date()).slice(0, 7);
    return load().sort((a, b) => b.t - a.t).filter(e => scope === 'all' || isoDate(new Date(e.t)).startsWith(month)).map(e => {
      const d = new Date(e.t);
      return [isoDate(d), `${pad(d.getHours())}:${pad(d.getMinutes())}`, MOODS[e.mood][1], e.mood + 1,
        e.feelings.join('; '), e.activities.join('; '), (e.stickers || []).join(' '), e.text, e.id];
    });
  }
  const tr = (cells, tag) => `<tr>${cells.map(c => `<${tag}>${esc(c)}</${tag}>`).join('')}</tr>`;
  // A leading =, +, - or @ would run as a formula in a spreadsheet
  const safeCell = v => /^[=+\-@\t\r]/.test(String(v)) ? "'" + v : String(v);
  function drawSheet() {
    const rows = sheetRows($('scope').value);
    $('sheet').innerHTML = rows.length
      ? `<table><thead>${tr(HEADER.slice(0, -1), 'th')}</thead><tbody>${rows.map(r => tr(r.slice(0, -1), 'td')).join('')}</tbody></table>`
      : '<p class="muted">No entries in this range.</p>';
  }
  function download(content, type, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function exportCsv() {
    const cell = v => `"${safeCell(v).replace(/"/g, '""')}"`;
    download('\uFEFF' + [HEADER, ...sheetRows($('scope').value)].map(r => r.map(cell).join(',')).join('\r\n'),
      'text/csv;charset=utf-8', `mood-journal-${isoDate(new Date())}.csv`);
  }
  function exportExcel() {
    const rows = sheetRows($('scope').value).map(r => r.map(safeCell));
    download(`<!doctype html><html><head><meta charset="utf-8"></head><body><table border="1"><thead>${tr(HEADER, 'th')}</thead><tbody>${rows.map(r => tr(r, 'td')).join('')}</tbody></table></body></html>`,
      'application/vnd.ms-excel;charset=utf-8', `mood-journal-${isoDate(new Date())}.xls`);
  }
  /* ── Graphs ── */
  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4'];
  function lineChart(list) {
    const pts = [], labels = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const m = list.filter(e => dayKey(e.t) === dayKey(d)).map(e => e.mood);
      const x = 30 + (29 - i) * 9.6;
      if (m.length) pts.push([x, 120 - avg(m) * 27]);
      if (i % 7 === 1) labels.push(`<text x="${x}" y="142" text-anchor="middle">${d.getDate()}/${d.getMonth() + 1}</text>`);
    }
    return `<svg viewBox="0 0 320 148" role="img" aria-label="Average daily mood over the last 30 days">
      ${MOODS.map((m, i) => `<line x1="26" x2="312" y1="${120 - i * 27}" y2="${120 - i * 27}" stroke="var(--line)"/><text x="2" y="${125 - i * 27}">${m[0]}</text>`).join('')}
      <polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="${pts.map(p => p.join(',')).join(' ')}"/>
      ${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--accent)"/>`).join('')}${labels.join('')}</svg>`;
  }
  function donut(list) {
    let at = 25;
    const counts = MOODS.map((m, i) => list.filter(e => e.mood === i).length);
    const arcs = counts.map((n, i) => {
      const pct = n / list.length * 100, s = `<circle cx="21" cy="21" r="15.915" fill="none" stroke="${COLORS[i]}" stroke-width="6" stroke-dasharray="${pct} ${100 - pct}" stroke-dashoffset="${at}"/>`;
      at -= pct;
      return n ? s : '';
    }).join('');
    return `<div class="donut"><svg viewBox="0 0 42 42" role="img" aria-label="Share of each mood">${arcs}</svg><ul>${MOODS.map((m, i) =>
      `<li><i style="background:${COLORS[i]}"></i>${m[1]}: ${counts[i]} (${Math.round(counts[i] / list.length * 100)}%)</li>`).join('')}</ul></div>`;
  }

  function refresh() {
    drawSheet();
    const list = load();
    $('stats').textContent = `${streak(list)} day streak · ${list.length} ${list.length === 1 ? 'entry' : 'entries'}`;
    drawCalendar(list); drawHistory(list); drawInsights(list);
  }
  function show(tab) {
    document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== tab; });
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
  }

  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
  $('moods').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { mood = +b.dataset.v; drawForm(); } });
  for (const [id, pick] of [['feelings', () => feelings], ['activities', () => activities]]) {
    $(id).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const s = pick(); s.has(b.dataset.v) ? s.delete(b.dataset.v) : s.add(b.dataset.v);
      b.setAttribute('aria-pressed', s.has(b.dataset.v));
    });
  }
  $('stickers').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    stickers.has(b.dataset.v) ? stickers.delete(b.dataset.v) : stickers.add(b.dataset.v);
    b.setAttribute('aria-pressed', stickers.has(b.dataset.v));
  });
  $('save').addEventListener('click', () => {
    const text = $('text').value.trim();
    if (mood === null) {
      $('result').innerHTML = (CRISIS.test(text) ? help : '') + '<p class="warn">Choose a mood first.</p>';
      return;
    }
    const list = load();
    const old = list.find(x => x.id === editing);
    const entry = { id: old ? old.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: old ? old.t : Date.now(),
      mood, text, stickers: [...stickers], feelings: [...feelings], activities: [...activities] };
    const ok = save(old ? list.map(x => x.id === entry.id ? entry : x) : [...list, entry]);
    const r = reflect(entry);
    reset(); refresh();
    $('result').innerHTML = (r.crisis ? help : `<div class="card"><h2>Your reflection</h2><p>${esc(r.line)}</p><p><b>${esc(r.ask)}</b></p></div>`) +
      (ok ? '' : '<p class="warn">This browser is blocking storage, so the entry will be lost when you close the page.</p>');
    $('result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('cancel').addEventListener('click', reset);
  $('search').addEventListener('input', () => drawHistory(load()));
  $('history').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const list = load();
    if (b.dataset.del && confirm('Delete this entry? This cannot be undone.')) {
      save(list.filter(e => e.id !== b.dataset.del));
      if (editing === b.dataset.del) reset();
      refresh();
    }
    const e = list.find(x => x.id === b.dataset.edit);
    if (e) {
      editing = e.id; mood = e.mood; feelings = new Set(e.feelings); activities = new Set(e.activities);
      stickers = new Set(e.stickers || []);
      $('text').value = e.text; $('result').innerHTML = ''; drawForm(); show('today');
    }
  });

  $('cal').addEventListener('click', e => {
    const b = e.target.closest('[data-day]'); if (!b) return;
    day = day === b.dataset.day ? null : b.dataset.day;
    refresh();
  });
  for (const [id, step] of [['calPrev', -1], ['calNext', 1]]) {
    $(id).addEventListener('click', () => { calMonth.setMonth(calMonth.getMonth() + step); day = null; refresh(); });
  }

  const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} return null; };
  for (const [id, key, attr] of [['theme', 'pmg_moodai_theme', 'theme'], ['font', 'pmg_moodai_font', 'font']]) {
    $(id).value = pref(key) || $(id).options[0].value;
    document.body.dataset[attr] = $(id).value;
    $(id).addEventListener('change', () => { document.body.dataset[attr] = $(id).value; pref(key, $(id).value); });
  }

  const LOCK = 'pmg_moodai_lock';
  async function hash(pin, salt) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin));
    return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  function locked(on) {
    $('lock').hidden = !on; $('app').hidden = on;
    $('lockBtn').textContent = pref(LOCK) ? 'Remove passcode' : 'Set passcode';
  }
  $('lockBtn').addEventListener('click', async () => {
    if (pref(LOCK)) { if (confirm('Remove the passcode?')) pref(LOCK, null); return locked(false); }
    const pin = prompt('Choose a 4 to 8 digit passcode');
    if (pin === null) return;
    if (!/^\d{4,8}$/.test(pin)) return alert('Use 4 to 8 digits.');
    if (prompt('Enter the passcode again') !== pin) return alert('The passcodes do not match.');
    const salt = Math.random().toString(36).slice(2);
    pref(LOCK, salt + '$' + await hash(pin, salt)); locked(false);
    alert('Passcode set. It will be asked when you open the app.');
  });
  $('unlockForm').addEventListener('submit', async e => {
    e.preventDefault();
    const [salt, h] = (pref(LOCK) || '$').split('$');
    if (await hash($('pin').value, salt) === h) locked(false); else $('pinMsg').textContent = 'Wrong passcode.';
    $('pin').value = '';
  });
  $('forgot').addEventListener('click', async () => {
    if (!confirm('This deletes ALL entries, then removes the passcode. Continue?')) return;
    save([]); pref(LOCK, null);
    $('pinMsg').textContent = ''; reset(); refresh(); locked(false);
  });

  $('scope').addEventListener('change', drawSheet);
  $('csv').addEventListener('click', exportCsv);
  $('xls').addEventListener('click', exportExcel);

  $('prompt').textContent = PROMPTS[new Date().getDay()];
  drawForm(); refresh(); show('today'); locked(!!pref(LOCK));

})();
