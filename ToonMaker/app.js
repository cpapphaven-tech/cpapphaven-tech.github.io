/* Toon Maker. The photo is read, changed and saved in the browser; it is never uploaded. */
(() => {
  const $ = (id) => document.getElementById(id);
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  const STYLES = [['cartoon', 'Cartoon'], ['toon3d', '3D cartoon'], ['figure', '3D figure'], ['comic', 'Comic'], ['anime', 'Anime soft'], ['sketch', 'Sketch'], ['pencil', 'Colour pencil'], ['pop', 'Pop art'], ['original', 'Original']];
  const MAX = 1200;   // longest side of the saved picture; larger takes too long on a phone

  let photo = null;          // canvas holding the photo being edited (after any crop)
  let full = null;           // the whole photo, kept so that a crop can be changed or undone
  let area = { x: 0, y: 0, w: 1, h: 1 };   // the crop, as parts of the whole photo
  let pixels = null, cache = {}, toon = null;
  let style = 'cartoon', showOriginal = false, timer = 0, result = null;

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.hidden = true; }, 2800);
  }
  const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const options = (name) => ({ style: name, lines: $('lines').value / 100, colour: $('colour').value / 100, soft: Number($('soft').value) });

  function filtered(source, name, store) {
    if (name === 'original') return source;
    const { width: w, height: h } = source;
    const data = store.data || (store.data = source.getContext('2d').getImageData(0, 0, w, h).data);
    const out = makeCanvas(w, h);
    out.getContext('2d').putImageData(new ImageData(ToonFilters.apply(data, w, h, options(name), store), w, h), 0, 0);
    return out;
  }

  // Puts the figure picture in a toy package. The caption becomes the name on the box.
  function toyBox(source, name) {
    const c = makeCanvas(900, 1200), g = c.getContext('2d');
    const round = (x, y, w, h, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
    const write = (text, y, size, colour, maxWidth = 800) => {
      g.font = `900 ${size}px system-ui, sans-serif`;
      const wide = g.measureText(text).width;
      if (wide > maxWidth) g.font = `900 ${size * maxWidth / wide}px system-ui, sans-serif`;
      g.fillStyle = colour;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, 450, y);
    };
    const card = g.createLinearGradient(0, 0, 900, 1200);
    card.addColorStop(0, '#f97316');
    card.addColorStop(1, '#9f1239');
    g.fillStyle = card;
    g.fillRect(0, 0, 900, 1200);
    g.fillStyle = 'rgba(255,255,255,.08)';
    for (let i = -1200; i < 900; i += 110) { g.beginPath(); g.moveTo(i, 1200); g.lineTo(i + 1200, 0); g.lineTo(i + 1250, 0); g.lineTo(i + 50, 1200); g.fill(); }
    g.fillStyle = '#2a0f08';
    round(385, 22, 130, 34, 17); g.fill();              // hanging hole
    write(name.toUpperCase(), 120, 76, '#fff');
    write('ACTION FIGURE', 185, 34, '#ffe08a');

    // window with the figure; a little more is kept at the top, where faces usually are
    const wx = 55, wy = 235, ww = 590, wh = 860;
    g.save();
    g.shadowColor = 'rgba(0,0,0,.5)';
    g.shadowBlur = 34;
    g.shadowOffsetY = 14;
    g.fillStyle = '#fff6e8';
    round(wx - 12, wy - 12, ww + 24, wh + 24, 42); g.fill();
    g.restore();
    g.save();
    round(wx, wy, ww, wh, 34); g.clip();
    const cover = Math.max(ww / source.width, wh / source.height);
    const whole = Math.min(ww / source.width, wh / source.height);
    const k = Math.min(cover, whole * 1.35);   // a wide photo is not cut down to a thin middle strip
    g.drawImage(source, wx + (ww - source.width * cover) / 2, wy + (wh - source.height * cover) * 0.3, source.width * cover, source.height * cover);
    g.fillStyle = 'rgba(30,10,5,.55)';
    g.fillRect(wx, wy, ww, wh);
    g.drawImage(source, wx + (ww - source.width * k) / 2, wy + (wh - source.height * k) * 0.45, source.width * k, source.height * k);
    const shine = g.createLinearGradient(wx, wy, wx + ww, wy + wh * 0.6);   // clear plastic cover
    shine.addColorStop(0.16, 'rgba(255,255,255,0)');
    shine.addColorStop(0.24, 'rgba(255,255,255,.3)');
    shine.addColorStop(0.3, 'rgba(255,255,255,.04)');
    shine.addColorStop(0.36, 'rgba(255,255,255,.16)');
    shine.addColorStop(0.42, 'rgba(255,255,255,0)');
    g.fillStyle = shine;
    g.fillRect(wx, wy, ww, wh);
    g.restore();

    ['📱', '🎧', '☕', '⭐'].forEach((item, i) => {       // accessories in their own slots
      const y = 235 + i * 218;
      g.fillStyle = 'rgba(255,246,232,.93)';
      round(680, y, 170, 200, 30); g.fill();
      g.font = '92px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#000';
      g.fillText(item, 765, y + 104);
    });
    write('COLLECTOR EDITION  ★  MADE FROM MY PHOTO', 1148, 30, '#fff');
    return c;
  }

  // Draws the finished picture, with the caption on top
  function paint() {
    const boxed = !showOriginal && style === 'figure';
    const source = showOriginal ? photo : boxed && toon ? toyBox(toon, $('caption').value.trim() || 'Super Hero') : toon;
    if (!source) return;
    if (canvas.width !== source.width || canvas.height !== source.height) { canvas.width = source.width; canvas.height = source.height; }
    ctx.drawImage(source, 0, 0);
    const text = $('caption').value.trim();
    if (!text || showOriginal || boxed) return;
    const W = canvas.width, H = canvas.height;
    let size = Math.min(W, H) * 0.085;
    const font = () => { ctx.font = `900 ${size}px system-ui, sans-serif`; };
    font();
    const wide = ctx.measureText(text).width;
    if (wide > W * 0.92) { size *= (W * 0.92) / wide; font(); }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size / 4.5;
    ctx.strokeStyle = '#1a0f0a';
    ctx.strokeText(text, W / 2, H - size);
    ctx.fillStyle = '#fff';
    ctx.fillText(text, W / 2, H - size);
  }

  // The effect takes a moment, so show "Drawing…" first and let the screen update
  function redraw(delay = 30) {
    clearTimeout(timer);
    $('working').hidden = false;
    timer = setTimeout(() => {
      try { toon = filtered(photo, style, cache); }
      catch (e) { toast('This photo is too big for this device. Try a smaller one.'); toon = photo; }
      $('working').hidden = true;
      $('caption').placeholder = style === 'figure' ? 'Name on the toy box' : 'Add a caption (optional)';
      paint();
    }, delay);
  }

  function renderStyles() {
    $('styles').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.style === style));
  }

  // Small example of every style, made from the chosen photo
  function thumbnails() {
    const k = 130 / Math.max(photo.width, photo.height);
    const small = makeCanvas(Math.round(photo.width * k), Math.round(photo.height * k));
    small.getContext('2d').drawImage(photo, 0, 0, small.width, small.height);
    const store = {};
    $('styles').replaceChildren(...STYLES.map(([id, name]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.style = id;
      const view = id === 'figure' ? toyBox(filtered(small, id, store), 'Hero') : filtered(small, id, store);
      const copy = makeCanvas(view.width, view.height);
      copy.getContext('2d').drawImage(view, 0, 0);
      b.append(copy, name);
      return b;
    }));
    renderStyles();
  }

  function setPhoto(next) {
    photo = next;
    cache = {};
    toon = null;
    canvas.width = photo.width;
    canvas.height = photo.height;
    ctx.drawImage(photo, 0, 0);
    $('empty').hidden = true;
    $('editor').hidden = false;
    $('actions').hidden = false;
    thumbnails();
    redraw();
  }

  function load(file) {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const c = makeCanvas(Math.max(1, Math.round(img.naturalWidth * k)), Math.max(1, Math.round(img.naturalHeight * k)));
      const g = c.getContext('2d');
      g.fillStyle = '#fff';          // transparent pictures get a white page
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      $('caption').value = '';
      full = c;
      area = { x: 0, y: 0, w: 1, h: 1 };
      setPhoto(c);
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('This file could not be opened. Try a JPG or PNG photo.'); };
    img.src = url;
  }

  function turn(rotate) {
    const c = rotate ? makeCanvas(full.height, full.width) : makeCanvas(full.width, full.height);
    const g = c.getContext('2d');
    g.translate(c.width / 2, c.height / 2);
    if (rotate) g.rotate(Math.PI / 2); else g.scale(-1, 1);
    g.drawImage(full, -full.width / 2, -full.height / 2);
    full = c;
    area = rotate ? { x: 1 - area.y - area.h, y: area.x, w: area.h, h: area.w } : { ...area, x: 1 - area.x - area.w };
    setPhoto(cropped());
  }

  // ── Crop ────────────────────────────────────────
  const SHAPES = [['Free', 0], ['1:1', 1], ['4:5', 4 / 5], ['3:4', 3 / 4], ['9:16', 9 / 16], ['16:9', 16 / 9]];
  let box = null, shape = 0, drag = null;

  function cropped() {
    const x = Math.round(area.x * full.width), y = Math.round(area.y * full.height);
    const c = makeCanvas(Math.max(1, Math.min(full.width - x, Math.round(area.w * full.width))), Math.max(1, Math.min(full.height - y, Math.round(area.h * full.height))));
    c.getContext('2d').drawImage(full, -x, -y);
    return c;
  }
  function showBox() {
    Object.assign($('crop-box').style, { left: box.x * 100 + '%', top: box.y * 100 + '%', width: box.w * 100 + '%', height: box.h * 100 + '%' });
    $('shapes').innerHTML = SHAPES.map(([n, v]) => `<button type="button" data-shape="${v}" class="${v === shape ? 'on' : ''}">${n}</button>`).join('');
  }
  // largest box of the chosen shape, in the middle
  function fitShape() {
    if (!shape) return;
    const r = shape * full.height / full.width;   // width / height in parts of the photo
    const w = Math.min(1, r), h = w / r;
    box = { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
  }
  function openCrop() {
    box = { ...area };
    shape = 0;
    const view = $('crop-canvas');
    view.width = full.width;
    view.height = full.height;
    view.getContext('2d').drawImage(full, 0, 0);
    $('crop').hidden = false;
    showBox();
  }

  const stage = $('crop-stage');
  const point = (e) => {
    const b = stage.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y: Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)) };
  };
  stage.onpointerdown = (e) => {
    e.preventDefault();
    stage.setPointerCapture(e.pointerId);
    drag = { corner: e.target.dataset.corner || '', start: point(e), from: { ...box } };
  };
  stage.onpointermove = (e) => {
    if (!drag) return;
    const p = point(e), f = drag.from, small = 0.1;
    if (!drag.corner) {
      box.x = Math.min(1 - f.w, Math.max(0, f.x + p.x - drag.start.x));
      box.y = Math.min(1 - f.h, Math.max(0, f.y + p.y - drag.start.y));
    } else {
      const left = drag.corner.includes('w'), top = drag.corner.includes('n');
      const ax = left ? f.x + f.w : f.x, ay = top ? f.y + f.h : f.y;   // the opposite corner stays put
      const roomX = left ? ax : 1 - ax, roomY = top ? ay : 1 - ay;
      let w = Math.min(roomX, Math.max(small, left ? ax - p.x : p.x - ax));
      let h = Math.min(roomY, Math.max(small, top ? ay - p.y : p.y - ay));
      if (shape) {
        const r = shape * full.height / full.width;
        w = Math.min(w, roomY * r);
        h = w / r;
      }
      box = { x: left ? ax - w : ax, y: top ? ay - h : ay, w, h };
    }
    showBox();
  };
  stage.onpointerup = stage.onpointercancel = () => { drag = null; };
  $('shapes').onclick = (e) => {
    const b = e.target.closest('[data-shape]');
    if (!b) return;
    shape = Number(b.dataset.shape);
    fitShape();
    showBox();
  };
  $('crop-open').onclick = openCrop;
  $('crop-cancel').onclick = () => { $('crop').hidden = true; };
  $('crop-reset').onclick = () => { shape = 0; box = { x: 0, y: 0, w: 1, h: 1 }; showBox(); };
  $('crop-apply').onclick = () => {
    area = { ...box };
    $('crop').hidden = true;
    setPhoto(cropped());
  };

  document.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => $('file').click(); });
  $('file').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) load(f); };
  $('styles').onclick = (e) => {
    const b = e.target.closest('[data-style]');
    if (!b) return;
    style = b.dataset.style;
    renderStyles();
    redraw();
  };
  ['lines', 'colour', 'soft'].forEach((id) => { $(id).onchange = () => redraw(); });
  $('caption').oninput = paint;
  $('rotate').onclick = () => turn(true);
  $('flip').onclick = () => turn(false);

  const compare = $('compare');
  const hold = (on) => { showOriginal = on; paint(); };
  compare.onpointerdown = (e) => { compare.setPointerCapture(e.pointerId); hold(true); };
  compare.onpointerup = compare.onpointercancel = () => hold(false);
  compare.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') hold(true); };
  compare.onkeyup = () => hold(false);
  compare.oncontextmenu = (e) => e.preventDefault();

  // ── Preview, then save or share ─────────────────
  $('save').onclick = () => {
    if (!toon || !$('working').hidden) { toast('Still drawing, one moment'); return; }
    hold(false);
    canvas.toBlob((blob) => {
      if (!blob) { toast('Could not create the picture'); return; }
      const name = `toon-${new Date().toISOString().slice(0, 10)}.jpg`;
      if (result) URL.revokeObjectURL(result);
      result = URL.createObjectURL(blob);
      $('result').src = result;
      $('download').href = result;
      $('download').download = name;
      $('info').textContent = `JPG · ${canvas.width}×${canvas.height} · ${(blob.size / 1024).toFixed(0)} KB`;
      const file = new File([blob], name, { type: 'image/jpeg' });
      let shareable = false;
      try { shareable = !!navigator.canShare?.({ files: [file] }); } catch (e) {}
      $('share').hidden = !shareable;
      $('share').onclick = () => navigator.share({ files: [file] }).catch((e) => { if (e.name !== 'AbortError') toast('Sharing did not work. Use Download.'); });
      $('preview').hidden = false;
    }, 'image/jpeg', 0.92);
  };
  $('close').onclick = () => { $('preview').hidden = true; };

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
