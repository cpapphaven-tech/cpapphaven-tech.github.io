/* Fitness Tracker. Same storage idea as Offline Money Manager: JSON lists in this browser's localStorage. */
(() => {
  const $ = (id) => document.getElementById(id);
  const save = (k, v) => {
    try { localStorage.setItem('pmg_fit_' + k, JSON.stringify(v)); return true; }
    catch (e) { toast('Could not save on this device'); return false; }
  };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pmg_fit_' + k)) ?? d; } catch (e) { return d; } };

  let food = load('food', []);       // {id, date, meal, item, qty, kcal, protein}
  let body = load('body', []);       // {date, weight, waist, chest, hips, arm, thigh, note}
  let water = load('water', {});     // date -> glasses
  const settings = { target: 2000, height: '', theme: '', ...load('settings', {}) };
  let custom = load('custom', []);   // your own foods, per serving: {name, kcal, protein}

  const MEALS = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
  const PARTS = [['weight', 'Weight (kg)', 20, 300], ['waist', 'Waist (cm)', 30, 250], ['chest', 'Chest (cm)', 30, 250], ['hips', 'Hips (cm)', 30, 250], ['arm', 'Arm (cm)', 10, 80], ['thigh', 'Thigh (cm)', 20, 120]];
  const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const shift = (date, n) => { const d = new Date(date + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
  const pretty = (date) => new Date(date + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const round = (n) => Math.round(n * 10) / 10;
  const total = (list, key) => Math.round(list.reduce((s, x) => s + (+x[key] || 0), 0));
  const allFoods = () => [...custom, ...window.FOODS]; // your own foods win over the built-in ones
  const findFood = (name) => allFoods().find((f) => f.name.toLowerCase() === name.trim().toLowerCase());

  let tab = 'diet', date = iso(), meal = 'Breakfast', suggestion = window.PLANS[0].id, metric = 'weight';
  const view = $('view');

  let toastTimer;
  function toast(msg) {
    $('toast').textContent = msg;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2800);
  }

  // ── Food diary ──────────────────────────────────
  // Your plan: {meal, item, qty, kcal, protein}. The food diary holds what was ticked as eaten.
  let myPlan = load('myplan', null);
  const sameFood = (a, b) => a.meal === b.meal && a.item.toLowerCase() === b.item.toLowerCase();
  const sum = (rows, k) => round(rows.reduce((s, x) => s + (+x[k] || 0), 0));
  function putInPlan(item) {
    const at = myPlan.findIndex((x) => sameFood(x, item));
    if (at >= 0) myPlan[at] = item; else myPlan.push(item);
    save('myplan', myPlan);
    return at >= 0;
  }
  if (!myPlan) { // first run: start the plan from anything already in the diary
    myPlan = [];
    [...food].sort((a, b) => a.date.localeCompare(b.date)).forEach((f) => putInPlan({ meal: f.meal, item: f.item, qty: f.qty, kcal: f.kcal, protein: f.protein }));
  }
  const open = (name) => document.querySelector(`[data-tab="${name}"]`).click();
  const mealRows = (items) => items.filter(([, qty]) => qty > 0).map(([name, qty]) => {
    const f = window.FOODS.find((x) => x.name === name);
    return { item: f.name, qty, kcal: Math.round(f.kcal * qty), protein: round(f.protein * qty) };
  });
  const mealOptions = () => MEALS.map((m) => `<option ${m === meal ? 'selected' : ''}>${m}</option>`).join('');
  const details = (r) => `${r.qty} × · ${Math.round(r.kcal)} kcal · ${round(r.protein)} g protein`;

  // ── Create your diet plan ───────────────────────
  function create() {
    const s = window.PLANS.find((x) => x.id === suggestion);
    const suggested = MEALS.flatMap((m) => mealRows(s.meals[m]));
    view.innerHTML = `
      <form class="panel" id="add"><h2>Create your diet plan</h2>
        <div class="row"><select id="meal" aria-label="Meal">${mealOptions()}</select><input id="item" class="grow" list="food-list" placeholder="Search food, e.g. Roti" maxlength="60" required aria-label="Food"></div>
        <datalist id="food-list">${allFoods().map((f) => `<option value="${esc(f.name)}">`).join('')}</datalist>
        <div class="row"><label class="note">Servings <input id="qty" type="number" min="0.25" max="20" step="0.25" value="1" style="width:76px"></label><button class="primary grow">Add to plan</button></div></form>
      <details class="panel" id="own"><summary><b>+ Add your own food</b></summary>
        <form id="custom"><div class="row" style="margin-top:8px"><input id="cname" class="grow" placeholder="Food name" maxlength="60" required aria-label="Food name"></div>
          <div class="row"><input id="ckcal" class="grow" type="number" min="0" max="5000" placeholder="kcal" required aria-label="Calories per serving"><input id="cprotein" class="grow" type="number" min="0" max="300" step="0.1" placeholder="protein g" aria-label="Protein per serving"></div>
          <div class="row"><select id="cmeal" aria-label="Meal for this food">${mealOptions()}</select><button class="primary grow">Save and add to plan</button></div></form>
        <p class="note">Enter the values for one serving, for example from the pack. Saved foods show up in the search above.</p>
        ${custom.map((f) => `<div class="item"><span>${esc(f.name)}<small>${f.kcal} kcal · ${f.protein} g protein per serving</small></span><button type="button" data-forget="${esc(f.name)}" aria-label="Delete saved food">✕</button></div>`).join('')}</details>
      <div class="panel"><h2>Your plan</h2><div class="numbers"><div><b>${total(myPlan, 'kcal')}</b><small>kcal a day</small></div><div><b>${total(myPlan, 'protein')} g</b><small>protein</small></div></div>
        <div class="row" style="margin-top:10px"><label class="note grow">Daily target (kcal) <input id="target" type="number" min="1500" max="4000" step="50" value="${settings.target}" style="width:90px"></label></div>
        ${MEALS.map((m) => {
          const rows = myPlan.filter((x) => x.meal === m);
          return rows.length ? `<h2 style="margin-top:12px">${m} · ${total(rows, 'kcal')} kcal</h2>${rows.map((r) => `<div class="item"><span>${esc(r.item)}<small>${details(r)}</small></span><button type="button" data-drop="${myPlan.indexOf(r)}" aria-label="Remove from plan">✕</button></div>`).join('')}` : '';
        }).join('')}
        ${myPlan.length ? '<button type="button" id="go" class="primary wide" style="margin-top:10px">Go to Diet plan and tick what you ate</button>' : '<p class="note">Nothing yet. Add food above, or use a suggested plan below.</p>'}</div>
      <div class="panel"><h2>Suggested diet plans</h2><select id="suggest" class="wide" aria-label="Suggested diet plan">${window.PLANS.map((x) => `<option value="${x.id}" ${x.id === suggestion ? 'selected' : ''}>${x.name}</option>`).join('')}</select>
        <p>${s.about} About ${total(suggested, 'kcal')} kcal and ${total(suggested, 'protein')} g protein a day.</p>
        ${MEALS.map((m) => `<p class="note"><b>${m}:</b> ${mealRows(s.meals[m]).map((r) => `${r.item} × ${r.qty}`).join(', ')}</p>`).join('')}
        <button type="button" id="use" class="wide">Use this plan</button></div>`;
    $('meal').onchange = $('cmeal').onchange = (e) => { meal = e.target.value; $('meal').value = $('cmeal').value = meal; };
    const add = (m, f, qty) => {
      const updated = putInPlan({ meal: m, item: f.name, qty, kcal: Math.round(f.kcal * qty), protein: round(f.protein * qty) });
      toast(updated ? `${m} updated` : `Added to ${m}`);
      create();
    };
    $('add').onsubmit = (e) => {
      e.preventDefault();
      const name = $('item').value.trim(), f = findFood(name);
      if (!name) return;
      if (!f) { // not in the list: carry the name over to the custom food form
        $('own').open = true; $('cname').value = name; $('ckcal').focus();
        toast('Not in the list. Add it as your own food.');
        return;
      }
      add(meal, f, +$('qty').value || 1);
    };
    $('custom').onsubmit = (e) => {
      e.preventDefault();
      const f = { name: $('cname').value.trim(), kcal: Math.round(+$('ckcal').value), protein: round(+$('cprotein').value || 0) };
      if (!f.name) return;
      custom = custom.filter((x) => x.name.toLowerCase() !== f.name.toLowerCase()).concat(f);
      save('custom', custom);
      add(meal, f, 1);
    };
    view.querySelectorAll('[data-forget]').forEach((b) => {
      b.onclick = () => { custom = custom.filter((x) => x.name !== b.dataset.forget); save('custom', custom); create(); $('own').open = true; };
    });
    view.querySelectorAll('[data-drop]').forEach((b) => { b.onclick = () => { myPlan.splice(+b.dataset.drop, 1); save('myplan', myPlan); create(); }; });
    $('target').onchange = (e) => {
      settings.target = Math.min(4000, Math.max(1500, Math.round(+e.target.value) || 2000));
      save('settings', settings);
      toast('Daily target saved (between 1500 and 4000 kcal)');
      create();
    };
    if ($('go')) $('go').onclick = () => open('diet');
    $('suggest').onchange = (e) => { suggestion = e.target.value; create(); };
    $('use').onclick = () => {
      if (myPlan.length && !confirm('Replace your current plan with this one?')) return;
      myPlan = MEALS.flatMap((m) => mealRows(s.meals[m]).map((r) => ({ meal: m, ...r })));
      save('myplan', myPlan);
      toast('Plan ready. Change it any way you like.');
      create();
    };
  }

  // ── Diet plan: tick what you have eaten ─────────
  function diet() {
    const eaten = food.filter((f) => f.date === date), glasses = water[date] || 0;
    // Planned foods, plus anything ticked earlier that has since left the plan
    const rows = myPlan.map((x) => ({ ...x }));
    eaten.forEach((f) => { if (!rows.some((r) => sameFood(r, f))) rows.push({ meal: f.meal, item: f.item }); });
    rows.forEach((r) => {
      const had = eaten.filter((f) => sameFood(f, r));
      r.done = had.length > 0;
      if (r.done) Object.assign(r, { qty: sum(had, 'qty'), kcal: sum(had, 'kcal'), protein: sum(had, 'protein') });
    });
    const kcal = total(eaten, 'kcal');
    view.innerHTML = `
      <div class="panel row datebar"><button type="button" id="prev" aria-label="Previous day">‹</button><input id="date" type="date" value="${date}" max="${iso()}"><button type="button" id="next" aria-label="Next day" ${date >= iso() ? 'disabled' : ''}>›</button></div>
      <div class="panel"><div class="numbers"><div><b>${kcal}</b><small>of ${settings.target} kcal eaten</small></div><div><b>${total(eaten, 'protein')} g</b><small>protein</small></div><div><b>${rows.filter((r) => r.done).length}/${rows.length}</b><small>foods done</small></div></div>
        <div class="meter"><span style="width:${Math.min(100, kcal / settings.target * 100)}%"></span></div>
        <div class="row" style="margin-top:10px"><button type="button" id="less" aria-label="Remove a glass">−</button><button type="button" id="more" class="grow">💧 ${glasses} ${glasses === 1 ? 'glass' : 'glasses'} · add one</button></div></div>
      ${MEALS.map((m) => {
        const list = rows.filter((r) => r.meal === m);
        return list.length ? `<div class="panel"><h2>${m}</h2>${list.map((r) => `<label class="item tick ${r.done ? 'done' : ''}"><input type="checkbox" data-tick="${rows.indexOf(r)}" ${r.done ? 'checked' : ''}><span>${esc(r.item)}<small>${details(r)}</small></span></label>`).join('')}</div>` : '';
      }).join('')}
      ${rows.length ? '<p class="note">Tick a food once you have eaten it.</p>' : '<div class="panel"><p>You have no diet plan yet.</p><button type="button" id="make" class="primary wide">Create your diet plan</button></div>'}`;
    $('prev').onclick = () => { date = shift(date, -1); diet(); };
    $('next').onclick = () => { date = shift(date, 1); diet(); };
    $('date').onchange = (e) => { date = e.target.value && e.target.value <= iso() ? e.target.value : iso(); diet(); };
    $('more').onclick = () => { water[date] = Math.min(30, glasses + 1); save('water', water); diet(); };
    $('less').onclick = () => { water[date] = Math.max(0, glasses - 1); save('water', water); diet(); };
    if ($('make')) $('make').onclick = () => open('create');
    view.querySelectorAll('[data-tick]').forEach((b) => {
      b.onchange = () => {
        const r = rows[+b.dataset.tick];
        if (b.checked) food.push({ id: newId(), date, meal: r.meal, item: r.item, qty: r.qty, kcal: r.kcal, protein: r.protein });
        else food = food.filter((f) => !(f.date === date && sameFood(f, r)));
        save('food', food);
        diet();
      };
    });
  }

  // ── Body measurements ───────────────────────────
  function bodyView() {
    const now = body.find((b) => b.date === date) || {};
    const sorted = [...body].sort((a, b) => b.date.localeCompare(a.date));
    const latest = sorted.find((b) => b.weight);
    const bmi = latest && settings.height ? latest.weight / (settings.height / 100) ** 2 : 0;
    const range = !bmi ? '' : bmi < 18.5 ? 'below the usual range. Please speak to a doctor before changing your diet.' : bmi < 23 ? 'in the range usually advised for Indian adults.' : 'above the range usually advised for Indian adults. A doctor can tell you what it means for you.';
    view.innerHTML = `
      <form class="panel" id="measure"><h2>Measurements</h2>
        <div class="row"><input id="mdate" type="date" value="${date}" max="${iso()}" class="grow" aria-label="Date"></div>
        <div class="grid">${PARTS.map(([k, label, min, max]) => `<label>${label}<input id="m-${k}" type="number" step="0.1" min="${min}" max="${max}" value="${now[k] ?? ''}"></label>`).join('')}</div>
        <div class="row" style="margin-top:8px"><input id="mnote" class="grow" maxlength="100" placeholder="Note (optional)" value="${esc(now.note || '')}"></div>
        <button class="primary wide">Save</button></form>
      <div class="panel"><h2>Height and BMI</h2><div class="row"><input id="height" type="number" min="100" max="230" placeholder="Height in cm" value="${settings.height}" class="grow" aria-label="Height in cm"></div>
        ${bmi ? `<p><b>BMI ${bmi.toFixed(1)}</b>: ${range}</p>` : '<p class="note">Add your height and weight to see BMI.</p>'}<p class="note">BMI is a rough guide. It does not account for muscle, age or pregnancy.</p></div>
      ${sorted.length ? `<div class="panel"><h2>History</h2>${sorted.slice(0, 30).map((b) => `<div class="item"><span>${pretty(b.date)}<small>${PARTS.filter(([k]) => b[k]).map(([k, l]) => `${l.split(' ')[0]} ${b[k]}`).join(' · ')}${b.note ? ' · ' + esc(b.note) : ''}</small></span><button type="button" data-del="${b.date}" aria-label="Delete">✕</button></div>`).join('')}</div>` : ''}`;
    $('mdate').onchange = (e) => { date = e.target.value && e.target.value <= iso() ? e.target.value : iso(); bodyView(); };
    $('height').onchange = (e) => {
      const h = +e.target.value;
      settings.height = h >= 100 && h <= 230 ? h : '';
      save('settings', settings);
      bodyView();
    };
    $('measure').onsubmit = (e) => {
      e.preventDefault();
      const entry = { date, note: $('mnote').value.trim() };
      PARTS.forEach(([k]) => { const v = $('m-' + k).value; if (v !== '') entry[k] = +v; });
      if (!PARTS.some(([k]) => k in entry)) { toast('Enter at least one measurement'); return; }
      body = body.filter((b) => b.date !== date).concat(entry);
      save('body', body);
      toast('Measurements saved');
      bodyView();
    };
    view.querySelectorAll('[data-del]').forEach((b) => {
      b.onclick = () => {
        if (!confirm('Delete these measurements?')) return;
        body = body.filter((x) => x.date !== b.dataset.del);
        save('body', body);
        bodyView();
      };
    });
  }

  // ── Progress ────────────────────────────────────
  function chart(points, kind) {
    if (!points.some((p) => p.v)) return '<p class="note">Nothing to show yet.</p>';
    const values = points.map((p) => p.v).filter(Boolean);
    const low = kind === 'line' ? Math.min(...values) - 1 : 0, high = Math.max(...values) + (kind === 'line' ? 1 : 0);
    const x = (i) => 20 + (points.length < 2 ? 140 : i * 280 / (points.length - 1)), y = (v) => 120 - (v - low) / (high - low || 1) * 95;
    const marks = points.map((p, i) => {
      const label = points.length <= 8 || i === 0 || i === points.length - 1 ? `<text x="${x(i)}" y="137" text-anchor="middle">${p.label}</text>` : '';
      if (!p.v) return label;
      const shape = kind === 'bar' ? `<rect x="${x(i) - 13}" y="${y(p.v)}" width="26" height="${120 - y(p.v)}" rx="4" fill="var(--main)"/>` : `<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" fill="var(--main)"/>`;
      const value = kind === 'bar' || i === 0 || i === points.length - 1 ? `<text x="${x(i)}" y="${y(p.v) - 7}" text-anchor="middle">${p.v}</text>` : '';
      return shape + value + label;
    }).join('');
    const line = kind === 'line' ? `<polyline fill="none" stroke="var(--main)" stroke-width="2" points="${points.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')}"/>` : '';
    return `<svg class="chart" viewBox="0 0 320 142" font-size="9" fill="currentColor" role="img" aria-label="Chart">${line}${marks}</svg>`;
  }
  function progress() {
    const days = [6, 5, 4, 3, 2, 1, 0].map((n) => shift(iso(), -n));
    const week = (key) => days.map((d) => ({ label: pretty(d), v: total(food.filter((f) => f.date === d), key) }));
    const measured = [...body].filter((b) => b[metric]).sort((a, b) => a.date.localeCompare(b.date)).slice(-20).map((b) => ({ label: pretty(b.date), v: b[metric] }));
    const change = measured.length > 1 ? round(measured[measured.length - 1].v - measured[0].v) : null;
    view.innerHTML = `
      <div class="panel"><h2>Calories, last 7 days</h2>${chart(week('kcal'), 'bar')}</div>
      <div class="panel"><h2>Protein (g), last 7 days</h2>${chart(week('protein'), 'bar')}</div>
      <div class="panel"><div class="row"><h2 class="grow">Body</h2><select id="metric" aria-label="Measurement">${PARTS.map(([k, l]) => `<option value="${k}" ${k === metric ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        ${chart(measured, 'line')}${change === null ? '' : `<p class="note">Change since ${measured[0].label}: ${change > 0 ? '+' : ''}${change}</p>`}</div>`;
    $('metric').onchange = (e) => { metric = e.target.value; progress(); };
  }

  // ── Sheet, export and import ────────────────────
  const HEADER = ['Type', 'Date', 'Meal', 'Item', 'Servings', 'Calories', 'Protein g', 'Water glasses', 'Weight kg', 'Waist cm', 'Chest cm', 'Hips cm', 'Arm cm', 'Thigh cm', 'Note'];
  function exportRows() {
    const blank = (n) => Array(n).fill('');
    return [
      ...food.map((f) => ['Food', f.date, f.meal, f.item, f.qty, f.kcal, f.protein, '', ...blank(7)]),
      ...myPlan.map((x) => ['Plan', '', x.meal, x.item, x.qty, x.kcal, x.protein, '', ...blank(7)]),
      ...custom.map((x) => ['My food', '', '', x.name, 1, x.kcal, x.protein, '', ...blank(7)]),
      ...Object.entries(water).filter(([, n]) => n).map(([d, n]) => ['Water', d, ...blank(5), n, ...blank(7)]),
      ...body.map((b) => ['Body', b.date, ...blank(6), ...PARTS.map(([k]) => b[k] ?? ''), b.note || ''])
    ].sort((a, b) => b[1].localeCompare(a[1]));
  }
  function download(content, mime, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  // Text starting like a formula is quoted so a spreadsheet never runs it
  const safe = (v) => (typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v);
  const csvCell = (v) => { const s = String(safe(v)); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  function exportCsv() {
    const rows = exportRows();
    if (!rows.length) { toast('No entries to export yet'); return; }
    download('\uFEFF' + [HEADER, ...rows].map((r) => r.map(csvCell).join(',')).join('\n'), 'text/csv;charset=utf-8;', `fitness-sheet-${iso()}.csv`);
    toast('CSV exported (ready for Excel / Google Sheets)');
  }
  function exportExcel() {
    const rows = exportRows();
    if (!rows.length) { toast('No entries to export yet'); return; }
    const tr = (r, t) => `<tr>${r.map((v) => `<${t}>${esc(safe(v))}</${t}>`).join('')}</tr>`;
    download(`<!doctype html><html><head><meta charset="utf-8"></head><body><table><thead>${tr(HEADER, 'th')}</thead><tbody>${rows.map((r) => tr(r, 'td')).join('')}</tbody></table></body></html>`, 'application/vnd.ms-excel;charset=utf-8;', `fitness-sheet-${iso()}.xls`);
    toast('Excel file (.xls) exported');
  }
  function parseCsv(text) {
    const rows = [[]];
    let cell = '', quoted = false;
    const s = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (quoted) { if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch; }
      else if (ch === '"') quoted = true;
      else if (ch === ',') { rows[rows.length - 1].push(cell); cell = ''; }
      else if (ch === '\n') { rows[rows.length - 1].push(cell); cell = ''; rows.push([]); }
      else cell += ch;
    }
    rows[rows.length - 1].push(cell);
    return rows.filter((r) => r.length > 1);
  }
  async function importCsv(file) {
    const [head, ...rows] = parseCsv(await file.text());
    if (!head || head[0] !== 'Type' || head.length < HEADER.length) { toast('Choose a CSV exported by Fitness Tracker'); return; }
    let added = 0;
    const text = (v) => v.replace(/^'(?=[=+\-@])/, '');
    for (const r of rows) {
      const [type, d, m, item, qty, kcal, protein, glasses] = r;
      if ((type === 'Plan' || type === 'My food') && item) {
        const name = text(item), values = { kcal: +kcal || 0, protein: +protein || 0 };
        if (type === 'Plan') {
          const entry = { meal: MEALS.includes(m) ? m : 'Snack', item: name, qty: +qty || 1, ...values };
          if (!myPlan.some((x) => sameFood(x, entry))) { myPlan.push(entry); added++; }
        } else if (!custom.some((x) => x.name.toLowerCase() === name.toLowerCase())) { custom.push({ name, ...values }); added++; }
        continue;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
      if (type === 'Food' && item) {
        const entry = { date: d, meal: MEALS.includes(m) ? m : 'Snack', item: text(item), qty: +qty || 1, kcal: +kcal || 0, protein: +protein || 0 };
        if (food.some((f) => ['date', 'meal', 'item', 'qty', 'kcal'].every((k) => f[k] === entry[k]))) continue;
        food.push({ id: newId(), ...entry }); added++;
      } else if (type === 'Water') { if ((+glasses || 0) > (water[d] || 0)) { water[d] = +glasses; added++; } }
      else if (type === 'Body' && !body.some((b) => b.date === d)) {
        const entry = { date: d, note: text(r[14] || '') };
        PARTS.forEach(([k], i) => { if (r[8 + i]) entry[k] = +r[8 + i] || 0; });
        body.push(entry); added++;
      }
    }
    save('food', food); save('water', water); save('body', body);
    save('myplan', myPlan); save('custom', custom);
    toast(added ? `${added} entries restored` : 'Nothing new to restore');
    sheet();
  }
  function sheet() {
    const rows = exportRows();
    view.innerHTML = `
      <div class="panel"><div class="row"><button type="button" id="csv" class="grow primary">Export CSV</button><button type="button" id="xls" class="grow primary">Export Excel</button></div>
        <div class="row"><button type="button" id="import" class="grow">Import CSV</button><button type="button" id="wipe" class="grow">Delete all data</button></div></div>
      <div class="panel"><h2>${rows.length} rows</h2><div class="scroll"><table><tr>${HEADER.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.slice(0, 200).map((r) => `<tr>${r.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>
        ${rows.length > 200 ? '<p class="note">Showing the latest 200. Export to see all.</p>' : ''}</div>`;
    $('csv').onclick = exportCsv;
    $('xls').onclick = exportExcel;
    $('import').onclick = () => $('import-file').click();
    $('wipe').onclick = () => {
      if (!confirm('Delete your diet plan, saved foods, food, water and measurement records from this device?')) return;
      food = []; body = []; water = {}; myPlan = []; custom = [];
      save('food', food); save('body', body); save('water', water); save('myplan', myPlan); save('custom', custom);
      sheet();
    };
  }
  $('import-file').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importCsv(f); };

  // ── Screens and theme ───────────────────────────
  const SCREENS = { create, diet, body: bodyView, progress, sheet };
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.onclick = () => {
      tab = b.dataset.tab;
      date = iso();
      document.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === b));
      SCREENS[tab]();
      scrollTo(0, 0);
    };
  });
  const system = matchMedia('(prefers-color-scheme: dark)');
  function looks() {
    const dark = settings.theme ? settings.theme === 'dark' : system.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('theme').textContent = dark ? '☀️ Light' : '🌙 Dark';
  }
  $('theme').onclick = () => { settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save('settings', settings); looks(); };
  system.addEventListener('change', looks);
  looks();
  open(myPlan.length ? 'diet' : 'create');
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
