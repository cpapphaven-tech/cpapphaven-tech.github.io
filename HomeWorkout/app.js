/* Home Workout – vanilla JS. Progress is kept in this browser only. */
(function () {
  'use strict';

  // Pose points: head, neck, hip, then elbow/hand x2 and knee/foot x2 (200x200 box)
  const STAND = [100,40, 100,58, 100,110, 84,82, 78,108, 116,82, 122,108, 90,142, 86,176, 110,142, 114,176];
  const PLANK_UP = [44,100, 60,108, 114,130, 62,138, 62,168, 66,138, 68,168, 144,148, 174,166, 146,150, 176,168];
  const LYING = [34,158, 52,162, 108,166, 72,170, 94,172, 72,170, 94,172, 134,134, 154,168, 138,136, 158,168];
  const set = (pose, changes) => { const p = pose.slice(); Object.keys(changes).forEach((i) => p.splice(i * 2, 2, ...changes[i])); return p; };

  // Joint numbers: 0 head, 1 neck, 2 hip, 3/4 left arm, 5/6 right arm, 7/8 left leg, 9/10 right leg
  const EX = {
    jacks: ['Jumping Jacks', 'Jump feet wide while raising your arms overhead.', STAND,
      set(STAND, { 3: [74,44], 4: [88,16], 5: [126,44], 6: [112,16], 7: [78,142], 8: [62,174], 9: [122,142], 10: [138,174] }), ['shoulders', 'quads', 'calves']],
    knees: ['High Knees', 'Run on the spot, lifting your knees to hip height.',
      set(STAND, { 7: [66,108], 8: [72,142], 4: [104,86], 6: [138,80] }),
      set(STAND, { 9: [134,108], 10: [128,142], 4: [62,80], 6: [96,86] }), ['hipFlexors', 'quads', 'core']],
    squat: ['Squats', 'Sit back and down, chest up, knees over toes.', STAND,
      [92,70, 94,88, 116,134, 70,100, 46,98, 72,104, 48,104, 82,138, 88,176, 90,142, 102,176], ['quads', 'glutes', 'core']],
    lunge: ['Lunges', 'Step forward and lower both knees. Alternate legs.', STAND,
      set(STAND, { 0: [100,62], 1: [100,80], 2: [100,130], 3: [86,104], 4: [88,128], 5: [114,104], 6: [112,128], 7: [68,134], 8: [66,176], 9: [118,168], 10: [150,174] }), ['quads', 'glutes', 'hamstrings']],
    bridge: ['Glute Bridges', 'Press through your heels and lift your hips.', LYING,
      set(LYING, { 2: [106,132], 7: [138,126], 9: [142,128] }), ['glutes', 'hamstrings', 'core']],
    pushup: ['Push-ups', 'Keep a straight line. Drop to your knees if needed.', PLANK_UP,
      set(PLANK_UP, { 0: [44,132], 1: [60,140], 2: [114,152], 3: [84,142], 5: [88,146], 7: [144,160], 9: [146,162] }), ['chest', 'triceps', 'shoulders']],
    dips: ['Floor Triceps Dips', 'Sit, hands behind you, then bend and straighten your elbows.',
      [62,80, 68,98, 90,142, 50,132, 52,172, 54,132, 56,172, 126,126, 148,172, 130,128, 152,172],
      [60,104, 66,120, 90,162, 36,136, 52,172, 40,136, 56,172, 126,134, 148,172, 130,136, 152,172], ['triceps', 'chest', 'shoulders']],
    circles: ['Arm Circles', 'Arms straight out, make small controlled circles.',
      set(STAND, { 3: [72,52], 4: [44,42], 5: [128,52], 6: [156,42] }),
      set(STAND, { 3: [72,66], 4: [44,76], 5: [128,66], 6: [156,76] }), ['shoulders', 'arms']],
    crunch: ['Crunches', 'Curl your shoulders up. Do not pull on your neck.', LYING,
      set(LYING, { 0: [58,122], 1: [70,134], 3: [88,142], 4: [112,140], 5: [88,142], 6: [112,140] }), ['abs', 'obliques']],
    raises: ['Leg Raises', 'Lower your legs slowly, lower back pressed down.',
      set(LYING, { 7: [136,162], 8: [174,160], 9: [138,164], 10: [176,162] }),
      set(LYING, { 7: [112,132], 8: [116,94], 9: [116,134], 10: [122,96] }), ['lowerAbs', 'hipFlexors']],
    climbers: ['Mountain Climbers', 'From a plank, drive your knees in one at a time.',
      set(PLANK_UP, { 7: [88,150], 8: [112,168] }),
      set(PLANK_UP, { 9: [92,152], 10: [116,170] }), ['core', 'shoulders', 'hipFlexors']],
    plank: ['Plank', 'Forearms down, body straight. Keep breathing.',
      [40,120, 56,128, 112,142, 58,164, 36,166, 62,166, 40,168, 142,154, 174,166, 144,156, 176,168],
      [40,118, 56,126, 112,139, 58,164, 36,166, 62,166, 40,168, 142,152, 174,166, 144,154, 176,168], ['core', 'shoulders', 'glutes']]
  };

  const PLANS = [
    { id: 'full', emoji: '🔥', name: 'Full Body', list: ['jacks','squat','pushup','lunge','crunch','climbers','plank'] },
    { id: 'abs', emoji: '💪', name: 'Abs & Core', list: ['knees','crunch','raises','climbers','bridge','plank'] },
    { id: 'legs', emoji: '🦵', name: 'Legs & Glutes', list: ['jacks','squat','lunge','bridge','knees','squat'] },
    { id: 'upper', emoji: '🏋️', name: 'Chest & Arms', list: ['circles','pushup','dips','plank','pushup','dips'] }
  ];
  const LEVELS = { Beginner: { work: 20, rest: 15, rounds: 1 }, Intermediate: { work: 30, rest: 15, rounds: 2 }, Advanced: { work: 40, rest: 10, rounds: 3 } };

  const $ = (id) => document.getElementById(id);
  const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem('pmg_workout_' + key)) || fallback; } catch (e) { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem('pmg_workout_' + key, JSON.stringify(value)); } catch (e) {} };
  const day = (d) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return day(d); };

  let level = load('level', 'Beginner');
  if (!LEVELS[level]) level = 'Beginner';
  let voiceOn = load('voice', true);
  let steps = [], index = 0, left = 0, paused = false, last = 0, frame = 0, active = 0, plan, audio, lock;

  const planSteps = (p) => {
    const l = LEVELS[level], out = [];
    for (let r = 0; r < l.rounds; r++) p.list.forEach((key) => {
      out.push({ key, rest: true, secs: out.length ? l.rest : 10 });
      out.push({ key, rest: false, secs: l.work });
    });
    return out;
  };

  function show(id) { ['home', 'player', 'done'].forEach((s) => { $(s).hidden = s !== id; }); window.scrollTo(0, 0); }

  function renderHome() {
    const stats = load('stats', { workouts: 0, seconds: 0, streak: 0, last: '' });
    $('stat-workouts').textContent = stats.workouts;
    $('stat-minutes').textContent = Math.round(stats.seconds / 60);
    $('stat-streak').textContent = stats.last === day(new Date()) || stats.last === yesterday() ? stats.streak : 0;
    $('levels').innerHTML = Object.keys(LEVELS).map((n) => `<button type="button" data-level="${n}" class="${n === level ? 'on' : ''}" aria-pressed="${n === level}">${n}</button>`).join('');
    $('plans').innerHTML = PLANS.map((p) => {
      const mins = Math.round(planSteps(p).reduce((a, s) => a + s.secs, 0) / 60);
      return `<button type="button" class="plan" data-plan="${p.id}"><span class="emoji">${p.emoji}</span><span><b>${p.name}</b><small>${p.list.length} exercises · ${LEVELS[level].rounds} round(s) · about ${mins} min</small></span><span>▶</span></button>`;
    }).join('');
  }

  function say(text) {
    if (!voiceOn || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    speechSynthesis.speak(u);
  }

  function beep(freq) {
    if (!voiceOn || !audio) return;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + 0.2);
  }

  function figureMarkup(pose, small) {
    const point = (i) => [pose[i * 2], pose[i * 2 + 1]];
    const neck = point(1), hip = point(2);
    const dx = hip[0] - neck[0], dy = hip[1] - neck[1];
    const length = Math.hypot(dx, dy) || 1;
    const px = -dy / length, py = dx / length;
    const interpolate = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const centerAt = (t) => [neck[0] + dx * t, neck[1] + dy * t];
    const sideAt = (t, width, side) => { const center = centerAt(t); return [center[0] + px * width * side, center[1] + py * width * side]; };
    const fmt = (p) => p.join(' ');
    const shoulderA = sideAt(.08, small ? 14 : 18, 1);
    const shoulderB = sideAt(.08, small ? 14 : 18, -1);
    const hipA = sideAt(.94, small ? 10 : 14, 1);
    const hipB = sideAt(.94, small ? 10 : 14, -1);
    const chestWidth = small ? 24 : 22, waistWidth = small ? 14 : 13;
    const torso = `M${fmt(sideAt(.05, small ? 10 : 9, 1))}Q${fmt(sideAt(.12, small ? 22 : 22, 1))} ${fmt(sideAt(.24, chestWidth, 1))}L${fmt(sideAt(.62, waistWidth, 1))}Q${fmt(sideAt(.82, small ? 17 : 18, 1))} ${fmt(hipA)}L${fmt(hipB)}Q${fmt(sideAt(.82, small ? 17 : 18, -1))} ${fmt(sideAt(.62, waistWidth, -1))}L${fmt(sideAt(.24, chestWidth, -1))}Q${fmt(sideAt(.12, small ? 22 : 22, -1))} ${fmt(sideAt(.05, small ? 10 : 9, -1))}Z`;
    const shirt = `M${fmt(sideAt(.12, small ? 12 : 19, 1))}Q${fmt(sideAt(.2, small ? 15 : 23, 1))} ${fmt(sideAt(.31, small ? 14 : 21, 1))}L${fmt(sideAt(.72, small ? 9 : 14, 1))}L${fmt(sideAt(.82, small ? 10 : 16, 1))}L${fmt(sideAt(.82, small ? 10 : 16, -1))}L${fmt(sideAt(.72, small ? 9 : 14, -1))}L${fmt(sideAt(.31, small ? 14 : 21, -1))}Q${fmt(sideAt(.2, small ? 15 : 23, -1))} ${fmt(sideAt(.12, small ? 12 : 19, -1))}Z`;
    const limbWidth = small ? 15 : 14;
    const head = point(0), headRadius = small ? 12 : 15;
    const joint = (i, radius) => { const [x, y] = point(i); return `<circle cx="${x}" cy="${y}" r="${radius}" fill="url(#skin)" stroke="#737983" stroke-width="${small ? .7 : 1.2}"/>`; };
    const segment = (a, b, width, color) => `<path d="M${fmt(a)}L${fmt(b)}" fill="none" stroke="#626872" stroke-width="${width + (small ? 2 : 4)}" stroke-linecap="round"/><path d="M${fmt(a)}L${fmt(b)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${fmt(a)}L${fmt(b)}" fill="none" stroke="url(#skinShine)" stroke-width="${Math.max(1, width * .2)}" stroke-linecap="round" opacity=".8"/>`;
    const legArt = [
      segment(hipA, point(7), limbWidth + 2, 'url(#skin)'), segment(point(7), point(8), limbWidth, 'url(#skin)'),
      segment(hipB, point(9), limbWidth + 2, 'url(#skin)'), segment(point(9), point(10), limbWidth, 'url(#skin)')
    ].join('');
    const armArt = [
      segment(shoulderA, point(3), limbWidth, 'url(#skin)'), segment(point(3), point(4), limbWidth - 2, 'url(#skin)'),
      segment(shoulderB, point(5), limbWidth, 'url(#skin)'), segment(point(5), point(6), limbWidth - 2, 'url(#skin)')
    ].join('');
    const shorts = `M${fmt(hipA)}Q${fmt(sideAt(.99, small ? 8 : 14, 1))} ${fmt(interpolate(hipA, point(7), .28))}L${fmt(interpolate(hipB, point(9), .28))}Q${fmt(sideAt(.99, small ? 8 : 14, -1))} ${fmt(hipB)}Z`;
    const shoe = (foot) => {
      const end = [foot[0] + (small ? 7 : 10), foot[1] + 2];
      return segment(foot, end, small ? 5 : 8, 'url(#shoe)') +
        `<path d="M${foot[0] - 2} ${foot[1] + (small ? 3 : 5)}L${end[0] + 2} ${end[1] + (small ? 3 : 5)}" stroke="#e9e5e2" stroke-width="${small ? 1 : 1.5}" stroke-linecap="round"/>`;
    };
    const shoeA = point(8), shoeB = point(10);
    const shoes = shoe(shoeA) + shoe(shoeB);
    const headShape = `<circle cx="${head[0]}" cy="${head[1]}" r="${headRadius}" fill="url(#skin)" stroke="#737983" stroke-width="${small ? 1 : 1.4}"/>`;
    const ears = `<circle cx="${head[0] - headRadius + 1}" cy="${head[1] + 1}" r="${small ? 3 : 4}" fill="url(#skin)" stroke="#88513e" stroke-width="${small ? .7 : 1}"/><circle cx="${head[0] + headRadius - 1}" cy="${head[1] + 1}" r="${small ? 3 : 4}" fill="url(#skin)" stroke="#88513e" stroke-width="${small ? .7 : 1}"/>`;
    const eyes = small ? '' : `<g><ellipse cx="${head[0] - 4}" cy="${head[1] + 1}" rx="3.3" ry="4.3" fill="#fffaf4"/><ellipse cx="${head[0] + 4}" cy="${head[1] + 1}" rx="3.3" ry="4.3" fill="#fffaf4"/><ellipse cx="${head[0] - 3.4}" cy="${head[1] + 1.3}" rx="1.8" ry="2.6" fill="#68412e"/><ellipse cx="${head[0] + 4.6}" cy="${head[1] + 1.3}" rx="1.8" ry="2.6" fill="#68412e"/><circle cx="${head[0] - 3}" cy="${head[1]}" r="1" fill="#fff"/><circle cx="${head[0] + 5}" cy="${head[1]}" r="1" fill="#fff"/><path d="M${head[0] - 7} ${head[1] - 4}q3 -2 6 0M${head[0] + 1} ${head[1] - 4}q3 -2 6 0" fill="none" stroke="#38251f" stroke-width="1.5" stroke-linecap="round"/><path d="M${head[0] - 2} ${head[1] + 5}q2 1 4 0" fill="none" stroke="#9b5948" stroke-width="1" stroke-linecap="round"/><path d="M${head[0] - 8} ${head[1] + 5}q2 2 4 1M${head[0] + 4} ${head[1] + 6}q2 1 4 -1" fill="none" stroke="#e99d83" stroke-width="1.2" stroke-linecap="round" opacity=".75"/></g>`;
    const hair = `<path d="M${head[0] - headRadius} ${head[1] + 1}Q${head[0] - headRadius - 2} ${head[1] - headRadius + 1} ${head[0] - 3} ${head[1] - headRadius}Q${head[0] + 12} ${head[1] - headRadius - 4} ${head[0] + headRadius} ${head[1] - 3}Q${head[0] + 9} ${head[1] - 5} ${head[0] + 1} ${head[1] - 8}Q${head[0] - 4} ${head[1] - 2} ${head[0] - headRadius} ${head[1] + 1}Z" fill="url(#hair)" stroke="#251e22" stroke-width="${small ? .7 : 1}"/><path d="M${head[0] - 8} ${head[1] - 11}Q${head[0] + 1} ${head[1] - 18} ${head[0] + 11} ${head[1] - 11}" fill="none" stroke="#78666b" stroke-width="${small ? 1 : 1.3}" stroke-linecap="round" opacity=".7"/>`;
    const defs = `<defs><linearGradient id="skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f1f2f4"/><stop offset=".5" stop-color="#aeb4bd"/><stop offset="1" stop-color="#777e89"/></linearGradient><linearGradient id="skinShine" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="shirt" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fffdf8"/><stop offset=".55" stop-color="#e4e6e9"/><stop offset="1" stop-color="#aeb6c0"/></linearGradient><linearGradient id="shorts" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#555b65"/><stop offset=".55" stop-color="#353a43"/><stop offset="1" stop-color="#20242c"/></linearGradient><linearGradient id="shoe" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#606670"/><stop offset="1" stop-color="#30343c"/></linearGradient></defs>`;
    const neckArt = segment(interpolate(head, point(1), .62), point(1), small ? 7 : 9, 'url(#skin)');
    const joints = `${joint(3, small ? 3 : 4)}${joint(5, small ? 3 : 4)}${joint(7, small ? 3 : 4)}${joint(9, small ? 3 : 4)}${joint(4, small ? 3 : 4)}${joint(6, small ? 3 : 4)}`;
    const shirtArt = `<path d="${shirt}" fill="url(#shirt)" stroke="#838b95" stroke-width="${small ? .8 : 1.4}" stroke-linejoin="round"/><path d="M${fmt(sideAt(.17, small ? 7 : 10, 1))}Q${fmt(centerAt(.25))} ${fmt(sideAt(.17, small ? 7 : 10, -1))}" fill="none" stroke="#a2aab2" stroke-width="${small ? 1 : 1.5}"/><path d="M${fmt(sideAt(.78, small ? 9 : 14, 1))}L${fmt(sideAt(.78, small ? 9 : 14, -1))}" fill="none" stroke="#fff" stroke-width="${small ? .8 : 1.2}" opacity=".75"/>${small ? '' : `<path d="M${fmt(centerAbs(.43, 0))}l0 6" stroke="#b3bac2" stroke-width="1.2" stroke-linecap="round"/><circle cx="${centerAbs(.43, 0)[0]}" cy="${centerAbs(.43, 0)[1] + 8}" r="1.2" fill="#f97316"/>`}`;
    const shortsArt = `<path d="${shorts}" fill="url(#shorts)" stroke="#101720" stroke-width="${small ? 1 : 1.7}" stroke-linejoin="round"/><path d="M${fmt(hipA)}L${fmt(hipB)}" fill="none" stroke="#687485" stroke-width="${small ? 1 : 1.6}"/><path d="M${fmt(interpolate(hipA, point(7), .3))}L${fmt(interpolate(hipB, point(9), .3))}" fill="none" stroke="#586473" stroke-width="${small ? 1 : 1.3}"/>`;
    return `${defs}${legArt}${shoes}<path d="${torso}" fill="url(#skin)" stroke="#737983" stroke-width="${small ? 1 : 1.5}" stroke-linejoin="round"/>${shortsArt}${armArt}${neckArt}${joints}${ears}${headShape}`;
  }

  const STEP_CAPTIONS = {
    jacks: ['Stand tall', 'Open your arms', 'Reach wide', 'Close with control'],
    knees: ['Run tall', 'Lift a knee', 'Switch sides', 'Set your foot down'],
    squat: ['Stand tall', 'Sit back', 'Reach the bottom', 'Stand back up'],
    lunge: ['Stand tall', 'Step forward', 'Lower both knees', 'Push back to start'],
    bridge: ['Lie on your back', 'Drive hips up', 'Squeeze at the top', 'Lower with control'],
    pushup: ['Start in plank', 'Bend your elbows', 'Lower your chest', 'Press back up'],
    dips: ['Support your weight', 'Bend your elbows', 'Lower your hips', 'Press to start'],
    circles: ['Raise your arms', 'Circle forward', 'Circle through', 'Return smoothly'],
    crunch: ['Lie back', 'Curl shoulders up', 'Pause at the top', 'Lower slowly'],
    raises: ['Start with legs low', 'Lift both legs', 'Reach the top', 'Lower slowly'],
    climbers: ['Start in plank', 'Drive a knee in', 'Switch legs', 'Extend back'],
    plank: ['Set forearms down', 'Brace your core', 'Hold steady', 'Keep breathing']
  };

  function drawStepSequence(key) {
    const [, , start, finish] = EX[key];
    const frames = [0, .35, 1, .65];
    $('step-board').innerHTML = frames.map((t, i) => {
      const pose = start.map((value, point) => value + (finish[point] - value) * t);
      const xs = [], ys = [];
      for (let point = 0; point < pose.length; point += 2) {
        xs.push(pose[point]);
        ys.push(pose[point + 1]);
      }
      const minX = Math.min(...xs) - 18, maxX = Math.max(...xs) + 18;
      const minY = Math.min(...ys) - 18, maxY = Math.max(...ys) + 14;
      const viewBox = `${minX} ${minY} ${Math.max(70, maxX - minX)} ${Math.max(70, maxY - minY)}`;
      return `<article class="step-card"><div class="step-heading"><span class="step-number">${i + 1}</span><strong>${STEP_CAPTIONS[key][i]}</strong></div><svg viewBox="${viewBox}" aria-hidden="true">${figureMarkup(pose, true)}</svg><span class="step-caption">${i === 3 ? 'Repeat the motion' : `Step ${i + 1} of 4`}</span></article>`;
    }).join('');
  }

  function enter(i) {
    index = i;
    const step = steps[i], [name, tip] = EX[step.key];
    left = step.secs;
    $('phase').textContent = step.rest ? (i ? 'Rest · next up' : 'Get ready') : 'Go!';
    $('name').textContent = name;
    $('tip').textContent = tip;
    drawStepSequence(step.key);
    $('count').textContent = `Exercise ${Math.floor(i / 2) + 1} of ${steps.length / 2}`;
    $('time').textContent = step.secs;
    say(step.rest ? (i ? 'Rest. Next, ' : 'Get ready. First, ') + name : 'Start ' + name);
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.25, Math.max(0, (now - last) / 1000));
    last = now;
    if (paused) return;
    const step = steps[index], before = Math.ceil(left);
    left -= dt; active += dt;
    const secs = Math.max(0, Math.ceil(left));
    $('time').textContent = secs;
    $('progress').style.width = (index + 1 - left / step.secs) / steps.length * 100 + '%';
    if (secs !== before && secs > 0 && secs <= 3) beep(660);
    if (left <= 0) { beep(990); next(); }
  }

  function next() { if (index + 1 < steps.length) enter(index + 1); else finish(); }

  function setPaused(value) {
    paused = value;
    $('pause').textContent = paused ? 'Resume' : 'Pause';
    if (paused && window.speechSynthesis) speechSynthesis.cancel();
  }

  async function keepAwake() { try { lock = await navigator.wakeLock.request('screen'); } catch (e) {} }

  function stop() {
    cancelAnimationFrame(frame);
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (lock) { lock.release().catch(() => {}); lock = null; }
  }

  function start(id) {
    plan = PLANS.find((p) => p.id === id);
    steps = planSteps(plan); active = 0;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {}
    show('player'); setPaused(false); enter(0); keepAwake();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function finish() {
    stop();
    if (active < 30) { renderHome(); show('home'); return; }
    const stats = load('stats', { workouts: 0, seconds: 0, streak: 0, last: '' });
    const today = day(new Date());
    if (stats.last !== today) stats.streak = stats.last === yesterday() ? stats.streak + 1 : 1;
    stats.last = today; stats.workouts += 1; stats.seconds += Math.round(active);
    save('stats', stats);
    $('summary').textContent = `${plan.name} · ${level} · ${Math.max(1, Math.round(active / 60))} min. Streak: ${stats.streak} day(s).`;
    show('done');
    say('Workout complete. Great job!');
  }

  const voiceLabel = () => { $('voice').textContent = voiceOn ? '🔊 Sound' : '🔇 Muted'; };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.level) { level = b.dataset.level; save('level', level); renderHome(); }
    else if (b.dataset.plan) start(b.dataset.plan);
    else if (b.id === 'pause') setPaused(!paused);
    else if (b.id === 'skip') next();
    else if (b.id === 'prev') enter(Math.max(0, index - 1));
    else if (b.id === 'voice') { voiceOn = !voiceOn; save('voice', voiceOn); voiceLabel(); if (!voiceOn && window.speechSynthesis) speechSynthesis.cancel(); }
    else if (b.id === 'quit' || b.id === 'home-btn') { stop(); renderHome(); show('home'); }
  });
  document.addEventListener('visibilitychange', () => {
    if ($('player').hidden) return;
    if (document.hidden) setPaused(true); else keepAwake();
  });

  voiceLabel();
  renderHome();
})();
