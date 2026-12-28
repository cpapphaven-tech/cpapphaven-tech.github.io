(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'pmg_map_places';
  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && typeof p.name === 'string'); }
    catch (e) { return []; }
  };
  const save = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { say('This browser is blocking storage.'); } };
  const say = t => { $('status').textContent = t; };
  const km = m => m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(2)} km`;

  const map = L.map('map').setView([22.6, 79], 4);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).on('tileerror', () => { if (!navigator.onLine) say('You are offline. New map areas cannot load.'); }).addTo(map);
  const dot = (ll, color) => L.circleMarker(ll, { radius: 8, color: '#fff', weight: 3, fillColor: color, fillOpacity: 1 });

  let me = null, meMark = null, meRing = null, pin = null, watch = null, trip = null, follow = false;
  let measuring = false, measure = [], line = L.polyline([], { color: '#dc2626', weight: 4 }).addTo(map);

  function select(ll, name) {
    if (pin) pin.remove();
    pin = dot(ll, '#dc2626').addTo(map);
    const lat = +ll.lat.toFixed(6), lng = +ll.lng.toFixed(6);
    $('place').hidden = false;
    $('place').innerHTML = `<b>${esc(name || 'Dropped pin')}</b>
      <div class="muted">${lat}, ${lng}${me ? ` · ${km(map.distance(me, ll))} away (straight line)` : ''}</div>
      <div class="row">
        <a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}">Directions</a>
        <button id="keep" type="button">☆ Save</button><button id="share" type="button">Share</button><button id="close" type="button">✕</button>
      </div>`;
    $('keep').onclick = () => {
      const n = prompt('Name this place', name ? name.split(',')[0] : 'My place');
      if (!n || !n.trim()) return;
      save([...load(), { name: n.trim().slice(0, 80), lat, lng }]); drawPlaces(); say('Saved.');
    };
    $('share').onclick = async () => {
      const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      try {
        if (navigator.share) await navigator.share({ title: name || 'Location', url });
        else { await navigator.clipboard.writeText(url); say('Link copied.'); }
      } catch (e) {}
    };
    $('close').onclick = () => { pin.remove(); pin = null; $('place').hidden = true; };
  }

  function drawPlaces() {
    const list = load();
    $('places').innerHTML = list.length ? list.map((p, i) =>
      `<div class="item"><button type="button" data-go="${i}">📍 ${esc(p.name)}</button><button type="button" data-del="${i}" aria-label="Delete ${esc(p.name)}">🗑</button></div>`).join('')
      : '<p class="muted">Tap the map, then Save, to keep a place here.</p>';
  }
  $('places').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const list = load();
    if (b.dataset.del !== undefined) {
      if (confirm('Delete this place?')) { list.splice(+b.dataset.del, 1); save(list); drawPlaces(); }
      return;
    }
    const p = list[+b.dataset.go];
    follow = false;
    const ll = L.latLng(p.lat, p.lng);
    map.setView(ll, 16); select(ll, p.name); scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* GPS */
  function onPosition(pos) {
    const c = pos.coords, ll = L.latLng(c.latitude, c.longitude);
    if (!meMark) { meMark = dot(ll, '#2563eb').addTo(map); meRing = L.circle(ll, { radius: c.accuracy, weight: 1 }).addTo(map); map.setView(ll, 16); }
    meMark.setLatLng(ll); meRing.setLatLng(ll).setRadius(c.accuracy);
    if (follow) map.panTo(ll);
    me = ll;
    const speed = c.speed > 0 ? c.speed * 3.6 : 0;
    $('speed').textContent = Math.round(speed);
    $('heading').textContent = Number.isFinite(c.heading) ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(c.heading / 45) % 8] : '–';
    $('accuracy').textContent = `±${Math.round(c.accuracy)}`;
    $('altitude').textContent = Number.isFinite(c.altitude) ? Math.round(c.altitude) : '–';
    $('coords').textContent = `${c.latitude.toFixed(6)}, ${c.longitude.toFixed(6)}`;
    if (trip && c.accuracy <= 40) {
      // ignore GPS jitter while standing still
      const step = trip.last ? map.distance(trip.last, ll) : 0;
      if (!trip.last || step > Math.max(8, c.accuracy / 2)) { trip.dist += step; trip.last = ll; trip.path.addLatLng(ll); }
      trip.max = Math.max(trip.max, speed);
    }
    say('');
  }
  function locate() {
    follow = true;
    if (!navigator.geolocation) return say('Location is not supported in this browser.');
    if (me) map.setView(me, Math.max(map.getZoom(), 16));
    if (watch !== null) return;
    say('Finding your location…');
    watch = navigator.geolocation.watchPosition(onPosition, err => {
      say(err.code === 1 ? 'Please allow location access in your browser.' : 'Location is not available right now.');
      if (err.code === 1) { navigator.geolocation.clearWatch(watch); watch = null; }
    }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
  }
  $('locate').onclick = locate;
  map.on('dragstart', () => { follow = false; });

  /* Trip */
  function tripText() {
    if (!trip) return;
    const s = Math.floor((Date.now() - trip.start) / 1000);
    $('trip').textContent = `${km(trip.dist)} · ${Math.floor(s / 60)} min ${s % 60} s · top ${Math.round(trip.max)} km/h`;
  }
  let timer = null;
  $('tripBtn').onclick = () => {
    if (timer) {
      tripText(); clearInterval(timer); timer = null; trip.path.remove(); trip = null; $('tripBtn').textContent = '▶ Start trip';
      return;
    }
    locate();
    trip = { start: Date.now(), dist: 0, max: 0, last: me, path: L.polyline(me ? [me] : [], { color: '#2563eb', weight: 5 }).addTo(map) };
    timer = setInterval(tripText, 1000); tripText(); $('tripBtn').textContent = '■ Stop trip';
  };

  /* Measure and tap */
  $('measure').onclick = () => {
    measuring = !measuring; measure = []; line.setLatLngs([]);
    $('measure').setAttribute('aria-pressed', measuring);
    say(measuring ? 'Tap points on the map to measure.' : '');
  };
  map.on('click', e => {
    if (!measuring) return select(e.latlng);
    measure.push(e.latlng); line.setLatLngs(measure);
    let d = 0;
    for (let i = 1; i < measure.length; i++) d += map.distance(measure[i - 1], measure[i]);
    say(`Distance: ${km(d)} (straight lines)`);
  });

  /* Search: only on submit, at most one request a second (Nominatim policy) */
  const cache = new Map();
  let last = 0, busy = false;
  $('searchForm').addEventListener('submit', async e => {
    e.preventDefault();
    const q = $('q').value.trim();
    if (!q || busy) return;
    busy = true;
    try {
      let list = cache.get(q);
      if (!list) {
        await new Promise(r => setTimeout(r, Math.max(0, 1100 - (Date.now() - last))));
        last = Date.now(); say('Searching…');
        const res = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=' + encodeURIComponent(q));
        if (!res.ok) throw new Error();
        list = await res.json(); cache.set(q, list);
      }
      say(list.length ? '' : 'No places found.');
      $('results').innerHTML = list.map((p, i) => `<button type="button" data-i="${i}">${esc(p.display_name)}</button>`).join('');
      $('results').onclick = ev => {
        const b = ev.target.closest('button'); if (!b) return;
        const p = list[+b.dataset.i], ll = L.latLng(+p.lat, +p.lon);
        follow = false; map.setView(ll, 15); select(ll, p.display_name); $('results').innerHTML = '';
      };
    } catch (err) { say(navigator.onLine ? 'Search is busy. Try again shortly.' : 'Search needs internet.'); }
    busy = false;
  });

  addEventListener('offline', () => say('You are offline. GPS and saved places still work.'));
  addEventListener('online', () => say(''));
  drawPlaces();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
