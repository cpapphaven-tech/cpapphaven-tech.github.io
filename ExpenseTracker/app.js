(() => {
  // Wait for currencies.js to load
  if (!window.PMG_CURRENCY) {
    console.error('Currency data not loaded. Waiting...');
    setTimeout(() => {
      if (window.PMG_CURRENCY) {
        init();
      } else {
        document.body.innerHTML = '<div style="padding:40px;text-align:center;color:#fff;">Error: Failed to load currency data. Please refresh the page.</div>';
      }
    }, 1000);
    return;
  }
  
  init();
  
  function init() {
  const $ = (id) => document.getElementById(id);
  const save = (k, v) => { try { localStorage.setItem('pmg_exp_' + k, JSON.stringify(v)); } catch (e) {} };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pmg_exp_' + k)) ?? d; } catch (e) { return d; } };

  const EXP_CATS = [
    { id: 'Food', icon: '🍔', color: '#f87171' },
    { id: 'Transport', icon: '🚌', color: '#fb923c' },
    { id: 'Shopping', icon: '🛍️', color: '#f472b6' },
    { id: 'Bills', icon: '💡', color: '#fbbf24' },
    { id: 'Rent', icon: '🏠', color: '#a78bfa' },
    { id: 'Health', icon: '💊', color: '#34d399' },
    { id: 'Fun', icon: '🎬', color: '#38bdf8' },
    { id: 'Education', icon: '📚', color: '#60a5fa' },
    { id: 'Other', icon: '📦', color: '#94a3b8' }
  ];
  const INC_CATS = [
    { id: 'Salary', icon: '💼', color: '#34d399' },
    { id: 'Freelance', icon: '💻', color: '#38bdf8' },
    { id: 'Bonus', icon: '📈', color: '#fbbf24' },
    { id: 'Gift', icon: '🎁', color: '#f472b6' },
    { id: 'Other', icon: '🪙', color: '#a78bfa' }
  ];
  const ACCOUNTS = ['Cash', 'Bank', 'Card', 'UPI'];
  const catInfo = (type, name) => {
    const list = type === 'income' ? INC_CATS : EXP_CATS;
    return list.find((c) => c.id === name) || list[list.length - 1];
  };

  let transactions = load('txs', []);
  const { currencies: CUR, countries: COUNTRIES, zones: ZONES } = window.PMG_CURRENCY;

  // The phone's time zone is the best clue to the country; the language region is the backup.
  // "en-US" is ignored as a backup, because many phones outside the US use it.
  function detectCode() {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    let country = Object.keys(ZONES).find((cc) => ZONES[cc].split(' ').includes(zone));
    if (!country) {
      country = (navigator.languages || [navigator.language])
        .map((l) => (/-([A-Z]{2})\b/.exec(l) || [])[1])
        .find((cc) => cc && cc !== 'US');
    }
    return COUNTRIES[country]?.[1] || null;
  }
  // A saved choice always wins, so travelling never relabels old amounts.
  function savedCode() {
    const code = load('code', null);
    if (CUR[code]) return code;
    const old = load('currency', null); // the earlier version saved only the symbol
    return { '₹': 'INR', '$': 'USD', '€': 'EUR', '£': 'GBP', '¥': 'JPY', 'A$': 'AUD', 'C$': 'CAD' }[old] || null;
  }
  let code = savedCode();
  const detected = code ? null : detectCode();
  if (detected) code = detected;
  if (code) save('code', code);
  const needsChoice = !code;
  if (needsChoice) code = 'INR'; // shown behind the question until the user picks
  let currency = CUR[code][0];
  let budget = Number(load('budget', 0)) || 0;

  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  let viewDate = new Date();
  let selectedCalDay = todayStr();
  let activeTab = 'daily';
  let statType = 'expense';
  let searchQ = '';
  let sheetScope = 'month';
  let sheetType = 'all';

  let editId = null;
  let formType = 'expense';
  let formCat = 'Food';
  let formAcc = 'Cash';

  // Lakh grouping for rupees; thousands grouping for other currencies on Indian phones.
  const num = (n) => Number(n || 0).toLocaleString(['INR', 'PKR', 'BDT', 'NPR'].includes(code) ? 'en-IN' : /-IN$/i.test(navigator.language) ? 'en-US' : undefined, { maximumFractionDigits: 2 });
  const fmt = (n) => {
    const v = Number(n || 0);
    const gap = /[A-Za-z]{2}$/.test(currency) ? '\u00a0' : '';
    return `${v < 0 ? '-' : ''}${currency}${gap}${num(Math.abs(v))}`;
  };
  // Calendar boxes are narrow, so long symbols are left out there.
  const fmtCell = (n) => (currency.length > 1 ? num(n) : fmt(n));
  const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const monthLabel = (d) => d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let toastTimer = null;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2500);
  }

  function monthTxs() {
    const key = monthKey(viewDate);
    return transactions
      .filter((t) => (t.date || '').startsWith(key))
      .sort((a, b) => b.date.localeCompare(a.date) || (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  }

  // Shrinks a long total until it fits its box.
  function fit(el) {
    el.style.fontSize = '';
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth && size > 9) el.style.fontSize = `${(size -= 0.5)}px`;
  }

  function renderHeader() {
    $('month-label').textContent = monthLabel(viewDate);
    const list = monthTxs();
    let inc = 0, exp = 0;
    for (const t of list) {
      if (t.type === 'income') inc += Number(t.amount) || 0;
      else exp += Number(t.amount) || 0;
    }
    $('sum-inc').textContent = fmt(inc);
    $('sum-exp').textContent = fmt(exp);
    $('sum-bal').textContent = fmt(inc - exp);
    ['sum-inc', 'sum-exp', 'sum-bal'].forEach((id) => fit($(id)));

    if (budget > 0) {
      const pct = Math.round((exp / budget) * 100);
      $('budget-strip').hidden = false;
      $('budget-text').textContent = `Budget: ${fmt(exp)} / ${fmt(budget)}`;
      $('budget-pct').textContent = `${pct}%`;
      const bar = $('budget-bar');
      bar.style.width = `${Math.min(100, pct)}%`;
      bar.className = 'bar-fill' + (pct >= 100 ? ' over' : pct >= 80 ? ' warn' : '');
    } else {
      $('budget-strip').hidden = true;
    }
  }

  function txRowHtml(t) {
    const ci = catInfo(t.type, t.category);
    const sign = t.type === 'income' ? '+' : '-';
    const cls = t.type === 'income' ? 'c-inc' : 'c-exp';
    return `<button type="button" class="tx-row" data-id="${t.id}">` +
      `<div class="tx-ico">${ci.icon}</div>` +
      `<div class="tx-mid"><b>${t.category}</b><small>${t.account}${t.note ? ' · ' + escapeHtml(t.note) : ''}</small></div>` +
      `<div class="tx-amt ${cls}">${sign}${fmt(t.amount)}</div></button>`;
  }

  function bindTxRows(root) {
    root.querySelectorAll('.tx-row').forEach((btn) => {
      btn.onclick = () => {
        const tx = transactions.find((x) => x.id === btn.dataset.id);
        if (tx) openModal(tx);
      };
    });
  }

  function renderDaily() {
    const q = searchQ.trim().toLowerCase();
    const list = monthTxs().filter((t) => !q || `${t.category} ${t.note} ${t.account}`.toLowerCase().includes(q));
    if (!list.length) {
      $('daily-list').innerHTML =
        `<div class="empty-box"><b>No entries for ${monthLabel(viewDate)}</b>` +
        `<p>Tap + to log an expense or income. Everything saves privately on your device inside the built-in Sheet, and you can export to Excel anytime.</p>` +
        `<button type="button" class="primary" id="empty-add-btn">+ Add First Entry</button></div>`;
      const b = $('empty-add-btn');
      if (b) b.onclick = () => openModal(null);
      return;
    }

    const byDay = new Map();
    for (const t of list) {
      if (!byDay.has(t.date)) byDay.set(t.date, []);
      byDay.get(t.date).push(t);
    }

    const html = [];
    for (const [date, items] of byDay.entries()) {
      let dInc = 0, dExp = 0;
      for (const x of items) {
        if (x.type === 'income') dInc += Number(x.amount) || 0;
        else dExp += Number(x.amount) || 0;
      }
      const dObj = new Date(date + 'T12:00:00');
      const label = date === todayStr() ? `Today (${date})` : dObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      html.push(
        `<div class="day-group"><div class="day-head"><b>${label}</b><div class="day-sums">` +
        (dInc ? `<span class="c-inc">+${fmt(dInc)}</span>` : '') +
        (dExp ? `<span class="c-exp">-${fmt(dExp)}</span>` : '') +
        `</div></div>${items.map(txRowHtml).join('')}</div>`
      );
    }
    $('daily-list').innerHTML = html.join('');
    bindTxRows($('daily-list'));
  }

  function getSheetRows() {
    const base = sheetScope === 'all'
      ? [...transactions].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.updatedAt || '').localeCompare(a.updatedAt || ''))
      : monthTxs();
    return sheetType === 'all' ? base : base.filter((t) => t.type === sheetType);
  }

  function renderSheet() {
    const rows = getSheetRows();
    if (!rows.length) {
      $('sheet-container').innerHTML =
        `<div class="empty-box"><b>Your local spreadsheet is empty</b>` +
        `<p>Tap + to add your first entry. Every row is stored privately on your device and ready to export to Excel or Google Sheets.</p>` +
        `<button type="button" class="primary" id="sheet-empty-add">+ Add Row</button></div>`;
      const b = $('sheet-empty-add');
      if (b) b.onclick = () => openModal(null);
      return;
    }

    let totInc = 0, totExp = 0;
    const body = rows.map((t, idx) => {
      const amt = Number(t.amount) || 0;
      if (t.type === 'income') totInc += amt;
      else totExp += amt;
      const cls = t.type === 'income' ? 'c-inc' : 'c-exp';
      const sign = t.type === 'income' ? '+' : '-';
      const ci = catInfo(t.type, t.category);
      return `<tr data-id="${t.id}" title="Tap to edit">` +
        `<td class="row-num">${idx + 1}</td>` +
        `<td>${escapeHtml(t.date)}</td>` +
        `<td class="${cls}">${t.type === 'income' ? 'Income' : 'Expense'}</td>` +
        `<td>${ci.icon} ${escapeHtml(t.category)}</td>` +
        `<td>${escapeHtml(t.account)}</td>` +
        `<td class="num-col ${cls}">${sign}${fmt(amt)}</td>` +
        `<td class="note-col">${escapeHtml(t.note || '—')}</td>` +
        `</tr>`;
    }).join('');

    $('sheet-container').innerHTML =
      `<div class="sheet-wrap"><table class="sheet-tbl">` +
      `<thead><tr><th>#</th><th>A · Date</th><th>B · Type</th><th>C · Category</th><th>D · Account</th><th style="text-align:right">E · Amount</th><th>F · Note</th></tr></thead>` +
      `<tbody>${body}</tbody>` +
      `<tfoot><tr><td>Σ</td><td colspan="4">${rows.length} rows (Tap any row to edit)</td><td class="num-col">${fmt(totInc - totExp)}</td><td>+${fmt(totInc)} / -${fmt(totExp)}</td></tr></tfoot>` +
      `</table></div>`;

    $('sheet-container').querySelectorAll('tbody tr').forEach((tr) => {
      tr.onclick = () => {
        const tx = transactions.find((x) => x.id === tr.dataset.id);
        if (tx) openModal(tx);
      };
    });
  }

  function renderCalendar() {
    const y = viewDate.getFullYear(), m = viewDate.getMonth();
    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const dayMap = new Map();
    for (const t of monthTxs()) {
      const cur = dayMap.get(t.date) || { inc: 0, exp: 0, items: [] };
      if (t.type === 'income') cur.inc += Number(t.amount) || 0;
      else cur.exp += Number(t.amount) || 0;
      cur.items.push(t);
      dayMap.set(t.date, cur);
    }

    const wds = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => `<div class="cal-wd">${w}</div>`).join('');
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(`<div class="cal-cell other"></div>`);
    const today = todayStr();
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const info = dayMap.get(ds);
      const cls = ['cal-cell', ds === today ? 'today' : '', ds === selectedCalDay ? 'selected' : ''].filter(Boolean).join(' ');
      cells.push(
        `<button type="button" class="${cls}" data-date="${ds}">` +
        `<span class="num">${d}</span>` +
        `<div>${info?.inc ? `<div class="mini c-inc">+${fmtCell(info.inc)}</div>` : ''}${info?.exp ? `<div class="mini c-exp">-${fmtCell(info.exp)}</div>` : ''}</div>` +
        `</button>`
      );
    }
    $('cal-grid').innerHTML = wds + cells.join('');
    $('cal-grid').querySelectorAll('button.cal-cell').forEach((c) => {
      c.onclick = () => { selectedCalDay = c.dataset.date; renderCalendar(); };
    });

    const dayInfo = dayMap.get(selectedCalDay);
    if (dayInfo && dayInfo.items.length) {
      $('cal-day-list').innerHTML = `<div class="day-group"><div class="day-head"><b>${selectedCalDay}</b><button type="button" id="cal-add-day" style="padding:3px 9px;font-size:.75rem;">+ Add</button></div>${dayInfo.items.map(txRowHtml).join('')}</div>`;
      bindTxRows($('cal-day-list'));
    } else {
      $('cal-day-list').innerHTML = `<div class="empty-box" style="padding:18px;"><b>${selectedCalDay}</b><p>No entries on this day.</p><button type="button" class="primary" id="cal-add-day">+ Add on ${selectedCalDay}</button></div>`;
    }
    const addBtn = $('cal-add-day');
    if (addBtn) addBtn.onclick = () => openModal(null, selectedCalDay);
  }

  function renderStats() {
    $('stat-exp-btn').classList.toggle('active', statType === 'expense');
    $('stat-inc-btn').classList.toggle('active', statType === 'income');
    const items = monthTxs().filter((t) => t.type === statType);
    const totals = new Map();
    let grand = 0;
    for (const t of items) {
      const a = Number(t.amount) || 0;
      grand += a;
      totals.set(t.category, (totals.get(t.category) || 0) + a);
    }

    if (!grand) {
      $('stats-chart').innerHTML = `<div style="padding:20px;text-align:center;color:var(--muted);">No ${statType} data for ${monthLabel(viewDate)}</div>`;
      $('stats-list').innerHTML = '';
      return;
    }

    const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
    const r = 56, circ = 2 * Math.PI * r;
    let offset = 0;
    const rings = sorted.map(([cat, val]) => {
      const ci = catInfo(statType, cat);
      const dash = (val / grand) * circ;
      const seg = `<circle cx="75" cy="75" r="${r}" fill="none" stroke="${ci.color}" stroke-width="22" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 75 75)"/>`;
      offset += dash;
      return seg;
    }).join('');

    $('stats-chart').innerHTML =
      `<svg width="150" height="150" viewBox="0 0 150 150">` +
      `<circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--surface2)" stroke-width="22"/>` +
      `${rings}` +
      `<text x="75" y="72" text-anchor="middle" fill="var(--muted)" font-size="11">${statType === 'expense' ? 'Total Spent' : 'Total Earned'}</text>` +
      `<text x="75" y="90" text-anchor="middle" fill="var(--text)" font-size="${fmt(grand).length > 10 ? 11 : 14}" font-weight="800">${fmt(grand)}</text></svg>`;

    $('stats-list').innerHTML = sorted.map(([cat, val]) => {
      const ci = catInfo(statType, cat);
      const pct = Math.round((val / grand) * 100);
      return `<div class="cat-item"><div class="cat-item-top"><span>${ci.icon} <b>${cat}</b> (${pct}%)</span><b>${fmt(val)}</b></div>` +
        `<div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${ci.color};"></div></div></div>`;
    }).join('');
  }

  function renderSetup() {
    const accBal = Object.fromEntries(ACCOUNTS.map((a) => [a, 0]));
    for (const t of transactions) {
      const a = ACCOUNTS.includes(t.account) ? t.account : 'Cash';
      accBal[a] += t.type === 'income' ? (Number(t.amount) || 0) : -(Number(t.amount) || 0);
    }
    $('accounts-grid').innerHTML = ACCOUNTS.map((a) =>
      `<div class="acc-box"><small>${a}</small><b class="${accBal[a] < 0 ? 'c-exp' : 'c-inc'}">${fmt(accBal[a])}</b></div>`
    ).join('');
    $('budget-input').value = budget || '';
  }

  function renderAll() {
    renderHeader();
    $('view-daily').hidden = activeTab !== 'daily';
    $('view-sheet').hidden = activeTab !== 'sheet';
    $('view-calendar').hidden = activeTab !== 'calendar';
    $('view-stats').hidden = activeTab !== 'stats';
    $('view-setup').hidden = activeTab !== 'setup';
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === activeTab));
    if (activeTab === 'daily') renderDaily();
    if (activeTab === 'sheet') renderSheet();
    if (activeTab === 'calendar') renderCalendar();
    if (activeTab === 'stats') renderStats();
    if (activeTab === 'setup') renderSetup();
  }

  function setCurrency(next) {
    code = next;
    currency = CUR[code][0];
    save('code', code);
    showCurrency();
    const typedBudget = $('budget-input').value;
    renderAll();
    $('budget-input').value = typedBudget;
  }

  function showCurrency() {
    $('currency-top').textContent = `${currency === code ? code : `${currency} ${code}`} ▾`;
    $('currency-btn').textContent = `${currency} · ${CUR[code][1]} · Change`;
  }

  const POPULAR = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SAR', 'SGD', 'AUD', 'CAD'];
  const ALSO = { USD: 'usa america', GBP: 'uk britain england', AED: 'uae dubai', KRW: 'korea' };
  const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const placesOf = {};
  // The currency's home country is listed first, e.g. United States for USD.
  for (const [cc, [name, c]] of Object.entries(COUNTRIES)) (placesOf[c] ||= [])[cc === c.slice(0, 2) ? 'unshift' : 'push'](name);
  let firstChoice = false;

  function renderCurrencyList() {
    const q = plain($('currency-search').value.trim());
    const rows = [];
    for (const [c, [symbol, name]] of Object.entries(CUR)) {
      const places = [...(placesOf[c] || [])];
      let rank = POPULAR.includes(c) ? POPULAR.indexOf(c) : POPULAR.length;
      if (q) {
        const words = [c, symbol, name, ALSO[c] || '', ...places].map(plain);
        if (!words.some((w) => w.includes(q))) continue;
        const starts = (w) => plain(w).startsWith(q);
        rank = plain(c) === q ? 0 : [name, ...places, ...(ALSO[c] || '').split(' ')].some(starts) ? 1 : 2;
        // Show the country that was searched for first
        places.sort((a, b) => starts(b) - starts(a));
      }
      const top = POPULAR.indexOf(c);
      rows.push({ c, symbol, name, places: places.join(', '), rank, top: top < 0 ? POPULAR.length : top });
    }
    rows.sort((a, b) => a.rank - b.rank || a.top - b.top || a.name.localeCompare(b.name));
    $('currency-list').innerHTML = rows.map((r) =>
      `<button type="button" class="cur-row${r.c === code && !firstChoice ? ' active' : ''}" data-code="${r.c}">` +
      `<b>${escapeHtml(r.symbol)}</b><span>${escapeHtml(r.name)}<small>${r.c} · ${escapeHtml(r.places)}</small></span></button>`
    ).join('') || '<p class="cur-none">No match. Try the country name.</p>';
    $('currency-list').scrollTop = 0;
  }

  // On the first visit the question has no close button, so one currency gets picked.
  function openPicker(first) {
    firstChoice = first;
    $('currency-close').hidden = first;
    $('currency-search').value = '';
    $('currency-bg').hidden = false;
    document.body.style.overflow = 'hidden';
    renderCurrencyList();
    fitPicker();
  }
  const closePicker = () => {
    $('currency-bg').hidden = true;
    document.body.style.overflow = '';
    $('currency-search').blur();
  };
  // Keeps the search box and results above the phone's keyboard
  function fitPicker() {
    const bg = $('currency-bg'), vv = window.visualViewport;
    if (!vv || bg.hidden) return;
    const keyboard = window.innerHeight - vv.height > 150;
    bg.style.top = keyboard ? `${vv.offsetTop}px` : '';
    bg.style.height = keyboard ? `${vv.height}px` : '';
    bg.style.bottom = keyboard ? 'auto' : '';
  }
  window.visualViewport?.addEventListener('resize', fitPicker);
  window.visualViewport?.addEventListener('scroll', fitPicker);

  function switchTab(tab) {
    activeTab = tab;
    renderAll();
  }

  function renderModalCats() {
    const list = formType === 'income' ? INC_CATS : EXP_CATS;
    if (!list.some((c) => c.id === formCat)) formCat = list[0].id;
    $('cat-picker').innerHTML = list.map((c) =>
      `<button type="button" class="cat-opt${c.id === formCat ? ' active' : ''}" data-cat="${c.id}"><span>${c.icon}</span><span>${c.id}</span></button>`
    ).join('');
    $('cat-picker').querySelectorAll('button').forEach((b) => {
      b.onclick = () => { formCat = b.dataset.cat; renderModalCats(); };
    });
  }

  function renderModalAccs() {
    $('acc-pills').innerHTML = ACCOUNTS.map((a) =>
      `<button type="button" class="acc-pill${a === formAcc ? ' active' : ''}" data-acc="${a}">${a}</button>`
    ).join('');
    $('acc-pills').querySelectorAll('button').forEach((b) => {
      b.onclick = () => { formAcc = b.dataset.acc; renderModalAccs(); };
    });
  }

  function setFormType(type) {
    formType = type;
    $('type-exp').className = type === 'expense' ? 'active-exp' : '';
    $('type-inc').className = type === 'income' ? 'active-inc' : '';
    renderModalCats();
  }

  function openModal(tx, presetDate) {
    editId = tx ? tx.id : null;
    $('modal-title').textContent = tx ? 'Edit Sheet Entry' : 'Add Entry to Sheet';
    $('tx-delete').hidden = !tx;
    $('tx-amount').value = tx ? tx.amount : '';
    $('tx-date').value = tx ? tx.date : (presetDate || todayStr());
    $('tx-note').value = tx ? (tx.note || '') : '';
    formCat = tx ? tx.category : 'Food';
    formAcc = tx ? tx.account : 'Cash';
    setFormType(tx ? tx.type : 'expense');
    renderModalAccs();
    $('modal-bg').hidden = false;
    setTimeout(() => $('tx-amount').focus(), 40);
  }

  function closeModal() {
    $('modal-bg').hidden = true;
  }

  function downloadFile(content, mime, filename) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function exportCsv(rows) {
    const list = rows || [...transactions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    if (!list.length) { toast('No entries to export yet'); return; }
    const header = ['Date', 'Type', 'Category', 'Account', 'Amount', 'Note'];
    const lines = [
      header.join(','),
      ...list.map((t) => [t.date, t.type, t.category, t.account, t.amount, `"${String(t.note || '').replace(/"/g, '""')}"`].join(','))
    ];
    downloadFile('\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8;', `expense-sheet-${todayStr()}.csv`);
    toast('CSV exported (ready for Excel / Google Sheets)');
  }

  function exportExcel(rows) {
    const list = rows || [...transactions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    if (!list.length) { toast('No entries to export yet'); return; }
    const trs = list.map((t) =>
      `<tr><td>${escapeHtml(t.date)}</td><td>${escapeHtml(t.type)}</td><td>${escapeHtml(t.category)}</td><td>${escapeHtml(t.account)}</td><td>${t.amount}</td><td>${escapeHtml(t.note || '')}</td></tr>`
    ).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"></head><body><table><thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Account</th><th>Amount</th><th>Note</th></tr></thead><tbody>${trs}</tbody></table></body></html>`;
    downloadFile(html, 'application/vnd.ms-excel;charset=utf-8;', `expense-sheet-${todayStr()}.xls`);
    toast('Excel file (.xls) exported');
  }

  function parseCsvLine(line) {
    const out = [];
    let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === ',' && !inQ) {
        out.push(cur); cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  }

  // Events
  $('prev-month').onclick = () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1); renderAll(); };
  $('next-month').onclick = () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1); renderAll(); };
  $('today-btn').onclick = () => { viewDate = new Date(); selectedCalDay = todayStr(); renderAll(); };
  $('privacy-badge').onclick = () => switchTab('setup');
  $('tx-search').addEventListener('input', (e) => { searchQ = e.target.value; renderDaily(); });

  $('sheet-scope').onchange = (e) => { sheetScope = e.target.value; renderSheet(); };
  $('sheet-type').onchange = (e) => { sheetType = e.target.value; renderSheet(); };
  $('sheet-export-csv').onclick = () => exportCsv(getSheetRows());
  $('sheet-export-xls').onclick = () => exportExcel(getSheetRows());

  document.querySelectorAll('.tab-btn').forEach((b) => { b.onclick = () => switchTab(b.dataset.tab); });
  $('stat-exp-btn').onclick = () => { statType = 'expense'; renderStats(); };
  $('stat-inc-btn').onclick = () => { statType = 'income'; renderStats(); };

  $('fab-add').onclick = () => openModal(null, activeTab === 'calendar' ? selectedCalDay : todayStr());
  $('modal-close').onclick = closeModal;
  $('modal-bg').onclick = (e) => { if (e.target === $('modal-bg')) closeModal(); };
  $('type-exp').onclick = () => setFormType('expense');
  $('type-inc').onclick = () => setFormType('income');
  document.querySelectorAll('.quick-amts button').forEach((b) => {
    b.onclick = () => {
      const cur = parseFloat($('tx-amount').value) || 0;
      $('tx-amount').value = (cur + Number(b.dataset.add)).toString();
    };
  });

  $('tx-save').onclick = () => {
    const amt = parseFloat($('tx-amount').value);
    if (!(amt > 0)) { toast('Enter an amount greater than 0'); return; }
    const entry = {
      id: editId || ('tx_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      date: $('tx-date').value || todayStr(),
      type: formType,
      category: formCat,
      account: formAcc,
      amount: Math.round(amt * 100) / 100,
      note: $('tx-note').value.trim(),
      updatedAt: new Date().toISOString()
    };
    if (editId) transactions = transactions.map((t) => (t.id === editId ? entry : t));
    else transactions.unshift(entry);
    save('txs', transactions);
    viewDate = new Date(entry.date + 'T12:00:00');
    closeModal();
    renderAll();
    toast('Saved to local Sheet');
  };

  $('tx-delete').onclick = () => {
    if (!editId) return;
    transactions = transactions.filter((t) => t.id !== editId);
    save('txs', transactions);
    closeModal();
    renderAll();
    toast('Row deleted');
  };

  $('save-prefs-btn').onclick = () => {
    budget = Math.max(0, Number($('budget-input').value) || 0);
    save('budget', budget);
    renderAll();
    toast('Budget saved');
  };
  $('export-csv-btn').onclick = () => exportCsv();
  $('export-xls-btn').onclick = () => exportExcel();
  $('import-csv-btn').onclick = () => $('import-file').click();
  $('import-file').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
    let added = 0;
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      if (cols.length < 5 || !/^\d{4}-\d{2}-\d{2}$/.test(cols[0])) continue;
      const amt = parseFloat(cols[4]);
      if (!(amt > 0)) continue;
      transactions.push({
        id: 'tx_' + Date.now().toString(36) + '_' + i,
        date: cols[0],
        type: cols[1] === 'income' ? 'income' : 'expense',
        category: cols[2] || 'Other',
        account: cols[3] || 'Cash',
        amount: Math.round(amt * 100) / 100,
        note: cols[5] || '',
        updatedAt: new Date().toISOString()
      });
      added++;
    }
    e.target.value = '';
    save('txs', transactions);
    renderAll();
    toast(added ? `Imported ${added} rows` : 'No valid rows found in CSV');
  };

  $('currency-top').onclick = () => openPicker(false);
  $('currency-btn').onclick = () => openPicker(false);
  $('currency-close').onclick = closePicker;
  $('currency-bg').onclick = (e) => { if (e.target === $('currency-bg') && !firstChoice) closePicker(); };
  $('currency-search').addEventListener('input', renderCurrencyList);
  $('currency-list').onclick = (e) => {
    const row = e.target.closest('.cur-row');
    if (row) { setCurrency(row.dataset.code); closePicker(); }
  };
  showCurrency();
  // Saves the app files on the phone, so it also opens without internet
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  renderAll();
  addEventListener('resize', renderHeader);
  if (needsChoice) openPicker(true);
  else if (detected) toast(`Currency set to ${currency} ${code}. Tap it at the top to change.`);
  } // end init()
})();
