(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const video = $('video'), view = $('view'), ctx = view.getContext('2d');
  const FILTERS = [
    ['Normal', 'none'], ['Warm', 'sepia(.35) saturate(1.5)'], ['Cool', 'hue-rotate(190deg) saturate(.8) brightness(1.08)'],
    ['B&W', 'grayscale(1) contrast(1.15)'], ['Vintage', 'sepia(.7) contrast(.9) brightness(1.05)'], ['Pop', 'saturate(2.2) contrast(1.15)'],
    ['Dreamy', 'blur(1.5px) brightness(1.15) saturate(1.3)'], ['Night', 'brightness(.8) contrast(1.35) hue-rotate(220deg)'], ['Negative', 'invert(1)']
  ];
  const STICKERS = ['😎', '🥳', '😍', '👑', '🕶️', '🎀', '🐶', '🐱', '❤️', '🔥', '⭐', '🌸', '🎉', '🦋'];
  const FRAMES = ['None', 'Polaroid', 'Hearts', 'Party'];
  const canFilter = 'filter' in CanvasRenderingContext2D.prototype;

  let stream = null, facing = 'user', filter = 0, frame = 0, timer = 0, raf = 0, shot = null, starting = false, counting = null;
  let items = [], strokes = [], history = [], drawing = false, color = '#fffc00', active = null, clip = null;

  const say = t => { $('status').textContent = t; $('status').hidden = !t; };

  /* ── Camera ── */
  function stopCamera() {
    cancelAnimationFrame(raf);
    clearInterval(counting); counting = null; $('count').textContent = '';
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null;
  }
  async function start() {
    if (starting || document.body.classList.contains('editing')) return;
    starting = true; stopCamera(); say('Starting camera…');
    try {
      if (!navigator.mediaDevices) throw new Error();
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      video.srcObject = stream; await video.play();
      say(''); $('open').hidden = true; delete $('open').dataset.first; loop();
    } catch (e) {
      stopCamera(); $('open').hidden = false;
      say(!window.isSecureContext ? 'The camera needs a secure address (https). This page was opened over http.'
        : e && e.name === 'NotAllowedError' ? 'Camera access is blocked. Allow it in your browser settings.' : 'The camera is not available on this device.');
    }
    starting = false;
    if (document.hidden) stopCamera();
  }

  // Draw the video cropped to a 3:4 portrait; the front camera is mirrored
  function paint(target, c) {
    const w = c.width, h = c.height, vw = video.videoWidth, vh = video.videoHeight;
    if (!vw) return;
    const k = Math.max(w / vw, h / vh), sw = w / k, sh = h / k;
    target.save();
    if (facing === 'user') { target.translate(w, 0); target.scale(-1, 1); }
    if (canFilter) target.filter = FILTERS[filter][1];
    target.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h);
    target.restore();
  }
  function loop() {
    paint(ctx, view); decorate(ctx);
    raf = requestAnimationFrame(loop);
  }

  /* ── Decorations ── */
  function decorate(g) {
    const W = view.width, H = view.height;
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineCap = g.lineJoin = 'round'; g.lineWidth = 10;
    for (const s of strokes) {
      g.strokeStyle = g.fillStyle = s.color;
      g.beginPath(); s.points.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y));
      if (s.points.length > 1) g.stroke(); else { g.arc(s.points[0].x, s.points[0].y, 5, 0, 7); g.fill(); }
    }
    for (const it of items) {
      if (it.text) {
        g.font = 'bold 40px system-ui, sans-serif';
        const w = Math.min(g.measureText(it.text).width + 40, W);
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(it.x - w / 2, it.y - 34, w, 68);
        g.fillStyle = '#fff'; g.fillText(it.text, it.x, it.y, W - 30);
      } else { g.font = `${it.size}px serif`; g.fillStyle = '#000'; g.fillText(it.emoji, it.x, it.y); }
    }
    if (FRAMES[frame] === 'Polaroid') {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, W, 30); g.fillRect(0, 0, 30, H); g.fillRect(W - 30, 0, 30, H); g.fillRect(0, H - 110, W, 110);
      g.fillStyle = '#333'; g.font = 'italic 36px Georgia, serif';
      g.fillText(new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), W / 2, H - 55);
    } else if (FRAMES[frame] !== 'None') {
      const set = FRAMES[frame] === 'Hearts' ? ['❤️', '💕'] : ['🎉', '🎈'];
      g.font = '48px serif'; g.fillStyle = '#000';
      for (let i = 0; i < 8; i++) { g.fillText(set[i % 2], 36 + i * (W - 72) / 7, 36); g.fillText(set[(i + 1) % 2], 36 + i * (W - 72) / 7, H - 36); }
    }
    g.restore();
  }
  function redraw() {
    if (!shot) return;
    ctx.clearRect(0, 0, view.width, view.height);
    ctx.drawImage(shot, 0, 0); decorate(ctx);
    clip = null;
  }
  // Prepare the file ahead of time: phones only allow sharing straight from a tap
  function prepare() {
    const work = history.length;
    view.toBlob(b => { if (shot && work === history.length) clip = new File([b], `snapfun-${Date.now()}.jpg`, { type: 'image/jpeg' }); }, 'image/jpeg', 0.92);
  }
  const changed = () => { redraw(); if (shot) prepare(); };

  /* ── Capture ── */
  function snap() {
    shot = document.createElement('canvas'); shot.width = view.width; shot.height = view.height;
    paint(shot.getContext('2d'), shot);
    stopCamera();
    document.body.classList.add('editing');
    changed();
  }
  $('shutter').onclick = () => {
    if (!stream || !video.videoWidth || counting) return;
    if (!timer) return snap();
    let n = timer; $('count').textContent = n;
    counting = setInterval(() => {
      if (--n > 0) { $('count').textContent = n; return; }
      clearInterval(counting); counting = null; $('count').textContent = ''; snap();
    }, 1000);
  };
  $('retake').onclick = () => {
    if (history.length && !confirm('Discard this snap?')) return;
    shot = clip = null; items = []; strokes = []; history = []; drawing = false; setDraw();
    document.body.classList.remove('editing'); start();
  };
  $('flip').onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; start(); };
  $('timer').onclick = () => { timer = timer === 0 ? 3 : timer === 3 ? 10 : 0; $('timer').textContent = timer ? `⏱ ${timer}s` : '⏱ Off'; };
  $('open').onclick = start;

  /* ── Choosing filters, frames, stickers ── */
  const chips = (el, list, on) => { el.innerHTML = list.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === on}">${x}</button>`).join(''); };
  const pickers = () => { chips($('filters'), FILTERS.map(f => f[0]), filter); chips($('frames'), FRAMES, frame); };
  if (!canFilter) $('filters').hidden = true;
  $('filters').onclick = e => { const b = e.target.closest('button'); if (b) { filter = +b.dataset.i; pickers(); } };
  $('frames').onclick = e => { const b = e.target.closest('button'); if (b) { frame = +b.dataset.i; pickers(); changed(); } };
  $('stickers').innerHTML = STICKERS.map(s => `<button type="button">${s}</button>`).join('');
  function add(it) {
    it.x = view.width / 2; it.y = view.height / 2 + (items.length % 5) * 40 - 80;
    items.push(it); history.push(() => items.splice(items.indexOf(it), 1)); changed();
  }
  $('stickers').onclick = e => { const b = e.target.closest('button'); if (b) add({ emoji: b.textContent, size: +$('size').value }); };
  $('text').onclick = () => { const t = prompt('Caption'); if (t && t.trim()) add({ text: t.trim().slice(0, 40) }); };
  const setDraw = () => { $('draw').setAttribute('aria-pressed', drawing); $('color').hidden = !drawing; };
  $('draw').onclick = () => { drawing = !drawing; setDraw(); };
  $('color').oninput = e => { color = e.target.value; };
  $('undo').onclick = () => { const u = history.pop(); if (u) { u(); changed(); } };

  /* ── Drag and draw ── */
  const point = e => { const r = view.getBoundingClientRect(); return { x: (e.clientX - r.left) * view.width / r.width, y: (e.clientY - r.top) * view.height / r.height }; };
  view.addEventListener('pointerdown', e => {
    if (!shot) return;
    const p = point(e); view.setPointerCapture(e.pointerId);
    if (drawing) {
      const s = { color, points: [p] };
      strokes.push(s); history.push(() => strokes.splice(strokes.indexOf(s), 1));
      active = s; redraw(); return;
    }
    const it = [...items].reverse().find(i => Math.abs(i.x - p.x) < (i.text ? 180 : i.size / 2 + 10) && Math.abs(i.y - p.y) < (i.text ? 45 : i.size / 2 + 10));
    if (!it) return;
    const from = { x: it.x, y: it.y };
    history.push(() => Object.assign(it, from));
    active = { item: it, dx: p.x - it.x, dy: p.y - it.y };
  });
  view.addEventListener('pointermove', e => {
    if (!active) return;
    const p = point(e);
    if (active.points) active.points.push(p); else { active.item.x = p.x - active.dx; active.item.y = p.y - active.dy; }
    redraw();
  });
  const release = () => { if (active) { active = null; prepare(); } };
  view.addEventListener('pointerup', release);
  view.addEventListener('pointercancel', release);

  /* ── Save and send ── */
  $('save').onclick = () => {
    if (!clip) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(clip); a.download = clip.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('send').onclick = async () => {
    if (!clip) return;
    if (!navigator.canShare || !navigator.canShare({ files: [clip] })) { alert('Sharing is not supported here. The photo will be saved, so you can send it yourself.'); return $('save').onclick(); }
    try { await navigator.share({ files: [clip] }); } catch (e) {}
  };

  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCamera(); else if (!shot && !$('open').dataset.first) start(); });
  addEventListener('pagehide', stopCamera);
  pickers(); setDraw();
})();
