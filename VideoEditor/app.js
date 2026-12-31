/* Video Editor. Clips are drawn on a canvas and recorded in the browser; nothing is uploaded. */
(() => {
  const $ = (id) => document.getElementById(id);
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  const RATIOS = ['Original', '9:16', '1:1', '4:5', '16:9'];
  const SPEEDS = [0.5, 1, 1.5, 2];
  const FILTERS = [['None', 'none'], ['Bright', 'brightness(1.18) saturate(1.1)'], ['Vivid', 'saturate(1.6) contrast(1.1)'], ['Warm', 'sepia(.3) saturate(1.3)'], ['Cool', 'hue-rotate(15deg) saturate(1.1)'], ['B&W', 'grayscale(1)'], ['Vintage', 'sepia(.6) contrast(.95)']];
  const hasFilter = typeof ctx.filter === 'string';
  const STICKERS = ['❤️', '🎉', '🎂', '⭐', '🔥', '😂', '😍', '👍', '✈️', '🌸'];
  const tiny = document.createElement('canvas');   // used to make the blurred background

  let clips = [], selected = 0, ratio = 'Original', fill = false, filter = 'none', textPos = 'Bottom';
  let music = null;              // { el, name, gain }
  let back = 'Black', fade = false;
  const sticker = { emoji: '', x: 0.75, y: 0.22 };
  let time = 0, playing = false, current = -1, ticket = 0, lastStamp = 0;
  let recorder = null, result = null, wakeLock = null;
  let audio = null, speakers = null, recording = null;

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.hidden = true; }, 3200);
  }
  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const lengthOf = (c) => (c.out - c.in) / c.speed;
  const total = () => clips.reduce((sum, c) => sum + lengthOf(c), 0);
  const startOf = (i) => clips.slice(0, i).reduce((sum, c) => sum + lengthOf(c), 0);
  const indexAt = (t) => {
    let end = 0;
    for (let i = 0; i < clips.length; i++) { end += lengthOf(clips[i]); if (t < end - 0.001) return i; }
    return clips.length - 1;
  };

  // ── Sound: everything goes through one mixer so that it can also be recorded ──
  function mixer() {
    if (!audio) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audio = new Ctx();
      speakers = audio.destination;
      recording = audio.createMediaStreamDestination();
      // A silent tone keeps the sound track running, so photos and silent clips keep their full length
      const tone = audio.createOscillator(), hush = audio.createGain();
      hush.gain.value = 0.0001;
      tone.connect(hush).connect(recording);
      tone.start();
      clips.forEach(wire);
      if (music) wire(music);
    }
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }
  function wire(item) {
    if (!audio || item.gain || item.kind === 'image') return;
    item.gain = audio.createGain();
    audio.createMediaElementSource(item.el).connect(item.gain);
    item.gain.connect(speakers);
    item.gain.connect(recording);
    item.gain.gain.value = item.volume;
  }
  function setVolume(item, v) {
    item.volume = v;
    if (item.gain) item.gain.gain.value = v;
    else item.el.volume = v;
  }

  // ── Loading files ───────────────────────────────
  const waitFor = (el, event, ms = 8000) => new Promise((resolve) => {
    const done = () => { clearTimeout(timer); el.removeEventListener(event, done); el.removeEventListener('error', done); resolve(); };
    const timer = setTimeout(done, ms);
    el.addEventListener(event, done);
    el.addEventListener('error', done);
  });

  function makeVideo(url) {
    const v = document.createElement('video');
    v.playsInline = true;
    v.preload = 'auto';
    v.src = url;
    $('media').appendChild(v);
    return v;
  }

  async function seekTo(el, t) {
    if (Math.abs(el.currentTime - t) < 0.02 && el.readyState >= 2) return;
    const seeked = waitFor(el, 'seeked', 4000);
    el.currentTime = t;
    await seeked;
  }

  function thumbnail(source, w, h) {
    const c = document.createElement('canvas');
    c.width = 144;
    c.height = 84;
    const k = Math.max(144 / w, 84 / h);
    c.getContext('2d').drawImage(source, (144 - w * k) / 2, (84 - h * k) / 2, w * k, h * k);
    return c.toDataURL('image/jpeg', 0.7);
  }

  async function loadClip(file) {
    const url = URL.createObjectURL(file);
    const base = { url, speed: 1, rot: 0, flip: false, volume: 1, name: file.name };
    if (file.type.startsWith('image/')) {
      const img = new Image();
      img.src = url;
      try { await img.decode(); } catch (e) { return null; }
      return { ...base, kind: 'image', el: img, w: img.naturalWidth, h: img.naturalHeight, dur: 15, in: 0, out: 3, thumb: thumbnail(img, img.naturalWidth, img.naturalHeight) };
    }
    const v = makeVideo(url);
    await waitFor(v, 'loadedmetadata');
    if (v.duration === Infinity) { // recordings without a stored length report it only after a far seek
      v.currentTime = 1e7;
      await waitFor(v, 'durationchange');
    }
    if (!v.videoWidth || !Number.isFinite(v.duration) || !v.duration) { v.remove(); return null; }
    await seekTo(v, Math.min(0.1, v.duration / 2));
    return { ...base, kind: 'video', el: v, w: v.videoWidth, h: v.videoHeight, dur: v.duration, in: 0, out: v.duration, thumb: thumbnail(v, v.videoWidth, v.videoHeight) };
  }

  async function addFiles(files) {
    if (!files.length) return;
    pause();
    toast('Opening…');
    let failed = 0;
    for (const file of files) {
      const c = await loadClip(file);
      if (c) { clips.push(c); wire(c); } else failed++;
    }
    $('toast').hidden = true;
    if (failed) toast(`${failed} file(s) could not be opened. Try MP4, WebM, JPG or PNG.`);
    update();
    show(time);
  }

  // ── Drawing ─────────────────────────────────────
  function sizeCanvas() {
    let w, h;
    if (ratio === 'Original') {
      const c = clips[0];
      if (!c) return;
      [w, h] = c.rot % 180 ? [c.h, c.w] : [c.w, c.h];
    } else [w, h] = ratio.split(':').map(Number);
    let k = 720 / Math.min(w, h);
    if (Math.max(w, h) * k > 1280) k = 1280 / Math.max(w, h);
    // video encoders need even numbers
    const cw = Math.round(w * k / 2) * 2, ch = Math.round(h * k / 2) * 2;
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  }

  let beat = 0;
  function draw() {
    paint();
    if (recorder) { // the recorder skips a picture that has not changed, so change one corner dot each frame
      ctx.fillStyle = (beat = 1 - beat) ? 'rgba(0,0,0,.02)' : 'rgba(255,255,255,.02)';
      ctx.fillRect(0, 0, 2, 2);
    }
    if (!$('preview').hidden) mirror();
  }
  function mirror() {
    const view = $('preview-canvas');
    if (view.width !== canvas.width || view.height !== canvas.height) { view.width = canvas.width; view.height = canvas.height; }
    view.getContext('2d').drawImage(canvas, 0, 0);
  }

  function paint() {
    const i = current < 0 || current >= clips.length ? indexAt(time) : current;
    const c = clips[i];
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = back === 'White' ? '#fff' : '#000';
    ctx.fillRect(0, 0, W, H);
    if (!c) return;
    const turned = c.rot % 180 !== 0;
    const w = turned ? c.h : c.w, h = turned ? c.w : c.h;
    const k = (fill ? Math.max : Math.min)(W / w, H / h);
    if (back === 'Blur' && !fill) { // shrinking the picture and stretching it back blurs it, on any browser
      tiny.width = Math.max(2, Math.round(W / 40));
      tiny.height = Math.max(2, Math.round(H / 40));
      const t = tiny.getContext('2d'), cover = Math.max(tiny.width / w, tiny.height / h);
      t.translate(tiny.width / 2, tiny.height / 2);
      if (c.flip) t.scale(-1, 1);
      t.rotate(c.rot * Math.PI / 180);
      t.drawImage(c.el, -c.w * cover / 2, -c.h * cover / 2, c.w * cover, c.h * cover);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(tiny, 0, 0, W, H);
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.fillRect(0, 0, W, H);
    }
    ctx.save();
    if (hasFilter) ctx.filter = filter;
    ctx.translate(W / 2, H / 2);
    if (c.flip) ctx.scale(-1, 1);
    ctx.rotate(c.rot * Math.PI / 180);
    ctx.drawImage(c.el, -c.w * k / 2, -c.h * k / 2, c.w * k, c.h * k);
    ctx.restore();

    if (fade && playing) { // dip to black at joins while playing or saving; still frames stay clear
      const into = time - startOf(i), left = startOf(i) + lengthOf(c) - time;
      const seen = Math.min(1, i > 0 ? into / 0.4 : 1, i < clips.length - 1 ? left / 0.4 : 1);
      ctx.fillStyle = `rgba(0,0,0,${1 - Math.max(0, seen)})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (sticker.emoji) {
      ctx.font = `${Number($('sticker-size').value) * Math.min(W, H) / 100}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(sticker.emoji, sticker.x * W, sticker.y * H);
    }

    const text = $('text').value.trim();
    if (!text) return;
    let size = Number($('text-size').value) * Math.min(W, H) / 100;
    const font = () => { ctx.font = `800 ${size}px system-ui, sans-serif`; };
    font();
    const wide = ctx.measureText(text).width;
    if (wide > W * 0.92) { size *= W * 0.92 / wide; font(); }
    const y = textPos === 'Top' ? size * 1.3 : textPos === 'Middle' ? H / 2 : H - size * 1.3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size / 6;
    ctx.strokeStyle = 'rgba(0,0,0,.7)';
    ctx.strokeText(text, W / 2, y);
    ctx.fillStyle = '#fff';
    ctx.fillText(text, W / 2, y);
  }

  function showTime() {
    $('seek').max = total() || 1;
    $('seek').value = time;
    $('time').textContent = `${clock(time)} / ${clock(total())}`;
  }

  // Show a still frame at position t
  async function show(t) {
    if (!clips.length) return;
    const mine = ++ticket;
    time = Math.max(0, Math.min(t, total()));
    const i = indexAt(time), c = clips[i];
    current = i;
    showTime();
    if (c.kind === 'video') await seekTo(c.el, Math.min(c.out - 0.03, c.in + (time - startOf(i)) * c.speed));
    if (mine === ticket) draw();
  }

  // ── Playing ─────────────────────────────────────
  function quiet() {
    clips.forEach((c) => { if (c.kind === 'video') c.el.pause(); });
    music?.el.pause();
  }
  function pause() {
    ticket++;
    playing = false;
    quiet();
    $('play').textContent = '▶';
    $('preview-play').textContent = '▶ Play again';
  }

  async function startClip(i, offset) {
    const mine = ticket;
    const c = clips[i];
    current = i;
    clips.forEach((x, n) => { if (n !== i && x.kind === 'video') x.el.pause(); });
    if (recorder?.state === 'recording') { recorder.pause(); music?.el.pause(); } // no frozen frames while the next clip loads
    if (c.kind === 'video') {
      await seekTo(c.el, Math.min(c.out - 0.03, c.in + offset * c.speed));
      if (mine !== ticket) return false;
      c.el.playbackRate = c.speed;
      try { await c.el.play(); } catch (e) { return false; }
      if (mine !== ticket) { c.el.pause(); return false; }
    }
    if (recorder?.state === 'paused') recorder.resume();
    startMusic();
    return true;
  }

  function startMusic() {
    if (!music || !music.el.duration) return;
    const want = time % music.el.duration; // music repeats if the video is longer
    if (Math.abs(music.el.currentTime - want) > 0.4) music.el.currentTime = want;
    if (music.el.paused) music.el.play().catch(() => {});
  }

  async function play() {
    if (!clips.length) return;
    mixer();
    if (time >= total() - 0.05) time = 0;
    pause();
    playing = true;
    $('play').textContent = '❚❚';
    $('preview-play').textContent = '❚❚ Pause';
    const i = indexAt(time), mine = ticket;
    if (!(await startClip(i, time - startOf(i)))) {
      if (mine === ticket) { stopExport('Could not play this clip'); pause(); }
      return;
    }
    lastStamp = performance.now();
    nextFrame(mine);
  }

  // Each run of play has its own number, so an older frame loop stops by itself
  const nextFrame = (mine) => requestAnimationFrame((stamp) => tick(stamp, mine));
  async function tick(stamp, mine) {
    if (!playing || mine !== ticket) return;
    const c = clips[current], start = startOf(current), end = start + lengthOf(c);
    if (c.kind === 'video') time = start + Math.max(0, c.el.currentTime - c.in) / c.speed;
    else time += Math.max(0, stamp - lastStamp) / 1000;
    lastStamp = stamp;
    if (time >= end - 0.02 || (c.kind === 'video' && c.el.ended)) {
      if (current >= clips.length - 1) {
        time = total();
        showTime();
        pause();
        if (!$('preview').hidden) showPreviewTime();
        if (recorder && recorder.state !== 'inactive') recorder.stop();
        return;
      }
      time = end;
      const ok = await startClip(current + 1, 0);
      if (mine !== ticket) return;
      if (!ok) { stopExport('Could not play a clip'); pause(); return; }
      selected = current;
      renderClips();
      lastStamp = performance.now();
    }
    draw();
    showTime();
    if (recorder) $('progress').value = time / total();
    if (!$('preview').hidden) showPreviewTime();
    nextFrame(mine);
  }

  // ── Screen ──────────────────────────────────────
  const chip = (name, value, on) => `<button type="button" data-${name}="${value}" class="${on ? 'on' : ''}">${value}</button>`;

  function renderClips() {
    $('clips').innerHTML = clips.map((c, i) => `<button type="button" data-clip="${i}" class="${i === selected ? 'on' : ''}" aria-label="Clip ${i + 1}"><img src="${c.thumb}" alt="">${i + 1} · ${lengthOf(c).toFixed(1)}s</button>`).join('');
  }

  function renderClipControls() {
    const c = clips[selected];
    const video = c.kind === 'video';
    $('trim-video').hidden = !video;
    $('trim-photo').hidden = video;
    $('speed-box').hidden = !video;
    $('speed-photo').hidden = video;
    if (video) {
      $('in').max = $('out').max = c.dur;
      $('in').value = c.in;
      $('out').value = c.out;
      $('in-out').textContent = c.in.toFixed(1) + 's';
      $('out-out').textContent = c.out.toFixed(1) + 's';
      $('volume').value = c.volume;
      $('volume-out').textContent = Math.round(c.volume * 100) + '%';
      $('speeds').innerHTML = SPEEDS.map((s) => `<button type="button" data-speed="${s}" class="${s === c.speed ? 'on' : ''}">${s}x</button>`).join('');
    } else {
      $('length').value = c.out;
      $('length-out').textContent = c.out + 's';
    }
  }

  function update() {
    const has = clips.length > 0;
    $('empty').hidden = has;
    $('editor').hidden = !has;
    $('actions').hidden = !has;
    if (!has) { time = 0; current = -1; return; }
    selected = Math.max(0, Math.min(selected, clips.length - 1));
    sizeCanvas();
    renderClips();
    renderClipControls();
    $('ratios').innerHTML = RATIOS.map((r) => chip('ratio', r, r === ratio)).join('');
    $('fits').innerHTML = `<button type="button" data-fill="0" class="${fill ? '' : 'on'}">Fit whole picture</button><button type="button" data-fill="1" class="${fill ? 'on' : ''}">Fill and crop</button>`;
    $('filters').innerHTML = hasFilter ? FILTERS.map(([n, v]) => `<button type="button" data-filter="${v}" class="${v === filter ? 'on' : ''}">${n}</button>`).join('') : '';
    $('no-filter').hidden = hasFilter;
    $('backs').innerHTML = ['Black', 'White', 'Blur'].map((b) => chip('back', b, b === back)).join('');
    $('fade').classList.toggle('on', fade);
    $('fade').setAttribute('aria-pressed', fade);
    $('stickers').innerHTML = ['', ...STICKERS].map((s) => `<button type="button" data-sticker="${s}" class="${s === sticker.emoji ? 'on' : ''}" aria-label="${s || 'No sticker'}">${s || '✕'}</button>`).join('');
    canvas.style.touchAction = sticker.emoji ? 'none' : '';
    $('positions').innerHTML = ['Top', 'Middle', 'Bottom'].map((p) => chip('pos', p, p === textPos)).join('');
    $('left').disabled = selected === 0;
    $('right').disabled = selected === clips.length - 1;
    showTime();
  }

  // After an edit: refresh the screen and show the selected clip
  function changed(at = startOf(selected)) {
    pause();
    update();
    if (clips.length) show(at);
  }

  function dropClip(c) {
    if (c.kind === 'video') { c.el.pause(); c.el.remove(); c.gain?.disconnect(); }
    if (!clips.some((x) => x.url === c.url)) URL.revokeObjectURL(c.url);
  }

  async function split() {
    pause();
    const i = indexAt(time), c = clips[i];
    const at = c.in + (time - startOf(i)) * c.speed;
    if (at - c.in < 0.3 || c.out - at < 0.3) { toast('Move the slider to the place where you want to cut'); return; }
    const second = { ...c, in: at, gain: null };
    if (c.kind === 'video') {
      second.el = makeVideo(c.url);
      await waitFor(second.el, 'loadedmetadata');
      wire(second);
      if (!second.gain) second.el.volume = c.volume;
    } else { second.in = 0; second.out = c.out - at; }
    c.out = c.kind === 'video' ? at : at - c.in;
    clips.splice(i + 1, 0, second);
    selected = i + 1;
    changed();
  }

  // ── Events ──────────────────────────────────────
  const pick = () => $('file').click();
  document.querySelector('[data-pick]').onclick = pick;
  $('add').onclick = pick;
  $('file').onchange = async (e) => { const files = [...e.target.files]; e.target.value = ''; await addFiles(files); };
  $('play').onclick = () => (playing ? pause() : play());
  $('seek').oninput = (e) => {
    pause();
    show(Number(e.target.value));
    const i = indexAt(time);
    if (i !== selected) { selected = i; update(); }
  };
  $('clips').onclick = (e) => { const b = e.target.closest('[data-clip]'); if (b) { selected = Number(b.dataset.clip); changed(); } };
  $('split').onclick = split;
  const move = (d) => () => {
    const j = selected + d;
    if (j < 0 || j >= clips.length) return;
    [clips[selected], clips[j]] = [clips[j], clips[selected]];
    selected = j;
    changed();
  };
  $('left').onclick = move(-1);
  $('right').onclick = move(1);
  $('remove').onclick = () => {
    pause();
    const [c] = clips.splice(selected, 1);
    dropClip(c);
    changed();
  };

  $('in').oninput = (e) => {
    const c = clips[selected];
    c.in = Math.min(Number(e.target.value), c.out - 0.3);
    changed();
  };
  $('out').oninput = (e) => {
    const c = clips[selected];
    c.out = Math.max(Number(e.target.value), c.in + 0.3);
    changed(startOf(selected) + lengthOf(c) - 0.04);
  };
  $('length').oninput = (e) => { clips[selected].out = Number(e.target.value); changed(); };
  $('speeds').onclick = (e) => { const b = e.target.closest('[data-speed]'); if (b) { clips[selected].speed = Number(b.dataset.speed); changed(); } };
  $('volume').oninput = (e) => { setVolume(clips[selected], Number(e.target.value)); $('volume-out').textContent = Math.round(e.target.value * 100) + '%'; };

  $('ratios').onclick = (e) => { const b = e.target.closest('[data-ratio]'); if (b) { ratio = b.dataset.ratio; update(); draw(); } };
  $('fits').onclick = (e) => { const b = e.target.closest('[data-fill]'); if (b) { fill = b.dataset.fill === '1'; update(); draw(); } };
  $('filters').onclick = (e) => { const b = e.target.closest('[data-filter]'); if (b) { filter = b.dataset.filter; update(); draw(); } };
  $('positions').onclick = (e) => { const b = e.target.closest('[data-pos]'); if (b) { textPos = b.dataset.pos; update(); draw(); } };
  $('rotate').onclick = () => { clips[selected].rot = (clips[selected].rot + 90) % 360; changed(); };
  $('flip').onclick = () => { clips[selected].flip = !clips[selected].flip; changed(); };
  $('text').oninput = $('text-size').oninput = $('sticker-size').oninput = () => draw();
  $('backs').onclick = (e) => { const b = e.target.closest('[data-back]'); if (b) { back = b.dataset.back; update(); draw(); } };
  $('fade').onclick = () => { fade = !fade; update(); draw(); };
  $('stickers').onclick = (e) => { const b = e.target.closest('[data-sticker]'); if (b) { sticker.emoji = b.dataset.sticker; update(); draw(); } };
  const moveSticker = (e) => {
    if (!sticker.emoji || recorder) return;
    const box = canvas.getBoundingClientRect();
    sticker.x = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    sticker.y = Math.min(1, Math.max(0, (e.clientY - box.top) / box.height));
    draw();
  };
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); moveSticker(e); };
  canvas.onpointermove = (e) => { if (canvas.hasPointerCapture(e.pointerId)) moveSticker(e); };

  document.querySelector('.tabs').onclick = (e) => {
    const b = e.target.closest('[data-panel]');
    if (!b) return;
    document.querySelectorAll('[data-panel]').forEach((x) => x.classList.toggle('on', x === b));
    ['trim', 'speed', 'shape', 'filter', 'text', 'sticker', 'music'].forEach((n) => { $('panel-' + n).hidden = n !== b.dataset.panel; });
  };

  function removeMusic() {
    if (!music) return;
    music.el.pause();
    music.el.remove();
    music.gain?.disconnect();
    URL.revokeObjectURL(music.url);
    music = null;
    $('music-remove').hidden = true;
    $('music-name').textContent = 'No music added. Use only music you are allowed to use.';
  }
  $('music-pick').onclick = () => $('music-file').click();
  $('music-remove').onclick = removeMusic;
  $('music-volume').oninput = (e) => { if (music) setVolume(music, Number(e.target.value)); };
  $('music-file').onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    pause();
    const url = URL.createObjectURL(file), el = document.createElement('audio');
    el.preload = 'auto';
    el.src = url;
    await waitFor(el, 'loadedmetadata');
    if (!el.duration) { toast('This music file could not be opened'); return; }
    removeMusic();
    $('media').appendChild(el);
    music = { el, url, volume: Number($('music-volume').value) };
    wire(music);
    if (!music.gain) el.volume = music.volume;
    $('music-remove').hidden = false;
    $('music-name').textContent = '🎵 ' + file.name;
  };

  // ── Saving the video ────────────────────────────
  // MP4 only where the browser can make a widely playable one (H.264 + AAC), else WebM
  const TYPES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
  const canRecord = !!(window.MediaRecorder && canvas.captureStream);

  const showPreviewTime = () => { $('preview-time').textContent = `${clock(time)} / ${clock(total())}`; };

  // "Save video" first plays the whole edit, so that it can be checked before it is saved
  function openPreview() {
    if (!canRecord) { toast('This browser cannot save videos. Please try a recent Chrome or Safari.'); return; }
    pause();
    const photos = clips.filter((c) => c.kind === 'image').length, videos = clips.length - photos;
    const parts = [`Length ${total().toFixed(1)} seconds`, videos && `${videos} video clip${videos > 1 ? 's' : ''}`, photos && `${photos} photo${photos > 1 ? 's' : ''}`,
      `${canvas.width}×${canvas.height}`, music ? 'with music' : 'no music added'];
    $('preview-info').textContent = parts.filter(Boolean).join(' · ');
    $('preview').hidden = false;
    time = 0;
    showPreviewTime();
    play();
  }
  function closePreview() {
    pause();
    $('preview').hidden = true;
    show(0);
  }

  async function startExport() {
    pause();
    $('preview').hidden = true;
    pause();
    mixer();
    const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
    $('busy').hidden = false;
    $('working').hidden = false;
    $('done').hidden = true;
    $('progress').value = 0;
    try { wakeLock = await navigator.wakeLock?.request('screen'); } catch (e) {}
    time = 0;
    await show(0);
    const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...(recording ? recording.stream.getAudioTracks() : [])]);
    const parts = [];
    let rec;
    try {
      rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5000000 });
    } catch (e) { stopExport('This browser cannot save this video'); return; }
    recorder = rec;
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    rec.onstop = () => {
      stream.getVideoTracks().forEach((t) => t.stop());
      if (recorder !== rec) return; // cancelled
      recorder = null;
      finish(new Blob(parts, { type: rec.mimeType || type }));
    };
    rec.onerror = () => stopExport('Saving failed. Try a shorter video.');
    rec.start(1000);
    rec.pause(); // resumes when the first clip is really playing
    await play();
  }

  function stopExport(message) {
    if (!recorder && $('busy').hidden) return;
    const rec = recorder;
    recorder = null;
    if (rec && rec.state !== 'inactive') rec.stop();
    pause();
    wakeLock?.release().catch(() => {});
    $('busy').hidden = true;
    if (message) toast(message);
  }

  function finish(blob) {
    wakeLock?.release().catch(() => {});
    if (!blob.size) { $('busy').hidden = true; toast('The video came out empty. Please try again.'); return; }
    const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
    const name = `video-${new Date().toISOString().slice(0, 10)}.${ext}`;
    if (result) URL.revokeObjectURL(result);
    result = URL.createObjectURL(blob);
    checkResult(total());
    $('download').href = result;
    $('download').download = name;
    $('done-info').textContent = `${ext.toUpperCase()} · ${(blob.size / 1048576).toFixed(1)} MB`;
    const file = new File([blob], name, { type: blob.type.split(';')[0] });
    let shareable = false;
    try { shareable = !!navigator.canShare?.({ files: [file] }); } catch (e) {}
    $('share').hidden = !shareable;
    $('share').onclick = () => navigator.share({ files: [file] }).catch((e) => { if (e.name !== 'AbortError') toast('Sharing did not work. Use Download.'); });
    $('working').hidden = true;
    $('done').hidden = false;
  }

  // Plays the finished file itself and reports its real length
  function checkResult(expected) {
    const v = $('result');
    $('result-length').textContent = '';
    const report = () => {
      if (!Number.isFinite(v.duration)) return;
      v.ondurationchange = null;
      v.currentTime = 0;
      const short = v.duration < expected * 0.9 - 0.5;
      $('result-length').textContent = short
        ? `⚠️ The saved video is only ${v.duration.toFixed(1)}s, but your edit is ${expected.toFixed(1)}s. Please save again.`
        : `✓ Saved length: ${v.duration.toFixed(1)} seconds`;
    };
    v.onloadedmetadata = () => {
      if (Number.isFinite(v.duration)) { report(); return; }
      v.ondurationchange = report; // some recordings show their length only after a far seek
      v.currentTime = 1e7;
    };
    v.src = result;
  }
  const closeDone = () => { $('result').pause(); $('busy').hidden = true; show(0); };

  $('export').onclick = openPreview;
  $('preview-play').onclick = () => (playing ? pause() : play());
  $('preview-save').onclick = startExport;
  $('preview-back').onclick = closePreview;
  $('cancel').onclick = () => stopExport('Cancelled');
  $('close').onclick = closeDone;
  // A hidden page stops drawing, which would spoil the saved video
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    if (recorder) stopExport('Saving stopped because the screen was left. Please save again.');
    else pause();
  });
  addEventListener('beforeunload', (e) => { if (clips.length) { e.preventDefault(); e.returnValue = ''; } });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  update();
})();
