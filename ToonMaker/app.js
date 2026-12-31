/* Toon Maker. The photo is read, changed and saved in the browser; it is never uploaded. */
(() => {
  const $ = (id) => document.getElementById(id);
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  const STYLES = [['pencil', 'Colour pencil'], ['sketch', 'Sketch'], ['anime', 'Anime soft'], ['vivid', 'Vivid'], ['mono', 'Black & white'], ['vintage', 'Vintage'], ['original', 'Original']];
  const MAX = 1200;   // longest side of the saved picture; larger takes too long on a phone

  let photo = null;          // canvas holding the photo being edited (after any crop)
  let full = null;           // the whole photo, kept so that a crop can be changed or undone
  let area = { x: 0, y: 0, w: 1, h: 1 };   // the crop, as parts of the whole photo
  let pixels = null, cache = {}, toon = null;
  let style = 'pencil', showOriginal = false, timer = 0, result = null;

  function toast(msg, ms = 2800) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.hidden = true; }, ms);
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

  // Draws the finished picture, with the caption on top
  function paint() {
    const source = showOriginal ? photo : toon;
    if (!source) return;
    if (canvas.width !== source.width || canvas.height !== source.height) { canvas.width = source.width; canvas.height = source.height; }
    ctx.drawImage(source, 0, 0);
    const text = $('caption').value.trim();
    if (!text || showOriginal) return;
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
      paint();
    }, delay);
  }

  // Only the sliders that change the chosen style are switched on
  function sliders() {
    const photoStyle = ['vivid', 'mono', 'vintage'].includes(style), plain = style === 'original';
    $('lines-name').textContent = photoStyle ? 'Detail' : 'Lines';
    $('lines').disabled = plain;
    $('colour').disabled = plain || style === 'sketch' || style === 'mono';
    $('soft').disabled = plain || photoStyle;
  }

  function renderStyles() {
    sliders();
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
      const view = filtered(small, id, store);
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

  // A new picture, from a file or from the camera
  function start(c) {
    $('caption').value = '';
    full = c;
    area = { x: 0, y: 0, w: 1, h: 1 };
    setPhoto(c);
  }

  // What the file really is, read from its first bytes (names and types are often wrong or missing)
  async function kindOf(file) {
    const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
    const text = String.fromCharCode(...head);
    if (text.slice(4, 8) === 'ftyp' && /hei[cxms]|hev[cxms]|mif1|msf1/.test(text.slice(8)) && !text.slice(8).includes('avi')) return 'heic';
    return '';
  }

  const decode = (blob) => new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(blob);
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('cannot decode')); };
    img.src = url;
  });

  // Only Safari opens HEIC by itself. Other browsers get a converter, fetched the first time it is needed.
  let converter = null;
  function heicConverter() {
    return converter || (converter = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'heic-to.js';
      script.onload = () => resolve(window.HeicTo);
      script.onerror = () => { script.remove(); converter = null; reject(new Error('no converter')); };
      document.head.append(script);
    }));
  }

  async function load(file) {
    let img = null, kind = '';
    try { img = await decode(file); } catch (e) { kind = await kindOf(file).catch(() => ''); }
    if (!img && kind === 'heic') {
      toast('Opening HEIC photo…', 30000);
      try {
        const HeicTo = await heicConverter();
        img = await decode(await HeicTo({ blob: file, type: 'image/jpeg', quality: 0.92 }));
        $('toast').hidden = true;
      } catch (e) {
        toast(converter ? 'This HEIC photo could not be opened. Please save it as JPG and try again.' : 'Connect to the internet once to open HEIC photos.', 6000);
        return;
      }
    }
    if (!img) {
      $('bad-name').textContent = file.name || 'This file';
      $('formats').hidden = false;
      return;
    }
    const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const c = makeCanvas(Math.max(1, Math.round(img.naturalWidth * k)), Math.max(1, Math.round(img.naturalHeight * k)));
    const g = c.getContext('2d');
    g.fillStyle = '#fff';          // transparent pictures get a white page
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    start(c);
  }

  $('formats-close').onclick = () => { $('formats').hidden = true; };
  $('formats-pick').onclick = () => { $('formats').hidden = true; $('file').click(); };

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

  // ── Camera ──────────────────────────────────────
  const video = $('video');
  let stream = null, facing = 'user', asking = 0;

  function stopCamera() {
    asking++;                       // ignores a camera that is still starting
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    video.srcObject = null;
    $('camera').hidden = true;
  }

  // The phone's own camera app, used when the in-page camera is not available
  const phoneCamera = () => { stopCamera(); $('camera-file').click(); };

  async function openCamera() {
    if (!navigator.mediaDevices?.getUserMedia) { phoneCamera(); return; }
    stopCamera();
    const mine = asking;
    $('camera').hidden = false;
    $('shoot').disabled = true;
    $('camera-note').textContent = 'Starting the camera… allow access if your browser asks.';
    try {
      const next = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1600 }, height: { ideal: 1200 } }, audio: false });
      if (mine !== asking) { next.getTracks().forEach((t) => t.stop()); return; }
      stream = next;
      video.srcObject = stream;
      await video.play();
      video.classList.toggle('mirrored', facing === 'user');
      $('shoot').disabled = false;
      $('camera-note').textContent = '';
    } catch (e) {
      if (mine !== asking) return;
      $('camera-note').textContent = e.name === 'NotAllowedError'
        ? 'Camera access is blocked. Allow it in your browser settings, or use your phone’s camera app below.'
        : 'The camera could not be started here. Use your phone’s camera app below.';
    }
  }

  function shoot() {
    const w = video.videoWidth, h = video.videoHeight;
    if (!w || !h) { toast('The camera is not ready yet'); return; }
    const k = Math.min(1, MAX / Math.max(w, h));
    const c = makeCanvas(Math.round(w * k), Math.round(h * k));
    const g = c.getContext('2d');
    if (facing === 'user') { g.translate(c.width, 0); g.scale(-1, 1); }   // same way round as the screen showed it
    g.drawImage(video, 0, 0, c.width, c.height);
    stopCamera();
    start(c);
  }

  document.querySelectorAll('[data-camera]').forEach((b) => { b.onclick = openCamera; });
  $('shoot').onclick = shoot;
  $('switch-camera').onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; openCamera(); };
  $('phone-camera').onclick = phoneCamera;
  $('camera-close').onclick = stopCamera;
  $('camera-file').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) load(f); };
  // Never leave the camera running in the background
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCamera(); });
  addEventListener('pagehide', stopCamera);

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
