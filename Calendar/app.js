(function () {
  'use strict';
  const LANGS = window.CAL_LANGS, CITIES = window.CAL_CITIES, P = window.Panchang;
  const MIN = 2026 * 12 + 11, MAX = 2027 * 12 + 11;   // Dec 2026 to Dec 2027
  const $ = id => document.getElementById(id);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  // Today's date in India
  const now = new Date(Date.now() + 19800000);
  const today = { y: now.getUTCFullYear(), mo: now.getUTCMonth(), d: now.getUTCDate() };

  const asked = new URLSearchParams(location.search).get('lang');
  let lang = LANGS[asked] ? asked : (LANGS[get('pmg_cal_lang')] ? get('pmg_cal_lang') : 'gu');
  let view = Math.min(MAX, Math.max(MIN, today.y * 12 + today.mo));
  let sel = view === today.y * 12 + today.mo ? today.d : 1;

  const L = () => LANGS[lang];

  // Current location. Times are shown in IST, so it is used only when the device is on IST.
  const onIST = new Date().getTimezoneOffset() === -330;
  const okPlace = p => p && Number.isFinite(p.lat) && Number.isFinite(p.lon);
  let here = null;
  try { const p = JSON.parse(get('pmg_cal_geo')); if (onIST && okPlace(p)) here = p; } catch (e) {}
  const cityKey = () => L().city;
  const city = () => here || { lat: CITIES[cityKey()][1], lon: CITIES[cityKey()][2] };
  const num = v => L().digits ? String(v).replace(/\d/g, c => L().digits[c]) : String(v);
  const tithiName = t => L().tithi[t === 29 ? 15 : t % 15];
  const karanaName = k => L().karana[k === 0 ? 10 : k >= 57 ? k - 50 : (k - 1) % 7];
  const monthIndex = r => lang === 'hi' ? r.purniMonth : r.month;
  const lunarName = r => (r.adhik ? L().adhik + ' ' : '') + L().months[monthIndex(r)];

  function time(ms, dayStart) {
    if (!ms) return '–';
    const d = new Date(ms + 19800000);
    const h = d.getUTCHours(), m = String(d.getUTCMinutes()).padStart(2, '0');
    let s = `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
    if (d.getUTCDate() !== new Date(dayStart).getUTCDate()) s += `, ${d.getUTCDate()} ${L().gmonths[d.getUTCMonth()]}`;
    return num(s);
  }

  function yearLabel(r) {
    const u = L().ui[16];
    if (lang === 'gu') return `${u} ${num(r.vsKartak)}`;
    if (lang === 'mr') return `${u} ${num(r.shaka)}`;
    if (lang === 'te') return `${window.CAL_YEARS.te[r.shaka] || r.shaka} ${u}`;
    if (lang === 'ta') return `${window.CAL_YEARS.ta[r.tamilShaka] || r.tamilShaka} ${u}`;
    return `${u} ${num(r.vsChaitra)}`;
  }

  const festNames = (map, y, mo, d) =>
    (map[new Date(Date.UTC(y, mo, d)).toISOString().slice(0, 10)] || []).map(id => L().fest[id]).filter(Boolean);

  function render() {
    const y = Math.floor(view / 12), mo = view % 12, c = city(), t = L();
    const days = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    const fests = P.festivals(y, c);
    const rows = [];
    for (let d = 1; d <= days; d++) rows.push(P.day(y, mo, d, c));
    sel = Math.min(sel, days);

    document.documentElement.lang = lang;
    $('title').textContent = `${t.title} ${num(y)}`;
    $('place').textContent = here ? 'your current location' : CITIES[cityKey()][0];
    $('today').textContent = t.ui[13];
    $('tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    $('prev').disabled = view <= MIN;
    $('next').disabled = view >= MAX;

    $('month').textContent = `${t.gmonths[mo]} ${num(y)}`;
    const first = rows[0], last = rows[days - 1];
    const span = lang === 'ta'
      ? [...new Set([t.months[first.tamilMonth], t.months[last.tamilMonth]])].join(' – ')
      : [...new Set([lunarName(first), lunarName(last)])].join(' – ');
    $('lunar').textContent = `${span} · ${yearLabel(last)}`;

    let html = t.week.map((w, i) => `<div class="wd${i === 0 ? ' sun' : ''}">${w}</div>`).join('');
    html += '<div></div>'.repeat(first.wd);
    for (const r of rows) {
      const names = festNames(fests, y, mo, r.d);
      const sub = lang === 'ta' ? `${t.months[r.tamilMonth].slice(0, 4)} ${r.tamilDay}`
        : (r.tithi === 14 || r.tithi === 29) ? tithiName(r.tithi)
        : `${t.paksha[r.paksha]} ${num(r.tithi % 15 + 1)}`;
      const cls = ['cell', r.wd === 0 && 'sun', r.d === sel && 'sel', names.length && 'fest',
        y === today.y && mo === today.mo && r.d === today.d && 'now'].filter(Boolean).join(' ');
      html += `<button type="button" class="${cls}" data-d="${r.d}" aria-pressed="${r.d === sel}" title="${names.join(', ')}">
        <b>${num(r.d)}</b><small>${sub}</small></button>`;
    }
    $('grid').innerHTML = html;

    detail(rows[sel - 1], festNames(fests, y, mo, sel));

    const list = rows.map(r => [r.d, festNames(fests, y, mo, r.d)]).filter(x => x[1].length);
    $('festivals').innerHTML = `<h2>${t.ui[15]}</h2>` + list.map(([d, n]) =>
      `<button type="button" class="row" data-d="${d}"><b>${num(d)} <small>${t.week[rows[d - 1].wd]}</small></b><span>${n.join(', ')}</span></button>`).join('');
  }

  function detail(r, names) {
    const t = L(), u = t.ui, start = Date.UTC(r.y, r.mo, r.d);
    const till = ms => `<small>${time(ms, start)} ${u[12]}</small>`;
    // Indian languages put "until" after the time; English puts it first
    const upto = ms => lang === 'en' ? `<small>${u[12]} ${time(ms, start)}</small>` : till(ms);
    const lunar = `${lunarName(r)} ${t.paksha[r.paksha]} ${tithiName(r.tithi)}`;
    const head = lang === 'ta' ? `${t.months[r.tamilMonth]} ${r.tamilDay} · ${lunar}` : lunar;
    const item = (label, value, extra = '') => `<div class="item"><dt>${label}</dt><dd>${value}${extra}</dd></div>`;
    $('detail').innerHTML = `
      <p class="date">${num(r.d)} ${t.gmonths[r.mo]} ${num(r.y)} · ${t.week[r.wd]}</p>
      <h2>${head}</h2>
      <p class="year">${yearLabel(r)}</p>
      ${names.length ? `<p class="chips">${names.map(n => `<span>${n}</span>`).join('')}</p>` : ''}
      <h3>${u[0]}</h3>
      <dl>
        ${item(u[1], `${t.paksha[r.paksha]} ${tithiName(r.tithi)}`, upto(r.tithiEnd))}
        ${item(u[2], t.nak[r.nak], upto(r.nakEnd))}
        ${item(u[3], t.yoga[r.yoga], upto(r.yogaEnd))}
        ${item(u[4], karanaName(r.karana), upto(r.karanaEnd))}
        ${item(u[5], t.rashi[r.moonSign])}
        ${item(u[6], t.rashi[r.sunSign])}
        ${item(u[7], time(r.sunrise, start))}
        ${item(u[8], time(r.sunset, start))}
        ${item(u[9], time(r.moonrise, start))}
        ${item(u[10], `${time(r.rahu[0], start)} – ${time(r.rahu[1], start)}`)}
        ${r.abhijit ? item(u[11], `${time(r.abhijit[0], start)} – ${time(r.abhijit[1], start)}`) : ''}
      </dl>`;
  }

  $('tabs').innerHTML = Object.entries(LANGS).map(([k, v]) => `<button type="button" data-lang="${k}">${v.name}</button>`).join('');
  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) { lang = b.dataset.lang; set('pmg_cal_lang', lang); render(); }
  });
  $('prev').addEventListener('click', () => { if (view > MIN) { view--; sel = 1; render(); } });
  $('next').addEventListener('click', () => { if (view < MAX) { view++; sel = 1; render(); } });
  $('today').addEventListener('click', () => {
    view = Math.min(MAX, Math.max(MIN, today.y * 12 + today.mo)); sel = today.d; render();
  });
  for (const id of ['grid', 'festivals']) {
    $(id).addEventListener('click', e => {
      const b = e.target.closest('[data-d]');
      if (!b) return;
      sel = +b.dataset.d; render();
      if (id === 'festivals') $('detail').scrollIntoView({ behavior: 'smooth' });
    });
  }
  render();

  function locate() {
    if (!onIST || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(pos => {
      // about 1 km precision is plenty for sunrise times
      const p = { lat: +pos.coords.latitude.toFixed(2), lon: +pos.coords.longitude.toFixed(2) };
      if (here && here.lat === p.lat && here.lon === p.lon) return;
      here = p; set('pmg_cal_geo', JSON.stringify(p)); render();
    }, err => {
      if (err.code !== 1 || !here) return;   // permission withdrawn: forget the saved place
      here = null;
      try { localStorage.removeItem('pmg_cal_geo'); } catch (e) {}
      render();
    }, { maximumAge: 3600000, timeout: 15000 });
  }
  locate();
})();
