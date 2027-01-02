/* Mood & Voice Coach. Everything runs in the browser; only scores are saved, on this device. */
(() => {
  const $ = (id) => document.getElementById(id);
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35'; // this version sends no usage statistics
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pmg_mvc_' + k)) ?? d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem('pmg_mvc_' + k, JSON.stringify(v)); } catch (e) { toast('Could not save on this device'); } };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, time: `${p(d.getHours())}:${p(d.getMinutes())}` }; };
  let history = load('history', []);
  const remember = (entry) => { history.push({ ...stamp(), ...entry }); history = history.slice(-500); save('history', history); };

  let toastTimer;
  function toast(msg) {
    $('toast').textContent = msg;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2800);
  }
  function showError(id, msg) { $(id).textContent = msg || ''; $(id).hidden = !msg; if (msg) $(id).scrollIntoView({ block: 'nearest' }); }
  function mediaError(e, what) {
    if (!window.isSecureContext) return `The ${what} only works on a secure (https) address. Please open this page on the website.`;
    if (!navigator.mediaDevices?.getUserMedia) return `This browser cannot use the ${what}. Please try a recent Chrome, Edge, Safari or Firefox. If you opened this inside another app, open it in your browser.`;
    if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') return `Permission for the ${what} was denied. Allow it from the lock icon next to the address, or in your phone's browser settings, then try again.`;
    if (e?.name === 'NotFoundError' || e?.name === 'OverconstrainedError') return `No ${what} was found on this device.`;
    if (e?.name === 'NotReadableError') return `The ${what} is being used by another app. Close it and try again.`;
    return `Could not start the ${what}. Please try again.`;
  }
  const stopTracks = (stream) => stream?.getTracks().forEach((t) => t.stop());

  // ── Expression ──────────────────────────────────
  let landmarker, loading, mode = 'VIDEO', camStream, frame, scores = null, lastTime = -1, camRun = 0;

  function getLandmarker() {
    loading ||= (async () => {
      const { FaceLandmarker, FilesetResolver } = await import(`${MP}/vision_bundle.mjs`);
      const files = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
      const options = (delegate) => ({ baseOptions: { modelAssetPath: MODEL, delegate }, outputFaceBlendshapes: true, runningMode: 'VIDEO', numFaces: 1 });
      try { landmarker = await FaceLandmarker.createFromOptions(files, options('GPU')); }
      catch (e) { landmarker = await FaceLandmarker.createFromOptions(files, options('CPU')); }
      return landmarker;
    })().catch((e) => { loading = null; throw e; });
    return loading;
  }
  const LOAD_ERROR = 'Could not load the face model. It needs an internet connection the first time, and a recent browser. Please try again.';

  // Blendshapes (0 to 1) to percentages
  function expression(result) {
    const list = result.faceBlendshapes?.[0]?.categories;
    if (!list) return null;
    const v = Object.fromEntries(list.map((c) => [c.categoryName, c.score]));
    const smile = Math.min(1, (v.mouthSmileLeft + v.mouthSmileRight) / 2 * 1.1);
    // Frown values stay small even for a clear frown, so they are boosted
    const frown = Math.min(1, (v.mouthFrownLeft + v.mouthFrownRight) / 2 * 2.5);
    const sad = Math.min(1, frown * 0.7 + v.browInnerUp * 0.3) * (1 - smile);
    // Engagement: head turned towards the camera (nose midway between the face edges) with eyes open
    const points = result.faceLandmarks[0], left = points[234].x, right = points[454].x;
    const turn = Math.abs(points[1].x - (left + right) / 2) / (Math.abs(right - left) / 2 || 1);
    const eyes = 1 - (v.eyeBlinkLeft + v.eyeBlinkRight) / 2;
    const engaged = Math.max(0, Math.min(1, 1 - (turn - 0.1) * 1.6)) * Math.min(1, eyes * 1.4);
    return { smile: Math.round(smile * 100), sad: Math.round(sad * 100), neutral: Math.round((1 - Math.max(smile, sad)) * 100), engaged: Math.round(engaged * 100) };
  }
  function showScores(s) {
    for (const key of ['smile', 'sad', 'neutral', 'engaged']) {
      $('v-' + key).textContent = s ? s[key] + '%' : '–';
      $('m-' + key).style.width = (s ? s[key] : 0) + '%';
    }
  }

  function stopCamera() {
    camRun++;
    cancelAnimationFrame(frame);
    stopTracks(camStream);
    camStream = null;
    scores = null;
    $('cam').hidden = $('capture').hidden = $('cam-stop').hidden = true;
    $('cam-start').hidden = $('face-hint').hidden = false;
    $('cam-start').disabled = false;
    showScores(null);
  }

  async function startCamera() {
    showError('face-error');
    const run = ++camRun;
    $('cam-start').disabled = true;
    $('face-hint').textContent = 'Starting the camera and loading the face model…';
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }); }
    catch (e) { if (run === camRun) { stopCamera(); hint(); showError('face-error', mediaError(e, 'camera')); } return; }
    if (run !== camRun) { stopTracks(stream); return; }
    camStream = stream;
    const video = $('cam');
    video.srcObject = stream;
    video.hidden = false;
    try {
      await video.play();
      await getLandmarker();
      if (mode !== 'VIDEO') { await landmarker.setOptions({ runningMode: 'VIDEO' }); mode = 'VIDEO'; }
    } catch (e) { if (run === camRun) { stopCamera(); hint(); showError('face-error', LOAD_ERROR); } return; }
    if (run !== camRun) return;
    $('cam-start').hidden = $('face-hint').hidden = true;
    $('cam-start').disabled = false;
    $('capture').hidden = $('cam-stop').hidden = false;
    hint();
    const tick = () => {
      if (run !== camRun) return;
      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        const now = expression(landmarker.detectForVideo(video, performance.now()));
        // Smoothed so the numbers can be read
        scores = now && scores ? Object.fromEntries(Object.keys(now).map((k) => [k, Math.round(scores[k] * 0.6 + now[k] * 0.4)])) : now;
        showScores(scores);
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
  }
  function hint() { $('face-hint').innerHTML = 'Turn on the camera, or choose a photo,<br>to see your expression scores.'; }

  function snapshot(source, w, h, mirrored) {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / Math.max(w, h));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const c = canvas.getContext('2d');
    if (mirrored) { c.translate(canvas.width, 0); c.scale(-1, 1); }
    c.drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  // Photo and percentages together, for the download
  function card(photo, s) {
    const w = 720, ph = Math.round(w * photo.height / photo.width), out = document.createElement('canvas');
    out.width = w; out.height = ph + 294;
    const c = out.getContext('2d');
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, out.height);
    c.drawImage(photo, 0, 0, w, ph);
    c.fillStyle = '#1c1830'; c.font = '700 28px system-ui, sans-serif';
    c.fillText('Mood & Voice Coach', 30, ph + 45);
    c.font = '18px system-ui, sans-serif'; c.fillStyle = '#655f7d';
    const when = stamp();
    c.fillText(`${when.date} ${when.time}`, 30, ph + 72);
    [['Smile / happiness', s.smile], ['Sadness / frown', s.sad], ['Neutral', s.neutral], ['Engagement', s.engaged]].forEach(([name, value], i) => {
      const y = ph + 112 + i * 44;
      c.fillStyle = '#1c1830'; c.font = '20px system-ui, sans-serif';
      c.fillText(name, 30, y);
      c.fillStyle = '#ede9fe'; c.fillRect(260, y - 15, 360, 16);
      c.fillStyle = '#6d28d9'; c.fillRect(260, y - 15, 3.6 * value, 16);
      c.fillStyle = '#1c1830'; c.fillText(value + '%', 640, y);
    });
    return out;
  }

  function showSummary(photo, s) {
    const url = card(photo, s).toDataURL('image/png');
    $('summary').innerHTML = `<h2>Your snapshot</h2><img class="shot" src="${url}" alt="Photo with smile ${s.smile}%, sadness ${s.sad}%, neutral ${s.neutral}%, engagement ${s.engaged}%">
      <div class="row"><a class="btn primary" download="mood-${stamp().date}.png" href="${url}">Download</a><button type="button" id="close-summary">Close</button></div>`;
    $('summary').hidden = false;
    $('close-summary').onclick = () => { $('summary').hidden = true; };
    remember({ type: 'Face', smile: s.smile, sad: s.sad, neutral: s.neutral, engaged: s.engaged });
    $('summary').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function usePhoto(file) {
    stopCamera();
    showError('face-error');
    $('face-hint').textContent = 'Reading the photo…';
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      try { await img.decode(); } catch (e) { showError('face-error', 'This photo could not be opened. Please use a JPG, PNG or WebP picture.'); return; }
      const photo = snapshot(img, img.naturalWidth, img.naturalHeight, false);
      try {
        await getLandmarker();
        if (mode !== 'IMAGE') { await landmarker.setOptions({ runningMode: 'IMAGE' }); mode = 'IMAGE'; }
      } catch (e) { showError('face-error', LOAD_ERROR); return; }
      const s = expression(landmarker.detect(photo));
      if (!s) { showError('face-error', 'No face was found. Try a clear, front-facing photo in good light.'); return; }
      showScores(s);
      showSummary(photo, s);
    } finally { URL.revokeObjectURL(url); hint(); }
  }

  $('cam-start').onclick = startCamera;
  $('cam-stop').onclick = stopCamera;
  $('capture').onclick = () => {
    if (!scores) { toast('No face found. Look at the camera.'); return; }
    const video = $('cam'), s = { ...scores };
    showSummary(snapshot(video, video.videoWidth, video.videoHeight, true), s);
  };
  $('pick-photo').onclick = () => $('photo-file').click();
  $('photo-file').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) usePhoto(f); };

  // ── Speaking ────────────────────────────────────
  const TOPICS = ['Introduce yourself, as you would in a job interview.', 'Describe your favourite festival and why you like it.', 'Explain your work or studies to a 10-year-old.',
    'Tell about a problem you solved recently.', 'Why should a customer choose your product or service?', 'Describe your home town to a visitor.',
    'Which habit would you like to build, and why?', 'Give directions from your home to the nearest market.', 'Talk about a film or book you enjoyed.', 'Ask your manager for leave, politely and clearly.'];
  let topicAt = new Date().getDate() % TOPICS.length;
  const showTopic = () => { $('topic').textContent = TOPICS[topicAt]; };
  $('new-topic').onclick = () => { topicAt = (topicAt + 1) % TOPICS.length; showTopic(); };
  showTopic();

  const LIMIT = 60;
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec, recStream, audioContext, recTimer, drawing, listener, listening = false, finalWords = '', interim = '', clip = null, clipUrl = '', recRun = 0;

  if (!Speech) {
    $('words-on').disabled = true;
    $('words-on').nextElementSibling.textContent = 'This browser cannot write down your words. You can type them after recording to get pace and filler words.';
  } else $('words-on').checked = !/Android/i.test(navigator.userAgent); // Android often cannot record and listen at once

  function listen() {
    finalWords = ''; interim = '';
    if (!Speech || !$('words-on').checked) return;
    listening = true;
    const l = listener = new Speech();
    listener.lang = $('lang').value;
    listener.continuous = true;
    listener.interimResults = true;
    listener.onresult = (e) => {
      if (l !== listener) return;
      interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalWords += e.results[i][0].transcript + ' ';
        else interim += e.results[i][0].transcript;
      }
      $('transcript').value = (finalWords + interim).trim();
    };
    listener.onerror = (e) => { if (l === listener && e.error !== 'no-speech' && e.error !== 'aborted') { listening = false; toast('Could not write down words. You can type them after.'); } };
    listener.onend = () => { if (l === listener && listening) { try { l.start(); } catch (e) { listening = false; } } };
    try { listener.start(); } catch (e) { listening = false; }
  }
  const stopListening = () => { listening = false; try { listener?.stop(); } catch (e) {} };

  function draw(analyser) {
    const data = new Uint8Array(analyser.fftSize), canvas = $('wave'), c = canvas.getContext('2d');
    const loop = () => {
      analyser.getByteTimeDomainData(data);
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.strokeStyle = getComputedStyle(canvas).color;
      c.lineWidth = 2;
      c.beginPath();
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
        c[i ? 'lineTo' : 'moveTo'](i / data.length * canvas.width, canvas.height / 2 + v * canvas.height * 1.4);
      }
      c.stroke();
      $('level').firstElementChild.style.width = Math.min(100, Math.sqrt(sum / data.length) * 400) + '%';
      drawing = requestAnimationFrame(loop);
    };
    loop();
  }

  function endRecordingScreen() {
    clearInterval(recTimer);
    cancelAnimationFrame(drawing);
    stopListening();
    stopTracks(recStream);
    recStream = null;
    audioContext?.close().catch(() => {});
    audioContext = null;
    $('rec-cam').hidden = $('timer').hidden = $('wave').hidden = $('level').hidden = $('rec-stop').hidden = true;
    $('rec-start').hidden = false;
    $('rec-start').disabled = $('pick-video').disabled = false;
  }

  function useClip(blob, transcript) {
    if (clipUrl) URL.revokeObjectURL(clipUrl);
    clip = blob;
    clipUrl = URL.createObjectURL(blob);
    $('playback').src = clipUrl;
    $('playback').hidden = false;
    $('rec-hint').hidden = true;
    $('transcript').value = transcript;
    $('review').hidden = false;
    $('results').hidden = true;
    const type = blob.type.includes('webm') ? 'webm' : 'mp4';
    $('save-video').href = clipUrl;
    $('save-video').download = `practice-${stamp().date}.${type}`;
  }
  function clearClip() {
    clip = null;
    $('playback').pause();
    $('playback').removeAttribute('src');
    $('playback').hidden = $('review').hidden = $('results').hidden = true;
    $('rec-hint').hidden = false;
  }

  async function record() {
    showError('voice-error');
    if (!window.MediaRecorder) { showError('voice-error', 'This browser cannot record video. You can still upload a video, or try a recent Chrome, Edge or Safari.'); return; }
    const run = ++recRun;
    $('rec-start').disabled = $('pick-video').disabled = true;
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: true }); }
    catch (e) { $('rec-start').disabled = $('pick-video').disabled = false; showError('voice-error', mediaError(e, 'camera and microphone')); return; }
    if (run !== recRun) { stopTracks(stream); return; }
    clearClip();
    recStream = stream;
    $('rec-cam').srcObject = stream;
    $('rec-cam').hidden = false;
    $('rec-hint').hidden = true;
    $('rec-cam').play().catch(() => {});
    const type = ['video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
    const chunks = [];
    try {
      rec = new MediaRecorder(stream, { ...(type && { mimeType: type }), videoBitsPerSecond: 1200000 });
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        const words = (finalWords + interim).trim();
        endRecordingScreen();
        if (run !== recRun) return;
        const blob = new Blob(chunks, { type: rec.mimeType || type || 'video/webm' });
        if (!blob.size) { clearClip(); showError('voice-error', 'Nothing was recorded. Please try again.'); return; }
        useClip(blob, words);
        // The speech service can finish a moment after recording stops
        setTimeout(() => { if (clip === blob && $('transcript').value === words) $('transcript').value = (finalWords + interim).trim(); }, 1200);
      };
      rec.start(1000);
    } catch (e) { endRecordingScreen(); clearClip(); showError('voice-error', 'This browser could not start recording. You can upload a video instead.'); return; }
    $('rec-start').hidden = true;
    $('rec-stop').hidden = $('timer').hidden = false;
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContext.resume?.();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 1024;
      audioContext.createMediaStreamSource(stream).connect(analyser);
      $('wave').hidden = $('level').hidden = false;
      draw(analyser);
    } catch (e) {} // recording still works without the waveform
    const started = Date.now();
    const count = () => {
      const left = Math.max(0, LIMIT - Math.floor((Date.now() - started) / 1000));
      $('timer').textContent = `● ${left}s left`;
      if (!left) stopRecording();
    };
    count();
    recTimer = setInterval(count, 250);
    listen();
  }
  function stopRecording() {
    clearInterval(recTimer);
    stopListening();
    if (rec?.state === 'recording') rec.stop();
  }

  // Mono 16 kHz sound from the video
  async function soundOf(blob) {
    const Context = window.AudioContext || window.webkitAudioContext;
    const context = new Context();
    try {
      const data = await blob.arrayBuffer();
      const audio = await new Promise((ok, no) => context.decodeAudioData(data, ok, no)?.catch(no));
      const rate = 16000, offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(Math.min(audio.duration, 61) * rate)), rate);
      const source = offline.createBufferSource();
      source.buffer = audio;
      source.connect(offline.destination);
      source.start();
      return { samples: (await offline.startRendering()).getChannelData(0), rate, seconds: audio.duration };
    } finally { context.close().catch(() => {}); }
  }

  function showResults(r) {
    const ring = (value, label, out = 100) => `<div><div class="ring" style="--p:${value / out * 100}"><b>${value}</b></div>${label}</div>`;
    const fillers = r.filler_words_detected;
    $('results').innerHTML = `
      <div class="card"><div class="rings">${ring(r.overall_communication_rating, 'Overall, out of 10', 10)}${ring(r.voice_clarity_score, 'Voice clarity')}${ring(r.confidence_score, 'Confidence')}</div>
        <p class="note">Voice clarity judges the sound (loudness, background noise, distortion), not pronunciation. Confidence is estimated from pace, pauses, volume and tone.</p></div>
      <div class="two" style="margin-top:12px">
        <div class="card"><h2>Pace</h2><span class="big">${r.pacing_wpm ?? '–'}</span> ${r.pacing_wpm ? 'words a minute' : ''}<p class="note">${r.pacing_wpm ? 'A comfortable pace is about 120 to 160.' : 'Pace needs the words for the whole clip. Check the box above and analyze again.'}</p></div>
        <div class="card"><h2>Filler words</h2><span class="big">${fillers ? fillers.total : '–'}</span><div class="chips">${fillers?.list.map((f) => `<span>${esc(f.word)} × ${f.count}</span>`).join('') || ''}</div><p class="note">${fillers ? 'Browsers often skip “um” and “uh”. “Like” and “actually” may be used correctly.' : 'Needs your words in the box above.'}</p></div>
      </div>
      <div class="card"><h2>Tips to improve</h2><ul style="margin:0;padding-left:20px">${r.actionable_tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <div class="card"><p style="margin:0">${r.details.seconds}s clip · ${r.details.speaking_seconds}s of speech · ${r.details.pauses} pauses</p>
        <details><summary>Result as JSON</summary><pre>${esc(JSON.stringify(r, null, 2))}</pre></details></div>`;
    $('results').hidden = false;
    $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  let saved = new WeakMap(); // one history row per clip, updated when analysed again
  $('analyze').onclick = async () => {
    if (!clip) return;
    const blob = clip;
    showError('voice-error');
    $('analyze').disabled = true;
    $('analyze').textContent = 'Analyzing…';
    try {
      let sound;
      try { sound = await soundOf(blob); }
      catch (e) { showError('voice-error', 'No sound could be read from this video. Check that it has audio, or record here instead.'); return; }
      if (sound.seconds > 61) { showError('voice-error', 'Please use a video of 60 seconds or less.'); return; }
      await new Promise((ok) => setTimeout(ok, 30));
      const r = VoiceAnalysis.analyze(sound.samples, sound.rate, $('transcript').value);
      if (clip !== blob) return;
      if (r.error) { $('results').hidden = true; showError('voice-error', r.error); return; }
      const row = { type: 'Voice', clarity: r.voice_clarity_score, confidence: r.confidence_score, wpm: r.pacing_wpm, fillers: r.filler_words_detected?.total ?? null, rating: r.overall_communication_rating };
      if (saved.has(blob) && history.includes(saved.get(blob))) { Object.assign(saved.get(blob), row); save('history', history); }
      else { remember(row); saved.set(blob, history[history.length - 1]); }
      showResults(r);
    } finally {
      $('analyze').disabled = false;
      $('analyze').textContent = 'Analyze Communication';
    }
  };
  $('rec-start').onclick = record;
  $('rec-stop').onclick = stopRecording;
  $('pick-video').onclick = () => $('video-file').click();
  $('video-file').onchange = (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    showError('voice-error');
    if (!/\.(mp4|webm|mov)$/i.test(f.name) && !/^video\/(mp4|webm|quicktime)/.test(f.type)) { showError('voice-error', 'Please choose an MP4, WebM or MOV video.'); return; }
    if (f.size > 100 * 1024 * 1024) { showError('voice-error', 'This file is too large. Please use a video under 100 MB.'); return; }
    const probe = document.createElement('video'), url = URL.createObjectURL(f);
    const done = (ok, msg) => { URL.revokeObjectURL(url); if (ok) useClip(f, ''); else showError('voice-error', msg); };
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => done(!(probe.duration > 61 && probe.duration !== Infinity), 'Please use a video of 60 seconds or less.');
    probe.onerror = () => done(false, 'This video could not be opened. Please try an MP4 or WebM file.');
    probe.src = url;
  };

  // ── Progress ────────────────────────────────────
  const HEADER = ['Date', 'Time', 'Type', 'Smile %', 'Sadness %', 'Neutral %', 'Engagement %', 'Voice clarity', 'Confidence', 'Words per minute', 'Filler words', 'Rating of 10'];
  const row = (h) => [h.date, h.time, h.type, h.smile, h.sad, h.neutral, h.engaged, h.clarity, h.confidence, h.wpm, h.fillers, h.rating].map((v) => v ?? '');
  function download(content, mime, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function chart(values) {
    const x = (i) => values.length < 2 ? 160 : 20 + i * 280 / (values.length - 1), y = (v) => 100 - v * 8.5;
    return `<svg viewBox="0 0 320 110" width="100%" fill="var(--main)" role="img" aria-label="Rating of your last ${values.length} speaking practices">
      <polyline fill="none" stroke="var(--main)" stroke-width="2" points="${values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>
      ${values.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.5"/><text x="${x(i)}" y="${y(v) - 7}" font-size="9" text-anchor="middle" fill="currentColor">${v}</text>`).join('')}</svg>`;
  }
  function progress() {
    const ratings = history.filter((h) => h.type === 'Voice').slice(-12).map((h) => h.rating);
    $('progress').innerHTML = `
      <div class="card"><h2>Speaking rating</h2>${ratings.length ? chart(ratings) : '<p class="note">Analyze a recording to start your progress chart.</p>'}</div>
      <div class="card"><h2>History</h2>${history.length ? [...history].reverse().slice(0, 50).map((h) => `<div class="item"><span>${h.type === 'Face' ? `😊 Smile ${+h.smile}% · Sad ${+h.sad}% · Neutral ${+h.neutral}% · Engaged ${+h.engaged}%` : `🎙️ ${+h.rating}/10 · Clarity ${+h.clarity} · Confidence ${+h.confidence}`}</span><small>${esc(h.date)} ${esc(h.time)}</small></div>`).join('') : '<p class="note">Nothing yet.</p>'}
        <div class="row"><button type="button" id="csv" class="primary">Export CSV</button><button type="button" id="xls" class="primary">Export Excel</button><button type="button" id="wipe">Delete all</button></div></div>`;
    $('csv').onclick = () => download('﻿' + [HEADER, ...history.map(row)].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n'), 'text/csv;charset=utf-8', `mood-voice-${stamp().date}.csv`);
    $('xls').onclick = () => download(`<html><head><meta charset="utf-8"></head><body><table border="1">${[HEADER, ...history.map(row)].map((r) => `<tr>${r.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></body></html>`, 'application/vnd.ms-excel', `mood-voice-${stamp().date}.xls`);
    $('wipe').onclick = () => { if (confirm('Delete all saved scores from this device?')) { history = []; save('history', history); progress(); } };
  }

  // ── Tabs, leaving the page, theme ───────────────
  function leave() {
    stopCamera();
    if (rec?.state === 'recording') stopRecording(); // keeps what was recorded so far
    else { recRun++; endRecordingScreen(); }
    $('playback').pause();
  }
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.onclick = () => {
      leave();
      document.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === b));
      for (const id of ['face', 'voice', 'progress']) $(id).hidden = id !== b.dataset.tab;
      if (b.dataset.tab === 'progress') progress();
      scrollTo(0, 0);
    };
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
  addEventListener('pagehide', leave);

  const system = matchMedia('(prefers-color-scheme: dark)');
  let theme = load('theme', '');
  function looks() {
    const dark = theme ? theme === 'dark' : system.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('theme').textContent = dark ? '☀️ Light' : '🌙 Dark';
  }
  $('theme').onclick = () => { theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save('theme', theme); looks(); };
  system.addEventListener('change', looks);
  looks();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
