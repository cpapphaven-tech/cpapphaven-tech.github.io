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
    { id: 'full', name: 'Full Body', list: ['jacks','squat','pushup','lunge','crunch','climbers','plank'] },
    { id: 'abs', name: 'Abs & Core', list: ['knees','crunch','raises','climbers','bridge','plank'] },
    { id: 'legs', name: 'Legs & Glutes', list: ['jacks','squat','lunge','bridge','knees','squat'] },
    { id: 'upper', name: 'Chest & Arms', list: ['circles','pushup','dips','plank','pushup','dips'] }
  ];
  // Plans that use equipment or are yoga. "kit" is shown under the plan name.
  PLANS.push(
    { id: 'chesttri', name: 'Chest & Triceps', kit: 'Weights, bench, wall', list: ['wallpush','inclinepush','floorpress','dbpress','fly','benchdip','overhead','skullbar','skulldb','kickback'] },
    { id: 'backbi', name: 'Back & Biceps', kit: 'Weights, bench', list: ['bbrow','dbrow','onearm','curlbar','curlalt','hammer','conc','deadlift'] },
    { id: 'delts', name: 'Shoulders', kit: 'Weights', list: ['press','lateral','frontraise','bentlateral','upright'] },
    { id: 'legsw', name: 'Legs with Weights', kit: 'Weights, bench', list: ['squat','lunge','hack','legcurl','hipthrust','calfstand','calfseat'] },
    { id: 'core2', name: 'Core Strength', kit: 'No equipment', list: ['superman','hipdip','sideplank','twist','bicycle','plank'] },
    { id: 'yoga', name: 'Yoga & Stretch', kit: 'Mat', list: ['catcow','child','cobra','backtwist'] }
  );
  // One or two cool-down stretches, done once after all rounds.
  const COOLDOWN = {
    full: ['hamstretch','cheststretch'], abs: ['cobra','child'], legs: ['quadstretch','hamstretch'], upper: ['cheststretch','tricepsstretch'],
    chesttri: ['cheststretch','tricepsstretch'], backbi: ['child','cheststretch'], delts: ['shoulderstretch','cheststretch'],
    legsw: ['quadstretch','calfstretch'], core2: ['cobra','child'], yoga: ['hamstretch','cheststretch']
  };
  PLANS.forEach((p) => { p.stretch = COOLDOWN[p.id]; });
  const STRETCH_SECS = 30, TWO_SIDES = ['tricepsstretch','shoulderstretch','quadstretch','calfstretch','hamstretch','sideplank','onearm','conc'];

  // Equipment for each exercise.
  const GEAR = {
    wallpush: ['Wall'], inclinepush: ['Bench or step'], benchdip: ['Bench or step'],
    floorpress: ['Barbell'], skullbar: ['Barbell'], bbrow: ['Barbell'], curlbar: ['Barbell'], deadlift: ['Barbell'], press: ['Barbell'], frontraise: ['Barbell'], hack: ['Barbell'], hipthrust: ['Barbell','Bench or step'],
    dbpress: ['Dumbbells'], fly: ['Dumbbells'], skulldb: ['Dumbbells'], kickback: ['Dumbbells'], dbrow: ['Dumbbells'], curlalt: ['Dumbbells'], lateral: ['Dumbbells'], bentlateral: ['Dumbbells'], upright: ['Dumbbells'], calfstand: ['Dumbbells'],
    overhead: ['Dumbbells','Bench or step'], onearm: ['Dumbbells','Bench or step'], hammer: ['Dumbbells','Bench or step'], conc: ['Dumbbells','Bench or step'], calfseat: ['Dumbbells','Bench or step'],
    legcurl: ['Dumbbells'], quadstretch: ['Wall'], calfstretch: ['Wall']
  };
  const GEAR_ORDER = ['Dumbbells','Barbell','Bench or step','Wall'];
  const planGear = (p) => GEAR_ORDER.filter((g) => p.list.concat(p.stretch).some((k) => (GEAR[k] || []).includes(g)));
  const needsCheck = (p) => planGear(p).some((g) => g !== 'Wall');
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
    p.stretch.forEach((key) => {
      out.push({ key, rest: true, stretch: true, secs: l.rest });
      out.push({ key, rest: false, stretch: true, secs: STRETCH_SECS });
    });
    return out;
  };

  function show(id) { ['home', 'ready', 'player', 'done'].forEach((s) => { $(s).hidden = s !== id; }); window.scrollTo(0, 0); }

  function renderHome() {
    const stats = load('stats', { workouts: 0, seconds: 0, streak: 0, last: '' });
    $('stat-workouts').textContent = stats.workouts;
    $('stat-minutes').textContent = Math.round(stats.seconds / 60);
    $('stat-streak').textContent = stats.last === day(new Date()) || stats.last === yesterday() ? stats.streak : 0;
    $('levels').innerHTML = Object.keys(LEVELS).map((n) => `<button type="button" data-level="${n}" class="${n === level ? 'on' : ''}" aria-pressed="${n === level}">${n}</button>`).join('');
    $('plans').innerHTML = PLANS.map((p) => {
      const mins = Math.round(planSteps(p).reduce((a, s) => a + s.secs, 0) / 60);
      const gear = planGear(p);
      const needs = gear.length ? `<span class="gear">Needs: ${gear.join(', ')}</span>` : '<span class="gear none">No equipment</span>';
      return `<button type="button" class="plan" data-plan="${p.id}"><span class="plan-copy"><b>${p.name}</b>${needs}<small>${p.list.length} exercises + ${p.stretch.length} stretches · ${LEVELS[level].rounds} round(s) · about ${mins} min</small></span><span class="plan-action">Start</span></button>`;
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

  const STEP_INSTRUCTIONS = {
    jacks: [
      ['Stand tall', 'Stand upright with your feet together and arms relaxed at your sides.'],
      ['Jump open', 'Jump your feet apart as you sweep both arms out and overhead.'],
      ['Reach up', 'Land with feet wide, knees soft, and hands reaching above your head.'],
      ['Close gently', 'Jump your feet together and lower your arms back to your sides.']
    ],
    knees: [
      ['Get ready', 'Stand tall with your feet hip-width apart and elbows bent.'],
      ['Lift one knee', 'Raise one knee toward hip height while bringing the opposite arm forward.'],
      ['Switch sides', 'Set that foot down softly and lift the other knee with the opposite arm.'],
      ['Keep alternating', 'Continue switching sides at a steady pace, staying upright and landing softly.']
    ],
    squat: [
      ['Set your stance', 'Stand with feet about shoulder-width apart and toes turned slightly outward.'],
      ['Sit back', 'Bend your knees and hips as if reaching your hips toward a chair behind you.'],
      ['Reach a comfortable depth', 'Keep your chest lifted and knees tracking in the same direction as your toes.'],
      ['Stand tall', 'Press through your whole foot to straighten your legs and return to standing.']
    ],
    lunge: [
      ['Stand ready', 'Stand tall with feet hip-width apart and hands relaxed by your sides.'],
      ['Step forward', 'Take a comfortable step forward while keeping your upper body upright.'],
      ['Lower with control', 'Bend both knees until they are comfortably bent; keep the front knee over the foot.'],
      ['Push back', 'Press through the front foot to return to standing, then switch legs next time.']
    ],
    bridge: [
      ['Lie down', 'Lie on your back with knees bent, feet flat, and arms resting by your sides.'],
      ['Lift your hips', 'Press through your heels and gently raise your hips toward the ceiling.'],
      ['Make a straight line', 'Pause when your shoulders, hips, and knees form a comfortable diagonal line.'],
      ['Lower slowly', 'Bring your hips back to the floor with control, then repeat.']
    ],
    pushup: [
      ['Set your hands', 'Start in a high plank with hands just wider than your shoulders and body straight.'],
      ['Bend your elbows', 'Bend your elbows back at an angle and lower your body as one unit.'],
      ['Lower comfortably', 'Bring your chest toward the floor without letting your hips sag or rise.'],
      ['Press back up', 'Push the floor away until your arms straighten; use your knees if needed.']
    ],
    dips: [
      ['Sit and place your hands', 'Sit with knees bent and feet flat; place your hands on the floor beside your hips.'],
      ['Bend your elbows', 'Shift your weight into your hands and bend your elbows to lower your hips slightly.'],
      ['Lower carefully', 'Keep your shoulders relaxed and lower only as far as feels comfortable.'],
      ['Press to start', 'Push through your hands to straighten your arms and lift your hips back up.']
    ],
    circles: [
      ['Stand tall', 'Stand comfortably with your arms relaxed and shoulders down.'],
      ['Raise your arms', 'Lift both arms out to the sides until they are near shoulder height.'],
      ['Make small circles', 'Keep your arms long and draw small, controlled circles with your hands.'],
      ['Reverse direction', 'Continue smoothly, then circle the other way without shrugging your shoulders.']
    ],
    crunch: [
      ['Lie on your back', 'Bend your knees, place your feet flat, and rest your hands lightly across your chest.'],
      ['Curl upward', 'Gently tighten your abdomen and lift your head and shoulders from the floor.'],
      ['Pause briefly', 'Look toward the ceiling and keep your lower back comfortably supported.'],
      ['Lower slowly', 'Bring your shoulders back down with control; do not pull on your neck.']
    ],
    raises: [
      ['Lie flat', 'Lie on your back with legs extended and hands by your sides or under your hips.'],
      ['Lift your legs', 'Keeping your legs together, raise them toward the ceiling without swinging.'],
      ['Pause near the top', 'Stop at a comfortable height while keeping your lower back gently pressed down.'],
      ['Lower with control', 'Slowly lower your legs without letting your back arch; bend your knees if needed.']
    ],
    climbers: [
      ['Start in a high plank', 'Place your hands under your shoulders and make a straight line from head to heels.'],
      ['Drive one knee forward', 'Bring one knee toward your chest while keeping your hands planted.'],
      ['Switch legs', 'Send that foot back and bring the other knee forward in one smooth movement.'],
      ['Keep your hips steady', 'Continue alternating at a controlled pace without bouncing your hips.']
    ],
    plank: [
      ['Set your forearms', 'Place your forearms on the floor with elbows below your shoulders.'],
      ['Extend your legs', 'Step your feet back and support your weight on your forearms and toes.'],
      ['Make a straight line', 'Keep your head, back, hips, and heels aligned; gently brace your abdomen.'],
      ['Breathe and hold', 'Keep breathing steadily and hold only as long as you can maintain good form.']
    ]
  };

  Object.entries(window.PMG_EXTRA).forEach(([key, m]) => { EX[key] = [m.name, m.tip]; STEP_INSTRUCTIONS[key] = m.steps; });

  function drawStepSequence(key) {
    $('step-board').innerHTML = STEP_INSTRUCTIONS[key].map(([title, description], i) =>
      `<article class="step-card"><span class="step-number">${i + 1}</span><div class="step-copy"><h3>${title}</h3><p>${description}</p></div></article>`
    ).join('');
  }

  function enter(i) {
    index = i;
    const step = steps[i], [name, tip] = EX[step.key];
    left = step.secs;
    $('phase').textContent = step.rest ? (step.stretch ? 'Rest · cool-down next' : i ? 'Rest · next up' : 'Get ready') : step.stretch ? 'Cool-down stretch' : 'Go!';
    const gear = GEAR[step.key] || [];
    $('gear').textContent = gear.length ? 'Needs: ' + gear.join(' + ') : '';
    $('gear').hidden = !gear.length;
    $('name').textContent = name;
    $('tip').textContent = tip;
    drawStepSequence(step.key);
    PMGDemo.play(step.key, $('demo'), () => paused);
    const main = steps.length / 2 - plan.stretch.length, n = Math.floor(i / 2);
    $('count').textContent = step.stretch ? `Stretch ${n - main + 1} of ${plan.stretch.length}` : `Exercise ${n + 1} of ${main}`;
    $('time').textContent = step.secs;
    say(step.rest ? (i ? 'Rest. Next, ' : 'Get ready. First, ') + name + (gear.length ? '. You need: ' + gear.join(' and ') : '') : 'Start ' + name);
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
    if (secs !== before && secs === Math.round(step.secs / 2) && !step.rest && TWO_SIDES.includes(step.key)) { beep(660); say('Switch sides'); }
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
    PMGDemo.stop();
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (lock) { lock.release().catch(() => {}); lock = null; }
  }

  // Weight plans first show what to collect.
  function prepare(id) {
    plan = PLANS.find((p) => p.id === id);
    if (!needsCheck(plan)) { start(id); return; }
    $('ready-name').textContent = plan.name;
    $('ready-list').innerHTML = planGear(plan).map((g) => {
      const used = [...new Set(plan.list.concat(plan.stretch))].filter((k) => (GEAR[k] || []).includes(g)).map((k) => EX[k][0]);
      return `<li><b>${g}</b><small>For: ${used.join(', ')}</small></li>`;
    }).join('');
    $('ready-start').dataset.go = id;
    show('ready');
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
    else if (b.dataset.plan) prepare(b.dataset.plan);
    else if (b.dataset.go) start(b.dataset.go);
    else if (b.id === 'pause') setPaused(!paused);
    else if (b.id === 'skip') next();
    else if (b.id === 'prev') enter(Math.max(0, index - 1));
    else if (b.id === 'voice') { voiceOn = !voiceOn; save('voice', voiceOn); voiceLabel(); if (!voiceOn && window.speechSynthesis) speechSynthesis.cancel(); }
    else if (b.id === 'quit' || b.id === 'home-btn' || b.id === 'home-btn2') { stop(); renderHome(); show('home'); }
  });
  document.addEventListener('visibilitychange', () => {
    if ($('player').hidden) return;
    if (document.hidden) setPaused(true); else keepAwake();
  });

  voiceLabel();
  renderHome();
})();
