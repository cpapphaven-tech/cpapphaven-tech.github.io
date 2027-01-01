/* My Friend: a small rule-based companion. Nothing typed here is sent anywhere. */
(() => {
  const $ = (id) => document.getElementById(id);
  const S = window.SCRIPT;
  const KEY = 'pmg-myfriend-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* first visit */ }
  const fresh = () => ({ name: '', voice: 'girl', sound: true, ready: false, chat: [], days: {}, trusted: { name: '', phone: '' }, careUntil: 0, theme: '' });
  saved = { ...fresh(), ...saved };
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private window */ } };
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = () => (saved.days[iso()] ||= { mood: '', tasks: [{ t: '', done: false }, { t: '', done: false }, { t: '', done: false }], good: '' });
  const inCare = () => Date.now() < saved.careUntil;

  // ── Understanding (keywords, in English and Hinglish) ──
  const CRISIS = /suicid|sucide|kill(ing)? (myself|me)\b|end(ing)? (my life|it all|everything)|(want(ed)?|wish) (to|i could) (die|disappear)\b|wanna die\b|wish i (was|were) dead|(better|rather) (be )?dead|don'?t (want|wish) to (live|be alive|wake up|exist)|no (reason|point) (to|in) (live|living)|self[- ]?harm|(hurt|harm|cut|burn)(ing|ting)? myself|better off without me|can'?t go on|take my (own )?life|overdos|hang(ing)? myself|jump off|marna (chaht|hai)|mar ?jan[ae]|mar jau|aatmahatya|khudkushi|jeena nahi|आत्महत्या|मरना चाहत|ખુદકુશી|આત્મહત્યા|મરી જવું/i;
  const UNSAFE = /(hits?|beats?|beating|hitting|abus(es|ed|ing)|threaten(s|ed|ing)?|molest|rape|stalk)(ing)? ?(me|us)\b|being (abused|beaten|hit|threatened|stalked)|domestic violence|i am not safe|i'?m not safe|unsafe at home/i;
  const FOOD = /anorexi|bulimi|purg(e|ing)|throw(ing)? up (after|my food)|vomit(ing)? after (eating|food)|starv(e|ing) myself|stop(ped)? eating|not eating|binge|laxative|hate my body/i;
  const TOPICS = [
    ['sleep', /sleep|insomnia|awake|neend|nightmare/i],
    ['anxious', /anxi|worr|panic|scared|afraid|nervous|tension|dar lag|fear/i],
    ['stress', /stress|pressure|overwhelm|burn ?out|too much|exhaust|tired|thak/i],
    ['lonely', /lonely|alone|no friends|nobody|akela|isolat|miss(ing)? /i],
    ['angry', /angry|anger|furious|irritat|annoy|frustrat|gussa|hate (him|her|them)/i],
    ['confused', /confus|decide|decision|don'?t know what|stuck|choose|samajh nahi/i],
    ['motivation', /motivat|lazy|procrastinat|putting off|can'?t start|no energy|bored/i],
    ['confidence', /confiden|not good enough|failure|failed|useless|shy|self[- ]?doubt|doubt(ing)? myself/i],
    ['relation', /fight|argu|breakup|broke up|divorce|husband|wife|boyfriend|girlfriend|parents|relationship|friend/i],
    ['study', /exam|study|studies|office|boss|work|job|deadline|college|school|padhai/i],
    ['plan', /plan|schedule|to-?do|organi[sz]e|routine/i],
    ['low', /sad|low\b|depress|unhappy|cry|upset|hurt|empty|hopeless|udaas|dukhi|bad day|not (good|well|ok|okay|fine|happy)/i],
    ['good', /happy|great|good|awesome|excited|nice|proud|khush|achha|better/i],
    ['thanks', /thank|thanks|bye|good ?night|dhanyavad|shukriya/i]
  ];
  let pending = null, turn = 0;

  function replyTo(text) {
    const t = text.toLowerCase().replace(/[’‘]/g, "'");
    if (CRISIS.test(t)) { saved.careUntil = Date.now() + 48 * 36e5; pending = null; return { say: S.crisis }; }
    if (UNSAFE.test(t)) { saved.careUntil = Date.now() + 48 * 36e5; pending = null; return { say: S.unsafe }; }
    if (FOOD.test(t)) { pending = null; return { say: S.food }; }
    if (t === 'i am with someone now' && inCare()) return { say: S.withSomeone };
    if (inCare()) return { say: S.care[turn++ % S.care.length] };
    let found = TOPICS.find(([, re]) => re.test(t))?.[0];
    if (found === 'good' && /\b(not|no|never)\b|n't/.test(t)) found = 'low';     // "I don't feel good" 
    // An answer to my question gets the advice, even if it mentions another word like "work"
    if (pending && !['low', 'thanks'].includes(found)) {
      const topic = pending;
      pending = null;
      return { say: S.topics[topic].help, topic };
    }
    if (found) {
      pending = S.topics[found].help ? found : null;
      return { say: S.topics[found].ask };
    }
    return { say: S.fallback[turn++ % S.fallback.length] };
  }

  // ── Voice ───────────────────────────────────────
  let player = null;
  function hush() {
    player?.pause();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  function phoneVoice(text) {
    if (!('speechSynthesis' in window)) return;
    const girl = saved.voice === 'girl';
    const hint = girl ? /female|samantha|zira|neerja|heera|veena|aria|ava|swara|karen|moira/i : /\bmale|david|ravi|rishi|daniel|prabhat|mark|guy|alex|fred/i;
    const english = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
    const match = english.find((v) => v.lang === 'en-IN' && hint.test(v.name)) || english.find((v) => hint.test(v.name));
    const u = new SpeechSynthesisUtterance(text.replace(/\b(14416|112|181|1098)\b/g, (n) => n.split('').join(' ')));
    u.lang = 'en-IN';
    if (match) u.voice = match;
    u.pitch = match ? 1 : girl ? 1.25 : 0.7;     // without a named voice, pitch tells the two apart
    u.rate = 0.95;
    speechSynthesis.speak(u);
  }
  function speak(text) {
    hush();
    const file = window.VOICE_FILES?.[saved.voice]?.[text];
    if (!file) { phoneVoice(text); return; }
    player = new Audio(file);
    player.play().catch(() => phoneVoice(text));
  }
  addEventListener('pagehide', hush);

  // ── Chat ────────────────────────────────────────
  function showHelp() {
    const care = inCare();
    $('help').hidden = !care;
    $('bottom-ad').style.visibility = care ? 'hidden' : '';     // no adverts beside a crisis message
    const { name, phone } = saved.trusted;
    $('trusted').replaceChildren(...(phone ? [
      el('a', { href: `tel:${phone}`, textContent: `📞 ${name || 'Someone I trust'}` }),
      el('a', { href: `sms:${phone}?body=${encodeURIComponent('I am not safe and I need help now. Please call me or come to me.')}`, textContent: '✉️ Ask them to come' })
    ] : []));
    placeHelp();
    chips();
  }
  // In the chat the call buttons stay beside the message box; elsewhere they sit under the tabs
  function placeHelp() {
    if ($('view-chat').hidden) document.querySelector('.tabs').after($('help'));
    else $('composer').prepend($('help'));
    $('composer').style.bottom = inCare() ? '0' : '';
  }

  function bubble(m) {
    const box = el('div', { className: `msg ${m.me ? 'me' : ''}`, textContent: m.text });
    if (!m.me) box.append(el('button', { type: 'button', textContent: '🔊', ariaLabel: 'Hear this', onclick: () => speak(m.text) }));
    return box;
  }
  const actionsFor = {
    stress: [['🌬️ Breathe with me', 'calm']], anxious: [['🌬️ Breathe with me', 'calm']], angry: [['🌬️ Breathe with me', 'calm']],
    plan: [['📝 Open My Day', 'day']], motivation: [['📝 Add it to My Day', 'day']], good: [['📝 Write it down', 'day']], study: [['📝 Open My Day', 'day']]
  };
  function add(me, text) {
    const m = { me, text };
    saved.chat = [...saved.chat, m].slice(-60);
    $('log').append(bubble(m));
    return m;
  }
  function say(text, topic) {
    add(false, text);
    if (actionsFor[topic]) $('log').append(el('div', { className: 'actions' }, ...actionsFor[topic].map(([label, tab]) => el('button', { type: 'button', textContent: label, onclick: () => open(tab) }))));
    if (saved.sound) speak(text);
  }
  function send(text) {
    text = text.trim();
    if (!text) return;
    add(true, text);
    const r = replyTo(text);
    say(r.say, r.topic);
    store();
    showHelp();
    scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }
  function chips() {
    const list = inCare()
      ? ['I am with someone now', 'I still feel unsafe']
      : ['I feel low', 'I am stressed', 'I am worried', 'I cannot sleep', 'I feel lonely', 'I am angry', 'I am confused', 'I need motivation', 'I doubt myself', 'Plan my day', 'Something good happened'];
    $('chips').replaceChildren(...list.map((t) => el('button', { type: 'button', textContent: t, onclick: () => send(t) })));
  }
  $('form').onsubmit = (e) => {
    e.preventDefault();
    send($('text').value);
    $('text').value = '';
  };

  // ── My Day ──────────────────────────────────────
  const MOODS = [['😢', 'Very low'], ['🙁', 'Low'], ['😐', 'Okay'], ['🙂', 'Good'], ['😄', 'Great']];
  function myDay() {
    const d = day();
    const moods = el('div', { className: 'moods' }, ...MOODS.map(([face, label]) => el('button', {
      type: 'button', textContent: face, ariaLabel: label, className: d.mood === face ? 'on' : '',
      onclick: () => { d.mood = face; store(); myDay(); }
    })));
    const tasks = d.tasks.map((task, i) => {
      const tick = el('input', { type: 'checkbox', checked: task.done, ariaLabel: 'Done' });
      tick.onchange = () => { task.done = tick.checked; store(); };
      const text = el('input', { type: 'text', value: task.t, maxLength: 80, placeholder: ['Most important thing', 'Second thing', 'One kind thing for myself'][i] });
      text.oninput = () => { task.t = text.value; store(); };
      return el('div', { className: 'task' }, tick, text);
    });
    const good = el('input', { type: 'text', className: 'wide', value: d.good, maxLength: 160, placeholder: 'Something that went well' });
    good.oninput = () => { d.good = good.value; store(); };
    $('view-day').replaceChildren(
      el('div', { className: 'panel' }, el('h2', { textContent: 'How are you today?' }), moods,
        ...(d.mood === '😢' ? [el('p', { textContent: 'I am sorry it is this hard. You can talk to a person on Tele-MANAS, 14416.' })] : [])),
      el('div', { className: 'panel' }, el('h2', { textContent: 'My three things' }), ...tasks),
      el('div', { className: 'panel' }, el('h2', { textContent: 'One good thing' }), good)
    );
  }

  // ── Calm ────────────────────────────────────────
  let breathing = null;
  function stopBreathing() {
    clearTimeout(breathing);
    breathing = null;
    $('circle').style.transform = 'scale(.6)';
    $('breath-text').textContent = 'Breathe in for 4, out for 6.';
    $('breathe').textContent = 'Start';
  }
  function breath(round, inhale) {
    if (round === 6) { stopBreathing(); $('breath-text').textContent = 'Well done. How do you feel now?'; return; }
    const secs = inhale ? 4 : 6;
    $('circle').style.transitionDuration = `${secs}s`;
    $('circle').style.transform = inhale ? 'scale(1)' : 'scale(.6)';
    $('breath-text').textContent = inhale ? 'Breathe in…' : 'Breathe out…';
    breathing = setTimeout(() => breath(inhale ? round : round + 1, !inhale), secs * 1000);
  }
  $('breathe').onclick = () => { if (breathing) { stopBreathing(); return; } $('breathe').textContent = 'Stop'; breath(0, true); };

  // ── Me ──────────────────────────────────────────
  function reminder(time) {
    const [h, m] = time.split(':');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PlayMixGames//My Friend//EN', 'BEGIN:VEVENT', `UID:myfriend-${Date.now()}@playmixgames.in`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART:${iso().replace(/-/g, '')}T${h}${m}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
      'SUMMARY:Check in with My Friend', 'URL:https://playmixgames.in/MyFriend/index.html', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Check in with My Friend', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    el('a', { href: url, download: 'my-friend-reminder.ics' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function me() {
    const name = el('input', { className: 'wide', value: saved.name, maxLength: 30, placeholder: 'Your name' });
    name.oninput = () => { saved.name = name.value.trim(); store(); };
    const voices = el('div', { className: 'pick' }, ...[['girl', '👩 Girl voice'], ['boy', '👨 Boy voice']].map(([v, label]) => el('button', {
      type: 'button', textContent: label, className: saved.voice === v ? 'on' : '',
      onclick: () => { saved.voice = v; store(); me(); speak(S.voiceTest); }
    })));
    const who = el('input', { className: 'wide', value: saved.trusted.name, maxLength: 30, placeholder: 'Name of someone you trust' });
    const phone = el('input', { className: 'wide', type: 'tel', value: saved.trusted.phone, maxLength: 16, placeholder: 'Their phone number' });
    who.oninput = () => { saved.trusted.name = who.value; store(); showHelp(); };
    phone.oninput = () => { saved.trusted.phone = phone.value.replace(/[^\d+]/g, ''); store(); showHelp(); };
    const time = el('input', { type: 'time', value: '20:00', ariaLabel: 'Reminder time' });
    const history = Object.entries(saved.days).filter(([, d]) => d.mood).sort().slice(-14);
    $('view-me').replaceChildren(
      el('div', { className: 'panel' }, el('h2', { textContent: 'My name' }), name, el('h2', { textContent: 'Voice' }), voices),
      el('div', { className: 'panel' }, el('h2', { textContent: 'Someone I trust' }), who, phone, el('p', { className: 'note', textContent: 'Shown as a call button when things are hard.' })),
      el('div', { className: 'panel' }, el('h2', { textContent: 'Daily check-in reminder' }), time, ' ',
        el('button', { type: 'button', textContent: 'Add to my calendar', onclick: () => reminder(time.value || '20:00') })),
      el('div', { className: 'panel' }, el('h2', { textContent: 'My mood, last days' }),
        el('div', { className: 'history' }, ...(history.length ? history.map(([date, d]) => el('div', {}, el('b', { textContent: d.mood }), date.slice(8) + '/' + date.slice(5, 7))) : ['Pick a mood in My Day.']))),
      el('div', { className: 'panel' }, el('button', { type: 'button', className: 'wide', textContent: '🗑️ Delete everything on this device', onclick: () => {
        if (!confirm('Delete your chat, plans, moods and contact from this device?')) return;
        try { localStorage.removeItem(KEY); } catch (e) { /* nothing */ }
        location.reload();
      } }))
    );
  }

  // ── Screens, sound, theme ───────────────────────
  function open(tab) {
    stopBreathing();
    for (const v of ['chat', 'day', 'calm', 'me']) $(`view-${v}`).hidden = v !== tab;
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    if (tab === 'day') myDay();
    if (tab === 'me') me();
    placeHelp();
    scrollTo(0, 0);
  }
  document.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => open(b.dataset.tab); });

  const system = matchMedia('(prefers-color-scheme: dark)');
  function looks() {
    const dark = saved.theme ? saved.theme === 'dark' : system.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('theme').textContent = dark ? '☀️' : '🌙';
    $('theme').ariaLabel = dark ? 'Light mode' : 'Dark mode';
    $('sound').textContent = saved.sound ? '🔊 Voice on' : '🔇 Voice off';
  }
  $('theme').onclick = () => { saved.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; store(); looks(); };
  $('sound').onclick = () => { saved.sound = !saved.sound; if (!saved.sound) hush(); store(); looks(); };
  system.addEventListener('change', looks);

  // Keep the ad on a separate origin so its scripts cannot read this page or its saved data.
  function advert() {
    if (/^(localhost|127\.|192\.168\.)/.test(location.hostname) || location.protocol === 'file:') {
      $('bottom-ad').textContent = 'Ad space (shows on the live site)';
      return;
    }
    const frame = el('iframe', { title: 'Advertisement', scrolling: 'no' });
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    frame.src = 'https://cpapphaven-tech.github.io/ad-bottom.html';
    $('bottom-ad').append(frame);
  }

  // ── Start ───────────────────────────────────────
  function greet() {
    const hour = new Date().getHours();
    const time = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    $('log').append(bubble({ me: false, text: `${time}${saved.name ? `, ${saved.name}` : ''}.` }));
    if (!inCare()) $('log').append(bubble({ me: false, text: S.hello }));
    else $('log').append(bubble({ me: false, text: S.care[0] }));
  }
  function start() {
    $('setup').hidden = true;
    $('view-chat').hidden = false;
    document.querySelector('.tabs').hidden = false;
    $('log').replaceChildren(...saved.chat.map(bubble));
    if (!saved.chat.length) greet();
    open('chat');
    showHelp();
  }
  document.querySelectorAll('#setup [data-voice]').forEach((b) => {
    b.classList.toggle('on', b.dataset.voice === saved.voice);
    b.onclick = () => {
      saved.voice = b.dataset.voice;
      document.querySelectorAll('#setup [data-voice]').forEach((x) => x.classList.toggle('on', x === b));
      speak(S.voiceTest);
    };
  });
  $('start').onclick = () => {
    saved.name = $('setup-name').value.trim();
    saved.ready = true;
    store();
    start();
    if (saved.sound) speak(S.hello);
  };
  looks();
  advert();
  if (saved.ready) start();
  else {
    $('setup').hidden = false;
    $('view-chat').hidden = true;
    document.querySelector('.tabs').hidden = true;
  }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
