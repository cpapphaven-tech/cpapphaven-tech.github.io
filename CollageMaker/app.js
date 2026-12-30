/* Photo Collage Maker. Everything happens on a canvas in the browser; photos are never uploaded. */
(() => {
  const $ = (id) => document.getElementById(id);
  const MAX = 9;

  // A layout is written as the number of photos in each row ("r") or column ("c")
  const LAYOUTS = {
    1: ['r1'], 2: ['r2', 'r11'], 3: ['r12', 'r21', 'c12', 'c21', 'r3', 'r111'],
    4: ['r22', 'r13', 'r31', 'c13', 'r4', 'r1111'], 5: ['r23', 'r32', 'r122', 'r212', 'c23', 'r14'],
    6: ['r222', 'r33', 'r123', 'r321', 'c222'], 7: ['r232', 'r34', 'r43', 'r133'],
    8: ['r323', 'r44', 'r2222', 'r242'], 9: ['r333', 'r45', 'r234', 'r144']
  };
  const cellsOf = (code) => {
    const counts = [...code.slice(1)].map(Number);
    return counts.flatMap((n, i) => Array.from({ length: n }, (_, j) => {
      const r = { x: j / n, y: i / counts.length, w: 1 / n, h: 1 / counts.length };
      return code[0] === 'r' ? r : { x: r.y, y: r.x, w: r.h, h: r.w };
    }));
  };
  const RATIOS = [['1:1', 1, 1], ['4:5', 4, 5], ['3:4', 3, 4], ['9:16', 9, 16], ['4:3', 4, 3], ['16:9', 16, 9]];
  const COLORS = ['#ffffff', '#000000', '#fde2e4', '#fde68a', '#bbf7d0', '#bae6fd', '#ddd6fe', '#be185d'];
  const POSITIONS = ['Top', 'Middle', 'Bottom'];

  let photos = [], layout = 'r1', ratio = RATIOS[0], bg = '#ffffff', textPos = 'Bottom';
  let selected = -1, swapping = false, replacing = false, exporting = false;

  const canvas = $('canvas'), ctx = canvas.getContext('2d');

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  // Large camera photos are shrunk so that nine of them do not run the phone out of memory
  function loadPhoto(file) {
    return new Promise((resolve) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k));
        c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve({ img: c, zoom: 1, ox: 0, oy: 0, rot: 0, flip: false });
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  async function addFiles(files) {
    const wanted = replacing ? 1 : MAX - photos.length;
    const list = [...files].slice(0, wanted);
    if (files.length > wanted && !replacing) toast(`A collage holds up to ${MAX} photos`);
    const loaded = (await Promise.all(list.map(loadPhoto))).filter(Boolean);
    if (loaded.length < list.length) toast('Some files could not be opened. Try JPG or PNG.');
    if (!loaded.length) return;
    if (replacing && photos[selected]) photos[selected] = loaded[0];
    else { photos.push(...loaded); setCount(); }
    replacing = false;
    update();
  }

  function setCount() {
    if (photos.length && !LAYOUTS[photos.length].includes(layout)) layout = LAYOUTS[photos.length][0];
  }

  // ── Drawing ─────────────────────────────────────
  // Sizes such as the border are set for a 1000px collage and scaled to the real size
  function rects(W, H) {
    const s = Number($('space').value) * Math.min(W, H) / 1000;
    return cellsOf(layout).map((c) => ({
      x: s / 2 + c.x * (W - s) + s / 2, y: s / 2 + c.y * (H - s) + s / 2,
      w: c.w * (W - s) - s, h: c.h * (H - s) - s
    }));
  }

  // How big a photo is drawn in its cell, and how much of it hangs over the edges
  function fit(p, r) {
    const turned = p.rot % 180 !== 0;
    const w = turned ? p.img.height : p.img.width, h = turned ? p.img.width : p.img.height;
    const scale = Math.max(r.w / w, r.h / h) * p.zoom;
    return { scale, overX: w * scale - r.w, overY: h * scale - r.h };
  }

  function draw(g, W, H) {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const radius = Number($('radius').value) * Math.min(W, H) / 1000;
    rects(W, H).forEach((r, i) => {
      const p = photos[i];
      if (!p) return;
      const f = fit(p, r);
      g.save();
      g.beginPath();
      const k = Math.min(radius, r.w / 2, r.h / 2);
      g.moveTo(r.x + k, r.y);
      g.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, k);
      g.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, k);
      g.arcTo(r.x, r.y + r.h, r.x, r.y, k);
      g.arcTo(r.x, r.y, r.x + r.w, r.y, k);
      g.closePath();
      g.clip();
      g.translate(r.x + r.w / 2 + p.ox * f.overX / 2, r.y + r.h / 2 + p.oy * f.overY / 2);
      g.rotate(p.rot * Math.PI / 180);
      // "Mirror" always means left to right on screen, also for a rotated photo
      if (p.flip) g.scale(p.rot % 180 ? 1 : -1, p.rot % 180 ? -1 : 1);
      g.drawImage(p.img, -p.img.width * f.scale / 2, -p.img.height * f.scale / 2, p.img.width * f.scale, p.img.height * f.scale);
      g.restore();
      if (i === selected && !exporting) {
        g.strokeStyle = '#f472b6';
        g.lineWidth = Math.max(3, W / 120);
        g.strokeRect(r.x, r.y, r.w, r.h);
      }
    });

    const text = $('text').value.trim();
    if (!text) return;
    let size = Number($('text-size').value) * Math.min(W, H) / 100;
    g.font = `800 ${size}px system-ui, sans-serif`;
    const wide = g.measureText(text).width;
    if (wide > W * 0.92) { size *= (W * 0.92) / wide; g.font = `800 ${size}px system-ui, sans-serif`; }
    const y = textPos === 'Top' ? size : textPos === 'Middle' ? H / 2 : H - size;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = size / 6;
    g.strokeStyle = 'rgba(0,0,0,.65)';
    g.strokeText(text, W / 2, y);
    g.fillStyle = '#ffffff';
    g.fillText(text, W / 2, y);
  }

  function render() {
    if (!photos.length) return;
    const [, rw, rh] = ratio;
    const maxW = $('stage').clientWidth, maxH = Math.max(200, window.innerHeight * 0.38);
    const w = Math.min(maxW, maxH * rw / rh), h = w * rh / rw, dpr = window.devicePixelRatio || 1;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    draw(ctx, canvas.width, canvas.height);
  }

  // ── Screen ──────────────────────────────────────
  function update() {
    const has = photos.length > 0;
    $('empty').hidden = has;
    $('editor').hidden = !has;
    $('actions').hidden = !has;
    if (selected >= photos.length) selected = -1;
    if (selected < 0) swapping = false;
    $('photo-tools').hidden = selected < 0;
    $('swap').classList.toggle('on', swapping);
    $('swap').disabled = photos.length < 2;
    $('add').disabled = photos.length >= MAX;
    $('hint').textContent = swapping ? 'Now tap the photo to swap with.' : selected < 0 ? 'Tap a photo to edit it. Drag to move it.' : 'Drag to move. Pinch or use the buttons to zoom.';
    if (!has) return;
    $('layouts').innerHTML = LAYOUTS[photos.length].map((code) => `<button type="button" data-layout="${code}" class="${code === layout ? 'on' : ''}" aria-label="Layout ${code}"><svg viewBox="0 0 100 100">${cellsOf(code).map((c) => `<rect x="${c.x * 100 + 3}" y="${c.y * 100 + 3}" width="${c.w * 100 - 6}" height="${c.h * 100 - 6}" rx="4"/>`).join('')}</svg></button>`).join('');
    $('ratios').innerHTML = RATIOS.map((r) => `<button type="button" data-ratio="${r[0]}" class="${r === ratio ? 'on' : ''}">${r[0]}</button>`).join('');
    $('text-pos').innerHTML = POSITIONS.map((p) => `<button type="button" data-pos="${p}" class="${p === textPos ? 'on' : ''}">${p}</button>`).join('');
    render();
  }

  function zoomBy(p, factor) {
    p.zoom = Math.min(5, Math.max(1, p.zoom * factor));
  }
  const clamp = (v) => Math.max(-1, Math.min(1, v));

  // ── Touch and mouse ─────────────────────────────
  const pointers = new Map();
  let start = null, pinch = 0;
  const at = (e) => {
    const b = canvas.getBoundingClientRect();
    return { x: (e.clientX - b.left) * canvas.width / b.width, y: (e.clientY - b.top) * canvas.height / b.height };
  };
  const spread = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };

  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, at(e));
    if (pointers.size === 2) { pinch = spread(); start = null; return; }
    const pt = at(e);
    const i = rects(canvas.width, canvas.height).findIndex((r) => pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h);
    start = { i, x: pt.x, y: pt.y, moved: false };
    if (i >= 0 && !swapping) { selected = i; update(); }
  };
  canvas.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    const pt = at(e);
    pointers.set(e.pointerId, pt);
    if (pointers.size === 2 && photos[selected]) {
      const d = spread();
      if (pinch) zoomBy(photos[selected], d / pinch);
      pinch = d;
      render();
      return;
    }
    if (!start || start.i < 0 || swapping) return;
    const p = photos[start.i], f = fit(p, rects(canvas.width, canvas.height)[start.i]);
    if (f.overX > 1) p.ox = clamp(p.ox + (pt.x - start.x) * 2 / f.overX);
    if (f.overY > 1) p.oy = clamp(p.oy + (pt.y - start.y) * 2 / f.overY);
    start.x = pt.x;
    start.y = pt.y;
    render();
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    pointers.delete(e.pointerId);
    pinch = 0;
    if (swapping && start && start.i >= 0 && e.type === 'pointerup') {
      [photos[selected], photos[start.i]] = [photos[start.i], photos[selected]];
      selected = start.i;
      swapping = false;
      update();
    }
    start = null;
  };

  // ── Buttons ─────────────────────────────────────
  const pick = (replace) => { replacing = replace; $('file').multiple = !replace; $('file').click(); };
  document.querySelector('[data-pick]').onclick = () => pick(false);
  $('add').onclick = () => pick(false);
  $('replace').onclick = () => pick(true);
  $('file').onchange = async (e) => { const files = [...e.target.files]; e.target.value = ''; await addFiles(files); };

  const edit = (fn) => () => { const p = photos[selected]; if (p) { fn(p); render(); } };
  $('zoom-in').onclick = edit((p) => zoomBy(p, 1.2));
  $('zoom-out').onclick = edit((p) => zoomBy(p, 1 / 1.2));
  $('rotate').onclick = edit((p) => { p.rot = (p.rot + 90) % 360; p.ox = p.oy = 0; });
  $('flip').onclick = edit((p) => { p.flip = !p.flip; });
  $('swap').onclick = () => { swapping = !swapping; update(); };
  $('remove').onclick = () => {
    if (selected < 0) return;
    photos.splice(selected, 1);
    selected = -1;
    setCount();
    update();
  };

  document.querySelector('.tabs').onclick = (e) => {
    const b = e.target.closest('[data-panel]');
    if (!b) return;
    document.querySelectorAll('[data-panel]').forEach((x) => x.classList.toggle('on', x === b));
    ['layout', 'style', 'text'].forEach((n) => { $('panel-' + n).hidden = n !== b.dataset.panel; });
  };
  $('layouts').onclick = (e) => { const b = e.target.closest('[data-layout]'); if (b) { layout = b.dataset.layout; update(); } };
  $('ratios').onclick = (e) => { const b = e.target.closest('[data-ratio]'); if (b) { ratio = RATIOS.find((r) => r[0] === b.dataset.ratio); update(); } };
  $('text-pos').onclick = (e) => { const b = e.target.closest('[data-pos]'); if (b) { textPos = b.dataset.pos; update(); } };
  COLORS.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.background = c;
    b.setAttribute('aria-label', 'Background ' + c);
    b.onclick = () => { bg = c; render(); };
    $('colors').insertBefore(b, $('custom-color'));
  });
  $('custom-color').oninput = (e) => { bg = e.target.value; render(); };
  ['space', 'radius', 'text', 'text-size'].forEach((id) => { $(id).oninput = render; });

  // ── Save and share ──────────────────────────────
  const fileName = () => `collage-${new Date().toISOString().slice(0, 10)}.jpg`;
  function makeImage() {
    const [, rw, rh] = ratio, k = 2160 / Math.max(rw, rh);
    const c = document.createElement('canvas');
    c.width = Math.round(rw * k);
    c.height = Math.round(rh * k);
    exporting = true;
    draw(c.getContext('2d'), c.width, c.height);
    exporting = false;
    return new Promise((resolve) => c.toBlob(resolve, 'image/jpeg', 0.92));
  }
  $('save').onclick = async () => {
    const blob = await makeImage();
    if (!blob) { toast('Could not create the picture'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName();
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Collage saved to your downloads');
  };
  try {
    if (navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] })) $('share').hidden = false;
  } catch (e) {}
  $('share').onclick = async () => {
    try {
      const blob = await makeImage();
      await navigator.share({ files: [new File([blob], fileName(), { type: 'image/jpeg' })] });
    } catch (e) {
      if (e.name !== 'AbortError') toast('Sharing did not work. Use Save instead.');
    }
  };

  // Photos are not stored, so warn before an accidental close loses the collage
  addEventListener('beforeunload', (e) => { if (photos.length) { e.preventDefault(); e.returnValue = ''; } });
  addEventListener('resize', render);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  update();
})();
