/* Panchang engine. Uses astronomy-engine (global `Astronomy`). All civil times are IST. */
(function (root) {
  'use strict';
  const A = root.Astronomy || (typeof require === 'function' ? require('./astronomy.min.js') : null);
  const DAY = 86400000, IST = 5.5 * 3600000;
  const mod = (x, n) => ((x % n) + n) % n;

  // Lahiri (Chitrapaksha) ayanamsa, degrees
  function ayanamsa(t) {
    const T = (t - Date.UTC(2000, 0, 1, 12)) / DAY / 36525;
    return 23.857092 + 1.396971 * T + 0.0003086 * T * T;
  }
  const sunTrop = t => A.SunPosition(new Date(t)).elon;
  const moonTrop = t => {
    const e = A.Ecliptic(A.GeoVector(A.Body.Moon, new Date(t), true));
    return e.elon;
  };
  const sunSid = t => mod(sunTrop(t) - ayanamsa(t), 360);
  const moonSid = t => mod(moonTrop(t) - ayanamsa(t), 360);
  const elong = t => mod(moonTrop(t) - sunTrop(t), 360);

  const tithiAt = t => Math.floor(elong(t) / 12);                 // 0..29
  const nakAt = t => Math.floor(moonSid(t) / (360 / 27));         // 0..26
  const yogaAt = t => Math.floor(mod(sunSid(t) + moonSid(t), 360) / (360 / 27));
  const karanaAt = t => Math.floor(elong(t) / 6);                 // 0..59
  const moonSignAt = t => Math.floor(moonSid(t) / 30);
  const sunSignAt = t => Math.floor(sunSid(t) / 30);

  // First moment after t at which fn() changes value (to within 30 s)
  function endOf(fn, t) {
    const v = fn(t);
    let lo = t, hi = t;
    do { lo = hi; hi += 3 * 3600000; } while (fn(hi) === v);
    while (hi - lo > 30000) {
      const m = (lo + hi) / 2;
      if (fn(m) === v) lo = m; else hi = m;
    }
    return hi;
  }

  const riseCache = new Map();
  function riseSet(dayMs, city) {          // dayMs = UTC midnight of the civil date
    const key = dayMs + '|' + city.lat + ',' + city.lon;
    let r = riseCache.get(key);
    if (r) return r;
    const obs = new A.Observer(city.lat, city.lon, 0);
    const start = new Date(dayMs - IST);
    const find = (body, dir, from, span) => {
      const e = A.SearchRiseSet(body, obs, dir, from, span);
      return e ? e.date.getTime() : null;
    };
    const sunrise = find(A.Body.Sun, 1, start, 1);
    const sunset = find(A.Body.Sun, -1, new Date(sunrise), 1);
    r = { sunrise, sunset, moonrise: find(A.Body.Moon, 1, start, 1) };
    riseCache.set(key, r);
    return r;
  }

  // Lunar month (amanta) containing instant t. index 0 = Chaitra
  const monthCache = [];
  function lunarMonth(t) {
    let m = monthCache.find(x => t >= x.start && t < x.end);
    if (m) return m;
    let start = A.SearchMoonPhase(0, new Date(t), -35).date.getTime();
    let end = A.SearchMoonPhase(0, new Date(start + DAY), 35).date.getTime();
    const s1 = sunSignAt(start), s2 = sunSignAt(end);
    m = { start, end, index: mod(s1 + 1, 12), adhik: s1 === s2 };
    monthCache.push(m);
    return m;
  }

  function day(y, mo, d, city) {
    const dayMs = Date.UTC(y, mo, d);
    const { sunrise, sunset, moonrise } = riseSet(dayMs, city);
    const tithi = tithiAt(sunrise);
    const lm = lunarMonth(sunrise);
    const paksha = tithi < 15 ? 0 : 1;
    // Year numbers
    const vsKartak = (lm.index >= 7 && mo >= 9) ? y + 57 : y + 56;
    const vsChaitra = (mo <= 3 && lm.index >= 7) ? y + 56 : y + 57;
    // Tamil solar date: the month starts on the day whose sunset follows the sankranti
    const sign = sunSignAt(sunset);
    let n = 1;
    while (n < 33 && sunSignAt(riseSet(dayMs - n * DAY, city).sunset) === sign) n++;
    const tamilShaka = (mo <= 3 && sign >= 8) ? y - 79 : y - 78;
    // Rahu kaal: one eighth of daylight, slot depends on weekday
    const wd = new Date(dayMs).getUTCDay();
    const slot = [8, 2, 7, 5, 6, 4, 3][wd];
    const eighth = (sunset - sunrise) / 8;
    const noon = (sunrise + sunset) / 2, muhurta = (sunset - sunrise) / 15;

    return {
      y, mo, d, wd, sunrise, sunset, moonrise,
      tithi, paksha, tithiEnd: endOf(tithiAt, sunrise),
      nak: nakAt(sunrise), nakEnd: endOf(nakAt, sunrise),
      yoga: yogaAt(sunrise), yogaEnd: endOf(yogaAt, sunrise),
      karana: karanaAt(sunrise), karanaEnd: endOf(karanaAt, sunrise),
      moonSign: moonSignAt(sunrise), sunSign: sunSignAt(sunrise),
      month: lm.index, adhik: lm.adhik,
      purniMonth: (paksha === 1 && !lm.adhik) ? mod(lm.index + 1, 12) : lm.index,
      vsKartak, vsChaitra, shaka: vsChaitra - 135,
      tamilMonth: sign, tamilDay: n, tamilShaka,
      rahu: [sunrise + (slot - 1) * eighth, sunrise + slot * eighth],
      abhijit: wd === 3 ? null : [noon - muhurta / 2, noon + muhurta / 2]
    };
  }

  /* ── Festivals ─────────────────────────────────────
     [id, amanta month, tithi 0..29, time of day the tithi must cover] */
  const RULES = [
    ['vasant', 10, 4, 'fore'], ['shivratri', 10, 28, 'midnight'],
    ['holika', 11, 14, 'dusk'],
    ['gudi', 0, 0, 'sunrise'], ['ramnavami', 0, 8, 'noon'], ['hanuman', 0, 14, 'sunrise'],
    ['akha', 1, 2, 'sunrise'], ['rathyatra', 3, 1, 'sunrise'], ['gurupurnima', 3, 14, 'sunrise'],
    ['nagpanchami', 4, 4, 'fore'], ['rakhi', 4, 14, 'sunrise'], ['janmashtami', 4, 22, 'sunrise'],
    ['ganesh', 5, 3, 'noon'], ['navratri', 6, 0, 'sunrise'], ['ashtami', 6, 7, 'sunrise'],
    ['dussehra', 6, 9, 'after'], ['sharad', 6, 14, 'midnight'], ['karva', 6, 18, 'moonrise'],
    ['dhanteras', 6, 27, 'dusk'], ['kalichaudas', 6, 28, 'midnight'], ['diwali', 6, 29, 'dusk', 'last'],
    ['newyear', 7, 0, 'sunrise'], ['bhaibeej', 7, 1, 'after'], ['labhpancham', 7, 4, 'fore'],
    ['devuthani', 7, 10, 'sunrise'], ['gurunanak', 7, 14, 'sunrise']
  ];

  // Part of the day during which the tithi should be running
  function window_(kind, r) {
    const len = r.sunset - r.sunrise, at = f => r.sunrise + len * f;
    switch (kind) {
      case 'fore': return [at(0.2), at(0.5)];
      case 'noon': return [at(0.4), at(0.6)];
      case 'after': return [at(0.6), at(0.8)];
      case 'dusk': return [r.sunset, r.sunset + 2.4 * 3600000];
      case 'midnight': { const m = r.sunset + (DAY - len) / 2; return [m - 24 * 60000, m + 24 * 60000]; }
      case 'moonrise': { const m = r.moonrise || r.sunset + 3 * 3600000; return [m, m]; }
      default: return [r.sunrise, r.sunrise];
    }
  }

  const festCache = new Map();
  function festivals(y, city) {
    const key = y + '|' + city.lat;
    if (festCache.has(key)) return festCache.get(key);
    const out = {};
    const add = (ms, id) => {
      const k = new Date(ms).toISOString().slice(0, 10);
      (out[k] = out[k] || []).push(id);
    };
    const first = Date.UTC(y, 0, 1), last = Date.UTC(y, 11, 31);
    for (const [id, month, tithi, kind] of RULES) {
      let hits = [];
      const emit = ms => { if (ms >= first && ms <= last) add(ms, id); };
      const flush = () => {   // the day with the largest overlap wins
        if (hits.length) emit(hits.reduce((p, q) => (q.n > p.n ? q : p)).ms);
        hits = [];
      };
      let prev = null;
      for (let ms = first - 3 * DAY; ms <= last + 3 * DAY; ms += DAY) {
        const [a, b] = window_(kind, riseSet(ms, city));
        let n = 0;
        for (let i = 0; i < 9; i++) {
          const t = a + (b - a) * i / 8, lm = lunarMonth(t);
          if (lm.index === month && !lm.adhik && tithiAt(t) === tithi) n++;
        }
        const lm = lunarMonth(a), tt = tithiAt(a);
        const inMonth = lm.index === month && !lm.adhik;
        if (n) hits.push({ ms, n });
        else if (hits.length) flush();
        else if (prev && inMonth && ((prev.inMonth && prev.tt === tithi - 1 && tt === tithi + 1) ||
                 (!prev.inMonth && tithi === 0 && tt === 1))) emit(ms - DAY);  // tithi skipped
        prev = { tt, inMonth };
      }
      flush();
    }
    const holika = Object.keys(out).find(k => out[k].includes('holika'));
    if (holika) add(Date.parse(holika) + DAY, 'dhuleti');
    // Solar and fixed-date days
    for (let ms = Date.UTC(y, 0, 10); ms <= Date.UTC(y, 0, 18); ms += DAY) {
      // after-sunset sankranti is observed the next day
      if (sunSignAt(riseSet(ms, city).sunset) === 9) { add(ms, 'sankranti'); break; }
    }
    add(Date.UTC(y, 0, 14), 'uttarayan');
    for (let ms = Date.UTC(y, 3, 10); ms <= Date.UTC(y, 3, 18); ms += DAY) {
      if (sunSignAt(riseSet(ms, city).sunset) === 0) { add(ms, 'puthandu'); break; }
    }
    [[0, 26, 'republic'], [7, 15, 'independence'], [9, 2, 'gandhi'], [11, 25, 'christmas'], [0, 1, 'jan1']]
      .forEach(([m, d, id]) => add(Date.UTC(y, m, d), id));
    festCache.set(key, out);
    return out;
  }

  const api = { day, festivals, ayanamsa, tithiAt, nakAt, yogaAt, riseSet, sunSid, moonSid };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Panchang = api;
})(typeof window !== 'undefined' ? window : globalThis);
