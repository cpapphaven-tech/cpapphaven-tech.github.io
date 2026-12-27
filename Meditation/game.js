/* =====================================================
   Meditation – Daily Calm & Sleep App (simple edition)
   Vanilla JS · Web Audio soundscapes · no storage
   ===================================================== */
(function () {
  'use strict';

  /* ───────────── HELPERS ───────────── */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const pad2 = (n) => String(n).padStart(2, '0');
  const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clock = (sec) => {
    sec = Math.max(0, Math.ceil(sec));
    return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60);
  };

  /* ───────────── DATA ───────────── */
  const CAT_BG = {
    Meditation: 'radial-gradient(120% 80% at 50% 0%, #4c1d95 0%, #1e1b4b 42%, #080720 100%)',
    Breathing: 'radial-gradient(120% 80% at 50% 0%, #0e7490 0%, #164e63 42%, #071422 100%)',
    Sleep: 'radial-gradient(120% 80% at 50% 0%, #1e1b4b 0%, #172554 45%, #050716 100%)',
    Focus: 'radial-gradient(120% 80% at 50% 0%, #065f46 0%, #064e3b 45%, #04120f 100%)',
    Kids: 'radial-gradient(120% 80% at 50% 0%, #9d174d 0%, #4a1d96 50%, #0b0722 100%)'
  };

  const CATEGORIES = ['All', 'Meditation', 'Breathing', 'Sleep', 'Focus', 'Kids'];

  // Warm, soft, unhurried delivery. `voices` lists the favourites, best first;
  // the first one installed on the listener's device is used.
  const NARRATORS = [
    // Aria - silky, breathy-soft American female
    { id: 'aria', name: 'Aria', lang: 'en-US', rate: 0.78, pitch: 0.92, female: true,
      voices: ['microsoft ava', 'microsoft aria', 'microsoft emma', 'ava', 'samantha', 'microsoft jenny', 'google us english', 'microsoft zira'] },
    // James - deep, velvety British male
    { id: 'james', name: 'James', lang: 'en-GB', rate: 0.80, pitch: 0.82, female: false,
      voices: ['microsoft ryan', 'microsoft thomas', 'arthur', 'daniel', 'oliver', 'google uk english male', 'microsoft george'] },
    // Maya - low, smooth British female
    { id: 'maya', name: 'Maya', lang: 'en-GB', rate: 0.76, pitch: 0.88, female: true,
      voices: ['microsoft sonia', 'microsoft libby', 'serena', 'kate', 'martha', 'google uk english female', 'microsoft hazel', 'microsoft susan'] },
    { id: 'off', name: 'No voice', off: true }
  ];
  const NARRATOR_MAP = {};
  NARRATORS.forEach(function (n) { NARRATOR_MAP[n.id] = n; });

  const ART = {
    dawn: 'art/dawn.svg',
    night: 'art/night.svg',
    ocean: 'art/ocean.svg',
    forest: 'art/forest.svg'
  };
  const ART_BY_CATEGORY = {
    Meditation: 'dawn',
    Breathing: 'ocean',
    Sleep: 'night',
    Focus: 'forest',
    Kids: 'dawn'
  };
  const DAILY_ID = 'daily-calm';

  const SOUNDS = [
    { id: 'rain', name: 'Gentle Rain', emoji: '🌧️', desc: 'Soft steady rainfall to wash the day away.' },
    { id: 'ocean', name: 'Ocean Waves', emoji: '🌊', desc: 'Slow rolling waves breathing with you.' },
    { id: 'forest', name: 'Night Forest', emoji: '🌲', desc: 'A quiet breeze and distant night birds.' },
    { id: 'fire', name: 'Cozy Fire', emoji: '🔥', desc: 'Warm crackles by a glowing hearth.' },
    { id: 'pad', name: 'Cosmic Drift', emoji: '🌌', desc: 'Weightless ambient tones for deep rest.' }
  ];
  const SOUND_MAP = {};
  SOUNDS.forEach((s) => { SOUND_MAP[s.id] = s; });

  const SESSIONS = [
    {
      id: DAILY_ID, title: 'Daily calm', category: 'Meditation', emoji: '🌅', mins: 20,
      durationOptions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], sound: 'pad', art: 'dawn',
      desc: 'A fresh guided session to help you slow down, breathe more deeply and feel at ease in the present moment.',
      detailDesc: 'A fresh guided session to help you slow down, breathe more deeply and feel at ease in the present moment. Begin with one gentle breath and let the voice guide you from there. <strong>There is no right or wrong way to meditate — simply start where you are and let each session unfold at your own pace.</strong>',
      cues: [
        'Find a comfortable seat. Let your body settle and your eyes close gently.',
        'Take a slow breath in through your nose… and let it go with a long, easy exhale.',
        'Bring your awareness to this moment. There is nowhere else you need to be.',
        'Notice the sounds around you, then gently return to the rhythm of your breath.',
        'Feel each inhale and each exhale. Let your shoulders soften on every breath out.',
        'If thoughts arrive, acknowledge them kindly and let them drift away like clouds.',
        'Bring to mind one thing you are grateful for today, however small.',
        'Rest in the stillness between your breaths. This quiet is always available to you.',
        'Set one gentle intention for the rest of your day — something calm and kind.',
        'Begin to deepen your breath. Feel your hands, your feet, and the support beneath you.',
        'When you are ready, open your eyes softly and carry this calm with you.'
      ]
    },
    {
      id: 'morning-calm', title: 'Morning Calm', category: 'Meditation', emoji: '🌅', mins: 5, sound: 'pad',
      desc: 'Wake up gently with breath awareness and a positive intention.',
      cues: [
        'Settle into a comfortable position. Let your shoulders soften.',
        'Bring your attention to the breath. Feel the air entering your nose.',
        'Follow each inhale and exhale. There is nothing else to do right now.',
        'Notice the quiet of the early morning around you.',
        'Choose one small intention for today — something kind and achievable.',
        'Breathe in that intention. Breathe out any worry about the day ahead.',
        'When you are ready, gently open your eyes and carry this calm with you.'
      ]
    },
    {
      id: 'daily-reset', title: 'Daily Reset', category: 'Meditation', emoji: '☀️', mins: 10, sound: 'ocean',
      desc: 'A refreshing midday pause to clear your mind and recharge.',
      cues: [
        'Take a slow breath in… and let it go with a long exhale.',
        'Let your body feel heavy and supported. Release tension in your jaw.',
        'Observe your thoughts without chasing them. Let them drift past like clouds.',
        'Return to your breath whenever your mind wanders — that is the practice.',
        'Listen to the sound around you. Let it anchor you in this moment.',
        'Soften your belly. Let each exhale be a little longer than the inhale.',
        'Ask yourself: what do I need most right now? Listen quietly.',
        'Feel a sense of space and lightness returning.',
        'Carry this steadiness with you as you return to your day.'
      ]
    },
    {
      id: 'body-scan', title: 'Body Scan', category: 'Meditation', emoji: '🫧', mins: 12, sound: 'pad',
      desc: 'Release tension from head to toe with a soothing body scan.',
      cues: [
        'Lie down or sit comfortably. Let your body rest completely.',
        'Bring attention to the top of your head. Feel it soften and release.',
        'Move your awareness to your face — forehead, eyes, jaw. Let them relax.',
        'Feel your neck and shoulders. On each exhale, let them sink a little deeper.',
        'Notice your arms, hands and fingers. Let them grow warm and heavy.',
        'Bring attention to your chest and belly. Feel them rise and fall with your breath.',
        'Scan down your back. Let every muscle release its grip.',
        'Move to your hips and legs. Feel the support beneath you.',
        'Notice your feet and toes. Let them relax completely.',
        'Rest in the quiet of your whole body for a few breaths.',
        'Gently wiggle your fingers and toes. Welcome yourself back.'
      ]
    },
    {
      id: 'gratitude', title: 'Gratitude Practice', category: 'Meditation', emoji: '🙏', mins: 8, sound: 'pad',
      desc: 'Cultivate warmth and appreciation for the good in your life.',
      cues: [
        'Close your eyes softly and take three deep, slow breaths.',
        'Bring to mind one person who makes your life brighter.',
        'Notice how you feel when you think of them. Let a smile grow.',
        'Silently thank them for being in your life.',
        'Now recall one simple thing that went well recently — even something small.',
        'Let yourself feel grateful for it, fully and unashamedly.',
        'Think of your own body and mind, working tirelessly for you.',
        'Send a quiet thank-you to yourself.',
        'Carry this warmth of gratitude with you.'
      ]
    },
    {
      id: 'stress-relief', title: 'Stress Relief', category: 'Meditation', emoji: '🌿', mins: 10, sound: 'rain',
      desc: 'Let stress melt away with long exhales and calming rain.',
      cues: [
        'Let your shoulders drop away from your ears. You are safe right now.',
        'Inhale through your nose for four… and exhale slowly for six.',
        'Continue breathing naturally, making each exhale softer and longer.',
        'Imagine the rain washing away tension from your neck and shoulders.',
        'Notice where you feel stress in your body. Breathe into that space.',
        'Silently say: it is okay. This feeling will pass.',
        'With each exhale, feel yourself letting go a little more.',
        'Feel the ground beneath you. It supports you completely.',
        'Open your eyes gently, feeling lighter than before.'
      ]
    },
    {
      id: 'evening-winddown', title: 'Evening Wind-Down', category: 'Meditation', emoji: '🌙', mins: 8, sound: 'ocean',
      desc: 'Unwind after a long day and prepare gently for rest.',
      cues: [
        'Let the day end. You have done enough for today.',
        'Take a long breath in through your nose, and sigh it out slowly.',
        'Release your shoulders, your jaw and your hands.',
        'Think of one thing you handled well today. Acknowledge it.',
        'Now set the day’s unfinished tasks aside. They can wait until tomorrow.',
        'With each wave of breath, feel your body becoming heavier and softer.',
        'Let the rhythm of your breathing slow down naturally.',
        'Rest here for a few peaceful moments.'
      ]
    },
    {
      id: 'deep-focus', title: 'Deep Focus', category: 'Focus', emoji: '🎯', mins: 15, sound: 'rain',
      desc: 'Train steady attention with breath counting and gentle refocusing.',
      cues: [
        'Sit tall and set a clear intention for this practice: steady, calm focus.',
        'Count each exhale from one to ten, then begin again at one.',
        'When your mind wanders, notice it, and gently return to one.',
        'Let sounds come and go like passing waves. You are the observer.',
        'If you feel restless, take one deeper breath and relax your shoulders.',
        'Keep the count light and easy — no strain, no forcing.',
        'Notice how the mind settles as you repeat this simple rhythm.',
        'Expand your awareness to the space around you before finishing.'
      ]
    },
    {
      id: 'study-sprint', title: 'Study Sprint', category: 'Focus', emoji: '📚', mins: 15, sound: 'forest',
      desc: 'A timed study session with gentle focus cues.',
      cues: [
        'Get clear on what you want to finish in this study sprint.',
        'Put distractions out of reach and take one slow breath.',
        'Begin working at a steady pace. Stay curious and calm.',
        'If your focus drifts, notice it kindly and come back to the task.',
        'Halfway point — relax your shoulders and take one deep breath.',
        'Keep showing up one page, one problem, one idea at a time.',
        'Finish what you are working on with full attention.',
        'Review what you accomplished and note your next step.'
      ]
    },
    {
      id: 'box-breathing', title: 'Box Breathing', category: 'Breathing', emoji: '⬜', mins: 5, sound: 'ocean',
      desc: 'Balance your nervous system with equal 4-4-4-4 breathing.',
      breath: { in: 4, hold: 4, out: 4, hold2: 4 },
      cues: [
        'Sit comfortably with your back straight and shoulders relaxed.',
        'Breathe in through your nose for four slow counts.',
        'Hold gently for four counts — no strain.',
        'Exhale smoothly through your mouth for four counts.',
        'Hold out for four counts and begin again.',
        'Follow the expanding circle. Keep the rhythm smooth and even.',
        'Notice how the rhythm quiets the mind.'
      ]
    },
    {
      id: 'breathe-478', title: '4-7-8 Relaxing Breath', category: 'Breathing', emoji: '😴', mins: 5, sound: 'none',
      desc: 'The classic 4-7-8 technique to calm down and fall asleep faster.',
      breath: { in: 4, hold: 7, out: 8, hold2: 0 },
      cues: [
        'Exhale completely, letting all the air out.',
        'Inhale quietly through your nose for four counts.',
        'Hold the breath gently for seven counts.',
        'Exhale slowly through your mouth for eight counts.',
        'Let each cycle become softer and more relaxed.',
        'If holding is uncomfortable, shorten the count or skip the hold.',
        'Continue at your own pace. Let the body settle.'
      ]
    },
    {
      id: 'calm-breath', title: 'Calm Breath', category: 'Breathing', emoji: '🍃', mins: 3, sound: 'forest',
      desc: 'A quick 4-6 breath to release stress in three minutes.',
      breath: { in: 4, hold: 0, out: 6, hold2: 0 },
      cues: [
        'Let your shoulders fall away from your ears.',
        'Inhale through your nose for four counts.',
        'Exhale slowly and completely for six counts.',
        'Keep the inhale soft and the exhale long.',
        'Feel the body becoming calmer with every breath out.',
        'Notice the space between thoughts as the breath flows.'
      ]
    },
    {
      id: 'deep-sleep', title: 'Deep Sleep Body Scan', category: 'Sleep', emoji: '🌌', mins: 15, sound: 'ocean',
      desc: 'Let go of the day and float into deep, restful sleep.',
      cues: [
        'Let your whole body sink into the bed. Feel completely supported.',
        'Breathe slowly through your nose, and exhale like a wave rolling out.',
        'Move your attention to your feet. Let them relax completely.',
        'Let that wave of relaxation rise through your legs and hips.',
        'Feel your belly and chest soften with every breath out.',
        'Now let the calm flow into your shoulders, neck and arms.',
        'Relax your jaw, your eyes and your forehead.',
        'Your body is heavy, warm and safe.',
        'If thoughts arise, let them float away like clouds across the night sky.',
        'Rest here now. Sleep is welcome. You are safe.'
      ]
    },
    {
      id: 'night-sky', title: 'Night Sky Relaxation', category: 'Sleep', emoji: '🌠', mins: 10, sound: 'rain',
      desc: 'Drift off under a quiet sky with gentle rain and slow thoughts.',
      cues: [
        'Imagine lying on soft grass under a vast, peaceful night sky.',
        'The air is cool and comfortable. Take one slow, easy breath.',
        'Watch the stars shimmer softly above you.',
        'Let each raindrop carry away a little bit of tension.',
        'Your breath flows out like a long, quiet sigh.',
        'Nothing to fix. Nothing to do. Just rest.',
        'Let the night hold you gently.',
        'Drift with the rhythm of the rain.'
      ]
    },
    {
      id: 'cozy-rain', title: 'Cozy Rain Wind-Down', category: 'Sleep', emoji: '🌧️', mins: 12, sound: 'rain',
      desc: 'Let the sound of steady rain guide you into peaceful sleep.',
      cues: [
        'Listen to the rain. Each drop is soft and steady.',
        'Breathe with the rhythm of the rain — in gently, out slowly.',
        'Let go of today’s tasks. They are done for now.',
        'Feel the warmth and safety of this moment.',
        'With each breath, sink a little deeper into rest.',
        'Allow your thoughts to slow down like the rain.',
        'Let the rain carry you gently into sleep.'
      ]
    },
    {
      id: 'balloon-breath', title: 'Balloon Breath', category: 'Kids', emoji: '🎈', mins: 3, sound: 'forest',
      desc: 'A playful breathing exercise to help little ones feel calm.',
      breath: { in: 4, hold: 0, out: 4, hold2: 0 },
      cues: [
        'Imagine holding a big, colourful balloon in both hands.',
        'Breathe in slowly like you are filling the balloon with air.',
        'Now blow out gently as you let the balloon float away.',
        'Let us do it again — big breath in through your nose.',
        'Blow out slowly through your mouth. Watch it float up high!',
        'You did great. Give yourself a big, cozy hug.'
      ]
    },
    {
      id: 'sleepy-star', title: 'Sleepy Star Journey', category: 'Kids', emoji: '⭐', mins: 5, sound: 'pad',
      desc: 'A gentle bedtime story to help little ones drift off.',
      cues: [
        'Snuggle in nice and cosy. Let the pillow hold your head.',
        'Imagine a big, soft starry sky above you.',
        'Each star is a tiny night-light that glows just for you.',
        'Breathe in slowly… and blow out softly, like a gentle wind.',
        'One star twinkles and whispers: sleep tight, little dreamer.',
        'Let your arms and legs get heavy and warm.',
        'Watch the stars sparkle slower and slower as you drift off.'
      ]
    }
  ];
  const SESSION_MAP = {};
  SESSIONS.forEach((s) => { SESSION_MAP[s.id] = s; });

  /* ───────────── WEB AUDIO ENGINE (synthesised, no files) ───────────── */
  const Sound = (function () {
    let ctx = null, master = null, current = null;
    let volume = 0.7;
    let paused = false, speaking = false;
    // The background bed sits gently under the voice at all times, and dips lower
    // while a narrator is speaking so every word stays clearly audible.
    const AMBIENT_LEVEL = 0.5;
    const DUCK_LEVEL = 0.2;
    const noiseCache = {};

    function ensureCtx() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = volume * 0.85;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        try { ctx.resume().catch(function () {}); } catch (e) {}
      }
      return ctx;
    }

    function noiseBuffer(type) {
      if (noiseCache[type]) return noiseCache[type];
      const len = Math.floor(ctx.sampleRate * 4);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      if (type === 'brown') {
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          d[i] = last * 3.2;
        }
      } else if (type === 'pink') {
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.963 * b1 + w * 0.2965164;
          b2 = 0.57 * b2 + w * 1.0526913;
          d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22;
        }
      } else {
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      noiseCache[type] = buf;
      return buf;
    }

    function makeNoise(type) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(type);
      src.loop = true;
      src.start();
      return src;
    }

    function stopNode(node) {
      return function () { try { node.stop(); } catch (e) {} };
    }

    const builders = {
      rain: function (out) {
        const src = makeNoise('pink');
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
        const g = ctx.createGain(); g.gain.value = 0.85;
        src.connect(hp).connect(lp).connect(g).connect(out);
        const swell = ctx.createOscillator(); swell.frequency.value = 0.11;
        const swellGain = ctx.createGain(); swellGain.gain.value = 0.16;
        swell.connect(swellGain).connect(g.gain); swell.start();
        const src2 = makeNoise('white');
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.7;
        const g2 = ctx.createGain(); g2.gain.value = 0.15;
        src2.connect(bp).connect(g2).connect(out);
        return [stopNode(src), stopNode(swell), stopNode(src2)];
      },
      ocean: function (out) {
        const src = makeNoise('brown');
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 720; lp.Q.value = 0.6;
        const g = ctx.createGain(); g.gain.value = 0.62;
        src.connect(lp).connect(g).connect(out);
        const swell = ctx.createOscillator(); swell.frequency.value = 0.085;
        const swellGain = ctx.createGain(); swellGain.gain.value = 0.34;
        swell.connect(swellGain).connect(g.gain); swell.start();
        const foam = makeNoise('pink');
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1200;
        const g2 = ctx.createGain(); g2.gain.value = 0.12;
        foam.connect(hp).connect(g2).connect(out);
        return [stopNode(src), stopNode(swell), stopNode(foam)];
      },
      forest: function (out) {
        const src = makeNoise('pink');
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
        const g = ctx.createGain(); g.gain.value = 0.5;
        src.connect(lp).connect(g).connect(out);
        const wind = ctx.createOscillator(); wind.frequency.value = 0.09;
        const wg = ctx.createGain(); wg.gain.value = 0.14;
        wind.connect(wg).connect(g.gain); wind.start();
        let timer = null, alive = true;
        function chirp() {
          if (!alive) return;
          try {
            const now = ctx.currentTime;
            const notes = 1 + Math.floor(Math.random() * 3);
            let t = now;
            for (let i = 0; i < notes; i++) {
              const osc = ctx.createOscillator(); osc.type = 'sine';
              const cg = ctx.createGain();
              const base = 2100 + Math.random() * 900;
              osc.frequency.setValueAtTime(base, t);
              osc.frequency.exponentialRampToValueAtTime(base * 1.32, t + 0.07);
              osc.frequency.exponentialRampToValueAtTime(base * 0.94, t + 0.16);
              cg.gain.setValueAtTime(0.0001, t);
              cg.gain.linearRampToValueAtTime(0.045, t + 0.02);
              cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
              osc.connect(cg).connect(out);
              osc.start(t); osc.stop(t + 0.2);
              t += 0.19 + Math.random() * 0.08;
            }
          } catch (e) {}
          timer = setTimeout(chirp, 3500 + Math.random() * 6000);
        }
        timer = setTimeout(chirp, 1800);
        return [stopNode(src), stopNode(wind), function () { alive = false; clearTimeout(timer); }];
      },
      fire: function (out) {
        const src = makeNoise('brown');
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 480;
        const g = ctx.createGain(); g.gain.value = 0.72;
        src.connect(lp).connect(g).connect(out);
        const flick = ctx.createOscillator(); flick.frequency.value = 0.6;
        const fg = ctx.createGain(); fg.gain.value = 0.2;
        flick.connect(fg).connect(g.gain); flick.start();
        let timer = null, alive = true;
        function crackle() {
          if (!alive) return;
          try {
            const t = ctx.currentTime;
            const len = 0.03 + Math.random() * 0.05;
            const s = ctx.createBufferSource(); s.buffer = noiseBuffer('white');
            const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
            bp.frequency.value = 1400 + Math.random() * 1800; bp.Q.value = 1.2;
            const cg = ctx.createGain();
            cg.gain.setValueAtTime(0.0001, t);
            cg.gain.linearRampToValueAtTime(0.16 + Math.random() * 0.12, t + 0.008);
            cg.gain.exponentialRampToValueAtTime(0.0001, t + len);
            s.connect(bp).connect(cg).connect(out);
            s.start(t); s.stop(t + len + 0.02);
          } catch (e) {}
          timer = setTimeout(crackle, 90 + Math.random() * 420);
        }
        timer = setTimeout(crackle, 250);
        return [stopNode(src), stopNode(flick), function () { alive = false; clearTimeout(timer); }];
      },
      pad: function (out) {
        const stops = [];
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 950; lp.Q.value = 0.4;
        const g = ctx.createGain(); g.gain.value = 0.5;
        lp.connect(g).connect(out);
        [130.81, 196.0, 246.94, 293.66, 329.63].forEach(function (f, i) {
          const osc = ctx.createOscillator();
          osc.type = i < 2 ? 'triangle' : 'sine';
          osc.frequency.value = f;
          osc.detune.value = (i % 2 ? 1 : -1) * (4 + i);
          const og = ctx.createGain(); og.gain.value = i === 0 ? 0.16 : 0.1;
          const l = ctx.createOscillator(); l.frequency.value = 0.05 + i * 0.017;
          const lg = ctx.createGain(); lg.gain.value = 0.045;
          l.connect(lg).connect(og.gain); l.start();
          osc.connect(og).connect(lp); osc.start();
          stops.push(stopNode(l), stopNode(osc));
        });
        const trem = ctx.createOscillator(); trem.frequency.value = 0.07;
        const tg = ctx.createGain(); tg.gain.value = 0.12;
        trem.connect(tg).connect(g.gain); trem.start();
        stops.push(stopNode(trem));
        return stops;
      }
    };

    function fadeOutCurrent(ms) {
      const old = current;
      current = null;
      if (!old || !ctx) return;
      try {
        const now = ctx.currentTime;
        const g = old.out.gain;
        g.cancelScheduledValues(now);
        g.setValueAtTime(Math.max(g.value, 0.0001), now);
        g.linearRampToValueAtTime(0.0001, now + ms / 1000);
      } catch (e) {}
      setTimeout(function () {
        try {
          old.out.disconnect();
          old.stops.forEach(function (s) { try { s(); } catch (e) {} });
        } catch (e) {}
      }, ms + 90);
    }

    function ambientTarget() { return speaking ? DUCK_LEVEL : AMBIENT_LEVEL; }

    function rampCurrent(target, secs) {
      if (!current || !ctx) return;
      try {
        const n = ctx.currentTime, g = current.out.gain;
        g.cancelScheduledValues(n);
        g.setValueAtTime(Math.max(g.value, 0.0001), n);
        g.linearRampToValueAtTime(Math.max(target, 0.0001), n + secs);
      } catch (e) {}
    }

    function duckAmbient(on) {
      speaking = !!on;
      if (!current || !ctx || paused) return;
      rampCurrent(ambientTarget(), on ? 0.2 : 0.5);
    }

    function startAmbient(kind, fadeIn) {
      const c = ensureCtx();
      if (!c) return false;
      fadeOutCurrent(400);
      paused = false;
      if (!kind || kind === 'none' || !builders[kind]) return true;
      const out = c.createGain();
      out.gain.setValueAtTime(0.0001, c.currentTime);
      out.gain.linearRampToValueAtTime(ambientTarget(), c.currentTime + (fadeIn || 0.8));
      out.connect(master);
      const stops = builders[kind](out) || [];
      current = { kind: kind, out: out, stops: stops };
      return true;
    }

    function stopAmbient(ms) { fadeOutCurrent(ms || 350); }

    function pauseAmbient() {
      paused = true;
      rampCurrent(0.0001, 0.25);
    }

    function resumeAmbient() {
      if (!current || !ctx) return;
      paused = false;
      try {
        if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      } catch (e) {}
      rampCurrent(ambientTarget(), 0.4);
    }

    function setVolume(v) {
      volume = Math.max(0, Math.min(1, Number(v) || 0));
      if (ctx && master) {
        try {
          const n = ctx.currentTime;
          master.gain.cancelScheduledValues(n);
          master.gain.setValueAtTime(master.gain.value, n);
          master.gain.linearRampToValueAtTime(volume * 0.85, n + 0.12);
        } catch (e) {}
      }
    }

    function playChime(freq, dur, vol, delay) {
      const c = ensureCtx();
      if (!c) return;
      try {
        const t = c.currentTime + (delay || 0);
        [1, 2.01].forEach(function (mult, i) {
          const osc = c.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq * mult;
          const g = c.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime((vol || 0.1) / (i + 1), t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur / (i + 1));
          osc.connect(g).connect(c.destination);
          osc.start(t); osc.stop(t + dur + 0.05);
        });
      } catch (e) {}
    }

    function completeChime() {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        playChime(f, 2.0, 0.06, i * 0.22);
      });
    }

    let speakTimers = [];
    let speakGen = 0;
    function clearSpeakTimers() {
      speakTimers.forEach(function (t) { clearTimeout(t); });
      speakTimers = [];
    }

    function pickVoice(synth, profile) {
      const femaleRe = /(female|woman|girl|siri|samantha|aria|jenny|michelle|ava|zoe|nicky|joelle|allison|joanna|salli|kendra|kimberly|susan|zira|hazel|libby|sonia|kate|serena|fiona|moira|tessa|martha|catherine|stephanie|maureen|victoria|vicki|karen|maya|heera|neerja|raveena|priya|google us english|google uk english female)/i;
      const maleRe = /(david|mark|daniel|george|james|ryan|guy|alex|fred|aaron|arthur|oliver|gordon|rishi|ravi|prabhat|hemant|madhur|\bmale\b|\bman\b)/i;
      // Apple's Siri-family system voices (the ones Safari / iOS / macOS expose to the web)
      const siriRe = /^(siri|samantha|ava|zoe|nicky|joelle|allison|susan|victoria|vicki|karen|serena|kate|libby|sonia|fiona|moira|tessa|martha|catherine|stephanie|daniel|oliver|arthur|aaron)\b/i;
      const voices = synth.getVoices ? synth.getVoices() : [];
      if (!voices.length) return null;
      const want = (profile.lang || 'en-US').replace('_', '-').toLowerCase();
      const base = want.slice(0, 2);
      const score = function (v) {
        const nm = v.name || '';
        const vl = (v.lang || '').replace('_', '-').toLowerCase();
        let s = 0;
        if (vl === want) s += 60;
        else if (vl.indexOf(base) === 0) s += 10; // other accent is a fallback only
        else return -100; // never fall back to a non-English voice
        // The narrator's own favourites outrank everything else, in list order
        const rank = (profile.voices || []).findIndex(function (f) {
          return new RegExp('\\b' + f + '\\b', 'i').test(nm);
        });
        if (rank >= 0) s += 300 - rank * 10;
        if (profile.female) {
          if (femaleRe.test(nm) && !/\bmale\b/i.test(nm)) s += 25;
          else if (maleRe.test(nm) && !/female/i.test(nm)) s -= 60;
        } else if (maleRe.test(nm) && !/female/i.test(nm)) {
          s += 25;
        } else if (femaleRe.test(nm)) {
          s -= 60;
        }
        // Priority: Apple Siri-family voices > enhanced/premium > other natural cloud voices > built-in
        if (siriRe.test(nm) || /\bsiri\b/i.test(nm)) s += 80;
        if (/enhanced|premium/i.test(nm)) s += 60;
        if (/natural|neural|online/i.test(nm)) s += 45;
        if (/^google/i.test(nm) && !/male/i.test(nm)) s += 2; // smoother, more natural prosody
        if (/compact|espeak|robot/i.test(nm)) s -= 10;
        return s;
      };
      let pick = null;
      let best = -Infinity;
      voices.forEach(function (v) {
        const sc = score(v);
        if (sc > best) { best = sc; pick = v; }
      });
      return pick && best > -100 ? pick : null;
    }

    // Recorded clips (made by generate_voices.py) sound the same on every device.
    // Without them the browser's own speech voices are used.
    let clip = null;
    function clipId(text) {
      let h = 0x811c9dc5;
      new TextEncoder().encode(text).forEach(function (byte) {
        h = Math.imul(h ^ byte, 0x01000193) >>> 0;
      });
      return h.toString(16).padStart(8, '0');
    }

    function stopClip() {
      if (!clip) return;
      clip.onended = clip.onerror = null;
      clip.pause();
    }

    function speak(text, profile) {
      if (!text || !profile || profile.off) return;
      const id = clipId(String(text));
      const have = (window.VOICE_CLIPS || {})[profile.id];
      if (!have || have.indexOf(id) === -1) { speakWithBrowser(text, profile); return; }

      stopSpeaking();
      const gen = speakGen;
      // One reused element: mobile browsers keep it unlocked after the first tap
      clip = clip || new Audio();
      const done = function () {
        if (gen !== speakGen) return;
        speakGen++;
        duckAmbient(false);
      };
      const fallback = function () {
        if (gen !== speakGen) return;
        stopClip();
        speakWithBrowser(text, profile);
      };
      clip.onended = done;
      clip.onerror = fallback;
      clip.src = 'audio/' + profile.id + '/' + id + '.mp3';
      duckAmbient(true);
      const playing = clip.play();
      if (playing) playing.catch(fallback);
    }

    function speakWithBrowser(text, profile) {
      if (!('speechSynthesis' in window)) { duckAmbient(false); return; }
      try {
        const synth = window.speechSynthesis;
        clearSpeakTimers();
        synth.cancel();
        const gen = ++speakGen;

        const chosen = pickVoice(synth, profile);
        const u = new SpeechSynthesisUtterance(String(text));
        u.rate = profile.rate || 0.84;
        u.pitch = profile.pitch || 1;
        u.volume = 0.95;
        u.lang = chosen && chosen.lang ? chosen.lang : (profile.lang || 'en-US');
        if (chosen) u.voice = chosen;

        const done = function () {
          if (gen !== speakGen) return;
          speakGen++;
          duckAmbient(false);
        };
        u.onend = done;
        u.onerror = done;

        // Lower the background bed while the narrator speaks, then let it swell back
        duckAmbient(true);

        // Speaks immediately: mobile browsers (iOS Safari / Android Chrome) only allow
        // the first utterance to start when it is triggered directly by the tap.
        try {
          synth.speak(u);
        } catch (e) {
          done();
          return;
        }

        // Safety release in case a browser never fires onend
        const safetyMs = 2500 + Math.ceil((String(text).length * 80) / Math.max(0.5, u.rate));
        speakTimers.push(setTimeout(done, safetyMs));
      } catch (e) {}
    }

    function stopSpeaking() {
      speakGen++;
      clearSpeakTimers();
      stopClip();
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
      duckAmbient(false);
    }

    // Warm up the system voice list early so the right female voice is ready on first Play
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
        if (window.speechSynthesis.addEventListener) {
          window.speechSynthesis.addEventListener('voiceschanged', function () {
            window.speechSynthesis.getVoices();
          });
        }
      }
    } catch (e) {}

    return {
      ensureCtx: ensureCtx, startAmbient: startAmbient, stopAmbient: stopAmbient,
      pauseAmbient: pauseAmbient, resumeAmbient: resumeAmbient, setVolume: setVolume,
      playChime: playChime, completeChime: completeChime, speak: speak, stopSpeaking: stopSpeaking
    };
  })();

  /* ───────────── STATE ───────────── */
  let activeTab = 'home';        // highlighted bottom-nav tab: home | explore | sleep
  let currentView = 'detail';    // visible screen: detail | explore | sleep
  let exploreCategory = 'All';
  let exploreQuery = '';
  const BASE_VOLUME = 0.7;

  const detail = {
    id: DAILY_ID,
    origin: 'home',
    narrator: 'aria',
    mins: 20,
    sound: 'none'
  };

  function validSound(s) { return PLAYER_SOUND_IDS.indexOf(s) !== -1 ? s : 'none'; }

  const DURATION_CHOICES = [3, 5, 10, 15, 20, 30];
  function durationOptions(s) {
    if (Array.isArray(s.durationOptions) && s.durationOptions.length) return s.durationOptions.slice();
    const idx = DURATION_CHOICES.indexOf(s.mins);
    const list = idx !== -1
      ? DURATION_CHOICES.slice(Math.max(0, idx - 1), Math.min(DURATION_CHOICES.length, idx + 2))
      : [Math.max(1, Math.round(s.mins / 2)), s.mins, Math.min(30, s.mins * 2)];
    const seen = {};
    list.concat([s.mins]).forEach(function (m) { seen[m] = true; });
    return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
  }

  function setDetailDefaults(id, origin) {
    const s = SESSION_MAP[id] || SESSION_MAP[DAILY_ID];
    detail.id = s.id;
    detail.origin = origin || 'explore';
    detail.narrator = 'aria';
    detail.mins = s.mins;
    detail.sound = validSound(s.sound);
  }

  function narratorAvatar(id) {
    const n = NARRATOR_MAP[id] || NARRATORS[0];
    if (n.off) return '&#9834;';
    return esc(n.name.charAt(0).toUpperCase());
  }

  /* ───────────── REUSABLE HTML ───────────── */
  function listCardHTML(s) {
    return `<button type="button" class="list-card" data-session="${s.id}">
      <span class="lc-icon" aria-hidden="true">${s.emoji}</span>
      <span class="lc-info">
        <span class="lc-title">${esc(s.title)}</span>
        <span class="lc-desc">${esc(s.desc)}</span>
        <span class="lc-meta"><span>⏱ ${s.mins} min</span><span>${s.category}</span></span>
      </span>
      <span class="lc-play" aria-hidden="true">${icon('play')}</span>
    </button>`;
  }

  /* ───────────── SESSION DETAIL (Daily calm style) ───────────── */
  function renderDetail() {
    const el = $('#screen-detail');
    if (!el) return;
    const s = SESSION_MAP[detail.id] || SESSION_MAP[DAILY_ID];
    const artKey = s.art || ART_BY_CATEGORY[s.category] || 'dawn';
    const durations = durationOptions(s);
    if (durations.indexOf(detail.mins) === -1) detail.mins = s.mins;
    if (!NARRATOR_MAP[detail.narrator]) detail.narrator = 'aria';
    detail.sound = validSound(detail.sound);
    const descHtml = s.detailDesc || esc(s.desc);

    const soundOptions = [{ id: 'none', label: 'No sound' }].concat(SOUNDS.map(function (x) {
      return { id: x.id, label: x.name };
    }));

    el.innerHTML = `
      <div class="detail-wrap">
        <a class="back-link-med detail-home" href="../index.html" target="_top">← PlayMixGames</a>
        <div class="detail-art">
          <img src="${ART[artKey] || ART.dawn}" alt="" draggable="false">
        </div>

        <div class="detail-main">
        <h1 class="detail-title">${esc(s.title)}</h1>
        <p class="detail-desc">${descHtml}</p>

        <div class="detail-pickers">
          <label class="picker">
            <span class="picker-avatar" id="detail-avatar" aria-hidden="true">${narratorAvatar(detail.narrator)}</span>
            <select id="detail-narrator" data-detail-field="narrator" aria-label="Narrator">
              ${NARRATORS.map(function (n) {
                return `<option value="${n.id}"${n.id === detail.narrator ? ' selected' : ''}>${esc(n.name)}</option>`;
              }).join('')}
            </select>
            <span class="picker-chev" aria-hidden="true">${icon('chev')}</span>
          </label>

          <label class="picker">
            <span class="picker-ico" aria-hidden="true">${icon('timer')}</span>
            <select id="detail-mins" data-detail-field="mins" aria-label="Duration">
              ${durations.map(function (m) {
                return `<option value="${m}"${m === detail.mins ? ' selected' : ''}>${m} min</option>`;
              }).join('')}
            </select>
            <span class="picker-chev" aria-hidden="true">${icon('chev')}</span>
          </label>

          <label class="picker picker-wide">
            <span class="picker-ico" aria-hidden="true">${icon('volume')}</span>
            <select id="detail-sound" data-detail-field="sound" aria-label="Background sound">
              ${soundOptions.map(function (o) {
                return `<option value="${o.id}"${o.id === detail.sound ? ' selected' : ''}>${esc(o.label)}</option>`;
              }).join('')}
            </select>
            <span class="picker-chev" aria-hidden="true">${icon('chev')}</span>
          </label>
        </div>

        <button type="button" class="detail-play" id="detail-play" aria-label="Play ${esc(s.title)}">
          ${icon('play')}<span>Play</span>
        </button>
        </div>

        <div class="detail-footer">
          <button type="button" class="detail-foot-btn" id="detail-back" aria-label="Back">
            ${icon('arrow-left')}
          </button>
          <button type="button" class="detail-foot-btn" id="detail-share" aria-label="Share this session">
            ${icon('share')}
          </button>
        </div>
      </div>
    `;
  }

  function playFromDetail() {
    const s = SESSION_MAP[detail.id];
    if (!s) return;
    const session = Object.assign({}, s, { mins: detail.mins, sound: detail.sound });
    openPlayer(session, { narrator: detail.narrator });
  }

  function detailBack() {
    if (detail.origin === 'home' && detail.id === DAILY_ID) switchTab('explore');
    else switchTab(detail.origin || 'explore');
  }

  function shareDetail() {
    const s = SESSION_MAP[detail.id];
    const url = 'https://playmixgames.in/Meditation/index.html';
    const data = {
      title: 'Meditation – ' + (s ? s.title : 'Daily calm'),
      text: 'Relax with guided meditation, breathing and sleep sounds on PlayMixGames.',
      url: url
    };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showToast('Link copied to clipboard');
      }).catch(function () { showToast(url); });
    } else {
      showToast(url);
    }
  }

  /* ───────────── EXPLORE ───────────── */
  function renderExplore() {
    const el = $('#screen-explore');
    if (!el) return;
    el.innerHTML = `
      <h1 class="screen-title">Explore</h1>
      <p class="screen-sub">${SESSIONS.length} guided sessions for calm, focus and better sleep.</p>
      <div class="search-box">
        ${icon('search')}
        <input id="explore-search" type="search" placeholder="Search sessions, e.g. sleep or breathe" autocomplete="off" value="${esc(exploreQuery)}" aria-label="Search sessions">
      </div>
      <div class="pill-row" id="explore-pills">
        ${CATEGORIES.map(function (c) {
          return `<button type="button" class="pill${c === exploreCategory ? ' active' : ''}" data-cat="${c}">${c}</button>`;
        }).join('')}
      </div>
      <div class="session-list" id="explore-results"></div>
    `;
    renderExploreResults();
  }

  function renderExploreResults() {
    const box = $('#explore-results');
    if (!box) return;
    const q = exploreQuery.trim().toLowerCase();
    const items = SESSIONS.filter(function (s) {
      const inCat = exploreCategory === 'All' || s.category === exploreCategory;
      const inQuery = !q || s.title.toLowerCase().indexOf(q) !== -1 || s.desc.toLowerCase().indexOf(q) !== -1 || s.category.toLowerCase().indexOf(q) !== -1;
      return inCat && inQuery;
    });
    box.innerHTML = items.length
      ? items.map(listCardHTML).join('')
      : `<div class="empty-state"><span class="big">🌙</span>No sessions found.<br>Try “sleep”, “breath” or “focus”.</div>`;
  }

  /* ───────────── SLEEP ───────────── */
  function renderSleep() {
    const el = $('#screen-sleep');
    if (!el) return;
    const sleepSessions = SESSIONS.filter(function (s) { return s.category === 'Sleep'; });
    el.innerHTML = `
      <h1 class="screen-title">Sleep &amp; wind down</h1>
      <p class="screen-sub">Soothing soundscapes and guided sleep meditations to help you rest deeply.</p>

      <h3 class="block-title" style="margin-top:2px">Soundscapes</h3>
      <div class="sound-grid">
        ${SOUNDS.map(function (s) {
          const on = sound.id === s.id;
          return `<button type="button" class="sound-card${on ? ' playing' : ''}" data-sound="${s.id}" aria-label="${esc(s.name)} soundscape">
            <span class="snd-state">${on && !sound.playing ? 'Paused' : 'Playing'}</span>
            <span class="snd-emoji" aria-hidden="true">${s.emoji}</span>
            <strong>${esc(s.name)}</strong>
            <small>${esc(s.desc)}</small>
          </button>`;
        }).join('')}
      </div>

      <div class="sleep-tip">
        <strong>💡 Sleep tip:</strong> Start a soundscape, choose a timer (30 minutes works great), and place your phone face down. The sound fades out gently when the timer ends.
      </div>

      <h3 class="block-title">Sleep meditations</h3>
      <div class="session-list">${sleepSessions.map(listCardHTML).join('')}</div>
    `;
  }

  /* ───────────── NAVIGATION ───────────── */
  function setView(view, tab) {
    currentView = view;
    activeTab = tab || (view === 'detail' ? 'home' : view);
    const isDetail = view === 'detail';
    $$('.screen').forEach(function (sec) {
      sec.classList.toggle('active', sec.dataset.screen === view);
    });
    $$('.nav-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.nav === activeTab);
    });
    document.body.classList.toggle('detail-mode', isDetail);
    const scroller = $('#screens');
    if (scroller) scroller.scrollTop = 0;
    if (isDetail) renderDetail();
    else if (view === 'explore') renderExplore();
    else if (view === 'sleep') renderSleep();
    updateMiniPlayer();
  }

  function switchTab(tab) {
    if (tab === 'home') {
      setDetailDefaults(DAILY_ID, 'home');
      setView('detail', 'home');
    } else if (tab === 'explore' || tab === 'sleep') {
      setView(tab, tab);
    } else {
      setDetailDefaults(DAILY_ID, 'home');
      setView('detail', 'home');
    }
  }

  function openDetail(id, origin) {
    if (!SESSION_MAP[id]) return;
    setDetailDefaults(id, origin || 'explore');
    setView('detail', detail.origin === 'home' ? 'home' : detail.origin);
  }

  /* ───────────── TOAST ───────────── */
  let toastTimer = null;
  function showToast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ───────────── SOUNDSCAPES ───────────── */
  const SOUND_BG = {
    rain: 'radial-gradient(120% 80% at 50% 0%, #1e3a8a 0%, #172554 46%, #070b1e 100%)',
    ocean: 'radial-gradient(120% 80% at 50% 0%, #0e7490 0%, #164e63 46%, #05121c 100%)',
    forest: 'radial-gradient(120% 80% at 50% 0%, #065f46 0%, #064e3b 46%, #04120f 100%)',
    fire: 'radial-gradient(120% 80% at 50% 0%, #9a3412 0%, #7c2d12 46%, #140806 100%)',
    pad: 'radial-gradient(120% 80% at 50% 0%, #5b21b6 0%, #312e81 46%, #080720 100%)'
  };
  const TIMER_OPTIONS = [
    { min: 15, label: '15 min' },
    { min: 30, label: '30 min' },
    { min: 60, label: '60 min' },
    { min: 0, label: 'Off' }
  ];

  const sound = { id: null, playing: false, elapsedMs: 0, runStart: null, timerMin: 30 };
  let lastSoundSec = -1;

  function soundElapsed(now) {
    const base = sound.elapsedMs;
    if (sound.playing && sound.runStart != null) return base + Math.max(0, now - sound.runStart);
    return base;
  }

  function startSound(id) {
    if (!SOUND_MAP[id]) return;
    Sound.ensureCtx();
    Sound.setVolume(BASE_VOLUME);
    Sound.startAmbient(id, 0.9);
    sound.id = id;
    sound.playing = true;
    sound.elapsedMs = 0;
    sound.runStart = performance.now();
    lastSoundSec = -1;
  }

  function pauseSound() {
    if (!sound.id || !sound.playing) return;
    sound.elapsedMs = soundElapsed(performance.now());
    sound.runStart = null;
    sound.playing = false;
    Sound.pauseAmbient();
  }

  function resumeSound() {
    if (!sound.id || sound.playing) return;
    Sound.ensureCtx();
    Sound.setVolume(BASE_VOLUME);
    Sound.resumeAmbient();
    sound.playing = true;
    sound.runStart = performance.now();
  }

  function stopSound(fadeMs) {
    Sound.stopAmbient(fadeMs || 350);
    sound.id = null;
    sound.playing = false;
    sound.elapsedMs = 0;
    sound.runStart = null;
    lastSoundSec = -1;
  }

  function timerFinished() {
    const overlay = $('#sound-overlay');
    if (overlay) overlay.hidden = true;
    stopSound(1500);
    showToast('🌙 Sleep timer finished — sweet dreams');
    if (activeTab === 'sleep') renderSleep();
    updateMiniPlayer();
  }

  function updateSoundUI(now) {
    if (!sound.id) return;
    const s = SOUND_MAP[sound.id];
    const el = soundElapsed(now);
    const total = sound.timerMin * 60000;

    if (total > 0 && el >= total) {
      timerFinished();
      return;
    }

    const secLeft = total > 0 ? Math.ceil((total - el) / 1000) : Math.floor(el / 1000);
    if (secLeft !== lastSoundSec) {
      lastSoundSec = secLeft;
      const overlayOpen = !$('#sound-overlay').hidden;
      if (overlayOpen) {
        const clockEl = $('#sound-clock');
        if (clockEl) clockEl.textContent = clock((total > 0 ? total - el : el) / 1000);
      }
      const mini = $('#mini-player');
      if (mini && !mini.hidden) {
        const mt = $('#mini-time');
        if (mt) mt.textContent = total > 0 ? 'Stops in ' + clock((total - el) / 1000) : clock(el / 1000);
      }
    }

    const prog = $('#sound-progress');
    if (prog && !$('#sound-overlay').hidden) {
      prog.style.width = (total > 0 ? Math.min(100, (el / total) * 100) : 100).toFixed(2) + '%';
    }
  }

  function updateSoundToggle() {
    const btn = $('#sound-toggle');
    if (!btn) return;
    const playing = !!sound.id && sound.playing;
    const pauseIco = btn.querySelector('.ico-pause');
    const playIco = btn.querySelector('.ico-play');
    if (pauseIco) pauseIco.hidden = !playing;
    if (playIco) playIco.hidden = playing;
    btn.setAttribute('aria-label', playing ? 'Pause soundscape' : 'Play soundscape');
  }

  function renderTimerChips() {
    const wrap = $('#timer-chips');
    if (!wrap) return;
    wrap.innerHTML = TIMER_OPTIONS.map(function (o) {
      return `<button type="button" class="timer-chip${o.min === sound.timerMin ? ' active' : ''}" data-timer="${o.min}" aria-pressed="${o.min === sound.timerMin}">${o.label}</button>`;
    }).join('');
  }

  function openSoundOverlay(id) {
    const overlay = $('#sound-overlay');
    if (!overlay) return;
    if (id && !SOUND_MAP[id]) return;
    if (id) {
      if (sound.id !== id) {
        stopSound(250);
        startSound(id);
      } else if (!sound.playing) {
        resumeSound();
      }
    }
    if (!sound.id) return;

    const s = SOUND_MAP[sound.id];
    $('#sound-art').textContent = s.emoji;
    $('#sound-title').textContent = s.name;
    $('#sound-desc').textContent = s.desc;
    $('#sound-bg').style.background = SOUND_BG[sound.id] || SOUND_BG.rain;
    $('#sound-volume').value = Math.round(BASE_VOLUME * 100);
    lastSoundSec = -1;
    renderTimerChips();
    updateSoundToggle();
    overlay.hidden = false;
    overlay.scrollTop = 0;
    updateMiniPlayer();
    updateSoundUI(performance.now());
  }

  function closeSoundOverlay() {
    const overlay = $('#sound-overlay');
    if (overlay) overlay.hidden = true;
    if (activeTab === 'sleep') renderSleep();
    updateMiniPlayer();
  }

  function updateMiniPlayer() {
    const mini = $('#mini-player');
    if (!mini) return;
    const overlayOpen = !$('#sound-overlay').hidden;
    const show = !!sound.id && sound.playing && !overlayOpen;
    mini.hidden = !show;
    if (show) {
      const s = SOUND_MAP[sound.id];
      $('#mini-emoji').textContent = s.emoji;
      $('#mini-title').textContent = s.name;
      const total = sound.timerMin * 60000;
      const el = soundElapsed(performance.now());
      $('#mini-time').textContent = total > 0 ? 'Stops in ' + clock((total - el) / 1000) : clock(el / 1000);
      lastSoundSec = -1;
    }
  }

  /* ───────────── SESSION PLAYER ───────────── */
  const PLAYER_SOUND_IDS = ['none'].concat(SOUNDS.map(function (s) { return s.id; }));
  const player = {
    open: false, session: null, playing: false, finished: false,
    elapsedMs: 0, runStart: null, step: -1, lastPhase: -1, lastSec: -1,
    sound: 'none', muted: false, narrator: 'aria'
  };

  function speakCue(text) {
    if (!text) return;
    const n = NARRATOR_MAP[player.narrator];
    if (n && !n.off) Sound.speak(text, n);
  }

  function playerElapsed(now) {
    const base = player.elapsedMs;
    if (player.playing && player.runStart != null) return base + Math.max(0, now - player.runStart);
    return base;
  }

  function renderSoundPicker() {
    const el = $('#sound-picker');
    if (!el) return;
    const chips = [{ id: 'none', emoji: '🔇', label: 'Off' }].concat(SOUNDS.map(function (s) {
      return { id: s.id, emoji: s.emoji, label: s.name };
    }));
    el.innerHTML = chips.map(function (c) {
      const on = player.sound === c.id;
      return `<button type="button" class="sound-chip${on ? ' active' : ''}" data-pick-sound="${c.id}" aria-pressed="${on}">${c.emoji} ${esc(c.label)}</button>`;
    }).join('');
  }

  function updatePlayerTransport() {
    const btn = $('#player-toggle');
    if (!btn) return;
    const pauseIco = btn.querySelector('.ico-pause');
    const playIco = btn.querySelector('.ico-play');
    if (pauseIco) pauseIco.hidden = !player.playing;
    if (playIco) playIco.hidden = player.playing;
    btn.setAttribute('aria-label', player.playing ? 'Pause session' : 'Resume session');

    const mute = $('#player-mute');
    if (mute) {
      mute.style.opacity = player.muted ? '0.45' : '1';
      mute.setAttribute('aria-pressed', player.muted ? 'true' : 'false');
    }
  }

  function openPlayer(input, opts) {
    const base = typeof input === 'string' ? SESSION_MAP[input] : input;
    if (!base) return;
    const s = Object.assign({}, base, { cues: (base.cues || []).slice() });
    const soundOverlay = $('#sound-overlay');
    if (soundOverlay) soundOverlay.hidden = true;
    if (sound.id) stopSound(250);
    Sound.stopSpeaking();
    Sound.ensureCtx();

    player.open = true;
    player.session = s;
    player.playing = false;
    player.finished = false;
    player.elapsedMs = 0;
    player.runStart = null;
    player.step = -1;
    player.lastPhase = -1;
    player.lastSec = -1;
    player.muted = false;
    player.narrator = (opts && opts.narrator) || 'aria';
    player.sound = PLAYER_SOUND_IDS.indexOf(s.sound) !== -1 ? s.sound : 'none';

    const nInfo = NARRATOR_MAP[player.narrator];
    const sInfo = SOUND_MAP[player.sound];
    const subParts = [s.mins + ' min'];
    if (nInfo && !nInfo.off) subParts.push(nInfo.name);
    if (sInfo) subParts.push(sInfo.name);
    $('#player-title').textContent = s.title;
    $('#player-sub').textContent = subParts.join(' · ');
    $('#player-cat').textContent = s.category;
    $('#player-emoji').textContent = s.emoji;
    $('#player-bg').style.background = CAT_BG[s.category] || CAT_BG.Meditation;
    $('#time-total').textContent = pad2(s.mins) + ':00';
    $('#time-elapsed').textContent = '00:00';
    $('#progress-fill').style.width = '0%';
    $('#cue-text').textContent = s.cues[0] || '';
    $('#player-body').hidden = false;
    $('#complete-body').hidden = true;
    $('#player-controls').hidden = false;
    $('#breath-label').textContent = 'Breathe in';
    const orb = $('#breath-orb');
    orb.style.transitionDuration = '0s';
    orb.style.transform = 'scale(.84)';
    $('#breath-stage').classList.remove('paused');

    renderSoundPicker();
    updatePlayerTransport();
    updateMiniPlayer();
    const overlay = $('#player');
    overlay.hidden = false;
    overlay.scrollTop = 0;

    startPlayerPlayback();
  }

  function startPlayerPlayback() {
    if (!player.session) return;
    const fresh = player.elapsedMs <= 0;
    player.playing = true;
    player.runStart = performance.now();
    Sound.ensureCtx();
    Sound.setVolume(player.muted ? 0 : BASE_VOLUME);
    if (player.sound !== 'none') Sound.startAmbient(player.sound, fresh ? 0.9 : 0.5);
    if (fresh) Sound.playChime(523.25, 2.0, 0.045);
    player.lastPhase = -1;
    player.lastSec = -1;
    const stage = $('#breath-stage');
    if (stage) stage.classList.remove('paused');
    updatePlayerTransport();
    updatePlayerTick(performance.now());
    if (!fresh && player.session.cues && player.step >= 0) {
      speakCue(player.session.cues[player.step]);
    }
  }

  function pausePlayer() {
    if (!player.playing || !player.session) return;
    const now = performance.now();
    const totalMs = player.session.mins * 60000;
    if (player.runStart != null) {
      player.elapsedMs = Math.min(totalMs, player.elapsedMs + Math.max(0, now - player.runStart));
      player.runStart = null;
    }
    player.playing = false;
    Sound.pauseAmbient();
    Sound.stopSpeaking();
    const orb = $('#breath-orb');
    if (orb) {
      try {
        const cur = getComputedStyle(orb).transform;
        orb.style.transitionDuration = '0s';
        orb.style.transform = cur;
      } catch (e) {}
    }
    const stage = $('#breath-stage');
    if (stage) stage.classList.add('paused');
    updatePlayerTransport();
  }

  function togglePlayer() {
    if (!player.open) return;
    if (player.finished) { restartPlayer(); return; }
    if (player.playing) pausePlayer(); else startPlayerPlayback();
  }

  function restartPlayer() {
    if (!player.session) return;
    player.elapsedMs = 0;
    player.finished = false;
    player.step = -1;
    player.lastPhase = -1;
    player.lastSec = -1;
    player.playing = false;
    player.runStart = null;
    $('#complete-body').hidden = true;
    $('#player-body').hidden = false;
    $('#player-controls').hidden = false;
    $('#progress-fill').style.width = '0%';
    $('#time-elapsed').textContent = '00:00';
    $('#cue-text').textContent = player.session.cues[0] || '';
    const orb = $('#breath-orb');
    orb.style.transitionDuration = '0s';
    orb.style.transform = 'scale(.84)';
    $('#breath-stage').classList.remove('paused');
    startPlayerPlayback();
  }

  function updatePlayerTick(now) {
    if (!player.open || !player.session || player.finished) return;
    const s = player.session;
    const totalMs = s.mins * 60000;
    const el = playerElapsed(now);
    if (el >= totalMs) {
      player.elapsedMs = totalMs;
      finishSession();
      return;
    }

    const sec = Math.floor(el / 1000);
    if (sec !== player.lastSec) {
      player.lastSec = sec;
      const te = $('#time-elapsed');
      if (te) te.textContent = pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60);
      const pf = $('#progress-fill');
      if (pf) pf.style.width = Math.min(100, (el / totalMs) * 100).toFixed(2) + '%';
    }

    const cues = s.cues || [];
    if (cues.length) {
      const idx = Math.min(cues.length - 1, Math.floor((el / totalMs) * cues.length));
      if (idx !== player.step) {
        player.step = idx;
        const cueEl = $('#cue-text');
        if (cueEl) {
          cueEl.textContent = cues[idx];
          cueEl.classList.remove('swap');
          void cueEl.offsetWidth;
          cueEl.classList.add('swap');
        }
        if (idx > 0) Sound.playChime(587.33, 1.4, 0.032);
        speakCue(cues[idx]);
      }
    }

    const b = s.breath || { in: 4, hold: 0, out: 6, hold2: 0 };
    const phases = [];
    if (b.in > 0) phases.push({ key: 0, label: 'Breathe in', dur: b.in, scale: 1.16 });
    if (b.hold > 0) phases.push({ key: 1, label: 'Hold', dur: b.hold, scale: 1.16 });
    if (b.out > 0) phases.push({ key: 2, label: 'Breathe out', dur: b.out, scale: 0.82 });
    if (b.hold2 > 0) phases.push({ key: 3, label: 'Hold', dur: b.hold2, scale: 0.82 });
    if (!phases.length) return;

    const cycle = phases.reduce(function (a, p) { return a + p.dur; }, 0) * 1000;
    let t = el % cycle;
    let ph = phases[phases.length - 1];
    let inPhase = 0;
    for (let i = 0; i < phases.length; i++) {
      const durMs = phases[i].dur * 1000;
      if (t < durMs) { ph = phases[i]; inPhase = t; break; }
      t -= durMs;
    }
    if (ph.key !== player.lastPhase) {
      player.lastPhase = ph.key;
      const orb = $('#breath-orb');
      if (orb) {
        orb.style.transitionDuration = Math.max(0.15, ph.dur - inPhase / 1000) + 's';
        orb.style.transform = 'scale(' + ph.scale + ')';
      }
      const bl = $('#breath-label');
      if (bl) bl.textContent = ph.label;
    }
  }

  function finishSession() {
    if (player.finished || !player.session) return;
    const s = player.session;
    player.finished = true;
    player.playing = false;
    player.runStart = null;
    player.elapsedMs = s.mins * 60000;
    Sound.stopAmbient(450);
    Sound.stopSpeaking();
    Sound.completeChime();

    $('#player-body').hidden = true;
    $('#player-controls').hidden = true;
    $('#complete-title').textContent = s.emoji + ' ' + s.title;
    $('#complete-note').textContent = s.category === 'Sleep'
      ? 'Sweet dreams. Let the calm carry you into rest.'
      : s.category === 'Kids'
        ? 'Wonderful job, superstar! You are calm and strong.'
        : s.category === 'Focus'
          ? 'Well done. Carry that clear focus into your next task.'
          : 'Take this calm with you into the rest of your day.';
    $('#complete-body').hidden = false;
  }

  function closePlayer() {
    if (!player.open) return;
    Sound.stopAmbient(300);
    Sound.stopSpeaking();
    player.open = false;
    player.playing = false;
    player.finished = false;
    player.runStart = null;
    player.elapsedMs = 0;
    player.session = null;
    $('#player').hidden = true;
    $('#player-body').hidden = false;
    $('#complete-body').hidden = true;
    $('#player-controls').hidden = false;
    if (currentView === 'sleep') renderSleep();
    else if (currentView === 'detail') renderDetail();
    updateMiniPlayer();
  }

  function selectPlayerSound(kind) {
    if (PLAYER_SOUND_IDS.indexOf(kind) === -1) return;
    player.sound = kind;
    player.muted = false;
    renderSoundPicker();
    updatePlayerTransport();
    if (player.playing) {
      Sound.setVolume(BASE_VOLUME);
      if (kind === 'none') Sound.stopAmbient(300);
      else Sound.startAmbient(kind, 0.5);
    }
  }

  function toggleMute() {
    player.muted = !player.muted;
    Sound.setVolume(player.muted ? 0 : BASE_VOLUME);
    updatePlayerTransport();
  }

  /* ───────────── EVENTS ───────────── */
  document.addEventListener('click', function (e) {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const nav = target.closest('[data-nav]');
    if (nav) { switchTab(nav.dataset.nav); return; }

    const mood = target.closest('[data-mood]');
    if (mood) {
      exploreCategory = mood.dataset.mood;
      exploreQuery = '';
      if (exploreCategory !== 'All' && CATEGORIES.indexOf(exploreCategory) === -1) exploreCategory = 'All';
      switchTab('explore');
      return;
    }

    const sessionBtn = target.closest('[data-session]');
    if (sessionBtn) {
      openDetail(sessionBtn.dataset.session, currentView === 'sleep' ? 'sleep' : 'explore');
      return;
    }

    if (target.closest('#detail-play')) { playFromDetail(); return; }
    if (target.closest('#detail-back')) { detailBack(); return; }
    if (target.closest('#detail-share')) { shareDetail(); return; }

    const catBtn = target.closest('[data-cat]');
    if (catBtn) {
      exploreCategory = catBtn.dataset.cat;
      $$('#explore-pills .pill').forEach(function (p) { p.classList.toggle('active', p.dataset.cat === exploreCategory); });
      renderExploreResults();
      return;
    }

    const pick = target.closest('[data-pick-sound]');
    if (pick) { selectPlayerSound(pick.dataset.pickSound); return; }

    const sndBtn = target.closest('[data-sound]');
    if (sndBtn) { openSoundOverlay(sndBtn.dataset.sound); return; }

    const timerBtn = target.closest('[data-timer]');
    if (timerBtn) {
      sound.timerMin = Number(timerBtn.dataset.timer) || 0;
      renderTimerChips();
      lastSoundSec = -1;
      updateSoundUI(performance.now());
      return;
    }

    if (target.closest('#mini-player')) { openSoundOverlay(); return; }
    if (target.closest('#sound-close')) { closeSoundOverlay(); return; }
    if (target.closest('#sound-toggle')) {
      if (sound.playing) pauseSound(); else resumeSound();
      updateSoundToggle();
      updateMiniPlayer();
      return;
    }
    if (target.closest('#player-close') || target.closest('#complete-done')) { closePlayer(); return; }
    if (target.closest('#player-toggle')) { togglePlayer(); return; }
    if (target.closest('#player-restart')) { restartPlayer(); return; }
    if (target.closest('#player-mute')) { toggleMute(); return; }
  });

  document.addEventListener('input', function (e) {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (t.id === 'explore-search') {
      exploreQuery = t.value;
      renderExploreResults();
    } else if (t.id === 'sound-volume') {
      const v = Math.max(0, Math.min(100, Number(t.value) || 0)) / 100;
      Sound.setVolume(v);
    }
  });

  document.addEventListener('change', function (e) {
    const t = e.target;
    if (!(t instanceof Element) || !t.dataset || !t.dataset.detailField) return;
    const field = t.dataset.detailField;
    if (field === 'mins') detail.mins = Number(t.value) || detail.mins;
    else if (field === 'narrator') {
      detail.narrator = NARRATOR_MAP[t.value] ? t.value : 'aria';
      const av = $('#detail-avatar');
      const n = NARRATOR_MAP[detail.narrator];
      if (av && n) {
        av.textContent = n.off ? '♪' : n.name.charAt(0).toUpperCase();
        av.classList.toggle('off', !!n.off);
      }
    }
    else if (field === 'sound') detail.sound = validSound(t.value);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('#player').hidden) closePlayer();
    else if (!$('#sound-overlay').hidden) closeSoundOverlay();
  });

  /* ───────────── MAIN LOOP ───────────── */
  function tick() {
    const now = performance.now();
    if (player.open) updatePlayerTick(now);
    if (sound.id) updateSoundUI(now);
  }

  /* ───────────── INIT ───────────── */
  switchTab('home');
  setInterval(tick, 200);
})();
