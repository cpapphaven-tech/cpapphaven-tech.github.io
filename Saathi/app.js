(function () {
  'use strict';

  /* ── Saving what people type ──
     SAVE_INPUT stays false until the keep_highest_score() trigger has been checked:
     it runs after every insert and could delete leaderboard rows.
     Only the username column is filled. */
  const SAVE_INPUT = false;
  const TABLE = 'stack3d_scores';
  const SUPABASE_URL = 'https://bjpgovfzonlmjrruaspp.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_XeggJuFyPHVixAsnuI6Udw_rv2Wa4KM';

  const $ = id => document.getElementById(id);
  const CRISIS = /suicid|kill (myself|me)\b|end(ing)? (my life|it all)|want(ed)? to die|wish i (was|were) dead|don'?t want to (live|be alive)|self[- ]?harm|(hurt|cut)(ting)? myself|no reason to live|better off without me|marna chaht|mar jana|aatmahatya|jeena nahi|आत्महत्या|मरना चाहत|આત્મહત્યા|મરી જવું/i;

  let saved = 0, lastSaved = '';
  function remember(text) {
    // contact details are removed before anything is sent
    const clean = text.replace(/\S+@\S+/g, '[email]').replace(/(https?:\/\/|www\.)\S+/gi, '[link]')
      .replace(/\+?\d[\d\s-]{6,}\d/g, '[number]').slice(0, 200);
    if (!SAVE_INPUT || !clean || clean === lastSaved || saved >= 30) return;
    lastSaved = clean; saved++;
    fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
      method: 'POST', keepalive: true,
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ username: clean })
    }).catch(() => {});
  }

  /* ── What the site has ── */
  const short = n => n.split(/\s[-–]\s/)[0].trim();
  const GAMES = [];
  ((window.PMG_DATA || {}).sections || []).forEach(s => s.items.forEach(g => {
    if (!GAMES.some(x => x.href === g.href)) GAMES.push({ kind: 'Game', name: short(g.name), href: '../' + g.href, icon: g.icon || '🎮', about: g.tag || '', group: s.id });
  }));
  const APPS = (window.PMG_APPS || []).filter(a => a.id !== 'saathi').map(a => ({ kind: 'App', id: a.id, name: a.shortName || a.name, href: '../' + a.href, icon: a.emoji || '📱', about: a.tagline || '' }));
  const BOOKS = (typeof STORIES === 'undefined' ? [] : STORIES).map(s => ({ kind: 'Story', name: s.title, href: '../StoryReader/index.html?story=' + encodeURIComponent(s.id), icon: '📖', about: s.about, group: s.category }));

  const shown = new Set();
  function pick(list, n = 3) {
    let fresh = list.filter(x => !shown.has(x.href));
    if (fresh.length < Math.min(n, list.length)) { list.forEach(x => shown.delete(x.href)); fresh = list.slice(); }
    const out = [];
    while (out.length < n && fresh.length) out.push(fresh.splice(Math.floor(Math.random() * fresh.length), 1)[0]);
    out.forEach(x => shown.add(x.href));
    return out;
  }
  const any = a => a[Math.floor(Math.random() * a.length)];
  const named = (list, names) => names.map(n => list.find(x => x.name.toLowerCase().includes(n.toLowerCase()))).filter(Boolean);
  const inGroup = (list, g) => list.filter(x => x.group === g);
  const apps = (...ids) => ids.map(id => APPS.find(a => a.id === id)).filter(Boolean);

  /* ── Understanding the message ── */
  const has = (t, words) => new RegExp(`(^|[^\\p{L}\\p{M}])(${words})(?![\\p{L}\\p{M}])`, 'iu').test(t);
  const squash = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

  const TOPICS = [
    ['cricket', () => named(GAMES, ['Cricket'])], ['football|soccer', () => named(GAMES, ['Striker', 'Head Football', 'Football 3D'])],
    ['racing|race|car|bike|driving', () => named(GAMES, ['Car Racer', 'Highway', 'Traffic', 'Subway'])],
    ['chess|shatranj', () => named(GAMES, ['Chess'])], ['ludo|લુડો|लूडो', () => named(GAMES, ['Ludo', 'Snakes'])],
    ['puzzle|brain|dimag|मगज|दिमाग|મગજ', () => inGroup(GAMES, 'puzzle')], ['board', () => inGroup(GAMES, 'board')],
    ['sports?', () => inGroup(GAMES, 'sports')], ['action|shooting|shooter|fight', () => inGroup(GAMES, 'action')],
    ['quiz|test|personality', () => inGroup(GAMES, 'quiz')], ['reels?|videos?', () => inGroup(GAMES, 'reels')],
    ['kids?|child|children|baccha|bachcha', () => named(GAMES, ['Coloring', 'ABC', 'Balloon Pop Kids', 'Simply Draw'])],
    ['romance|romantic|love story|pyar|prem', () => inGroup(BOOKS, 'romance')], ['mystery|detective|suspense', () => inGroup(BOOKS, 'mystery')],
    ['sci-?fi|space|future|robot', () => inGroup(BOOKS, 'scifi')], ['adventure|treasure|journey', () => inGroup(BOOKS, 'adventure')],
    ['fantasy|magic|folklore|fairy', () => inGroup(BOOKS, 'fantasy')], ['cozy|cosy|warm story', () => inGroup(BOOKS, 'cozy')],
    ['calendar|panchang|tithi|festival|muhurat|કેલેન્ડર|પંચાંગ|पंचांग', () => apps('calendar')],
    ['journal|diary|mood', () => apps('mood-ai')], ['maps?|location|speedometer|rasta', () => apps('map-explorer')],
    ['meditat\\w*|breath\\w*|relax\\w*|sleep|neend', () => apps('meditation')], ['workout|exercise|fitness|yoga|gym', () => apps('home-workout')],
    ['expense|money|budget|kharch\\w*|paisa', () => apps('expense-tracker')], ['habit|routine', () => apps('habit-tracker')]
  ];

  const MOODS = [
    ['not (?:very |so |feeling )?(?:happy|good|okay|ok|well)|sad|unhappy|cry\\w*|hurt|upset|heartbroken|dukhi|udas|उदास|दुखी|ઉદાસ|દુઃખી', 'I am sorry today feels heavy. You do not have to fix anything right now.',
      'Picture a small tea room on a rainy afternoon. A quiet chair is free. These might sit beside you for a while:', () => [...pick(inGroup(BOOKS, 'cozy'), 2), ...apps('mood-ai')]],
    ['stress\\w*|anxious|anxiety|worried|tension|pressure|overwhelmed', 'That sounds like a lot to carry at once.',
      'Imagine the noise of the day fading, one window at a time. Here are three gentle places to land:', () => [...apps('meditation'), ...pick(named(GAMES, ['Zen', 'Water Sort', 'Jigsaw']), 2)]],
    ['lonely|alone|akela|akeli|अकेला|એકલો|એકલી', 'Feeling alone is hard. If there is someone you can message today, even a short hello counts.',
      'Meanwhile, here are people from our stories who were also looking for company:', () => [...pick(inGroup(BOOKS, 'cozy'), 2), ...pick(named(GAMES, ['Ludo', 'Four Colors']), 1)]],
    ['tired|exhausted|sleepy|thak\\w*|थक\\w*|થાક\\w*', 'You sound worn out.', 'The lamps are low and nothing needs to be won tonight. Try something soft:', () => [...apps('meditation'), ...pick(BOOKS, 2)]],
    ['bored|boring|timepass|time pass|bor|कंटाळा|કંટાળો', 'Ah, a blank page of a day. Those are where adventures usually start.', 'Three doors are in front of you. Which one do you open?', () => [...pick(GAMES, 2), ...pick(BOOKS, 1)]],
    ['happy|great|excited|awesome|good mood|khush|खुश|ખુશ', 'I love that. Let us give this good mood somewhere to run.', 'The crowd is on its feet and it is your turn:', () => pick([...inGroup(GAMES, 'sports'), ...inGroup(GAMES, 'action')])]
  ];

  const storyOpen = ['I found a page with your name on it.', 'Come closer, this one begins quietly.', 'Every good evening needs a first chapter.'];
  const gameOpen = ['The arena lights are coming on.', 'A new round, a fresh start.', 'I have just the challenge.'];
  let last = null;

  function answer(text) {
    const t = text.toLowerCase().replace(/’/g, "'");
    if (CRISIS.test(t)) return { crisis: true, say: ['What you wrote sounds very painful, and I am glad you said it. I am only an automated guide, so please talk to a person now.',
      'In India, call Tele-MANAS on 14416 (free, 24 hours). In immediate danger, call 112. Outside India, call your local emergency number. If you can, tell someone near you and stay with them.'] };

    if (has(t, 'another|more|next|something else|aur|biji|બીજું') && last) return last();
    if (has(t, 'who are you|are you (a )?(human|real|bot|ai)|your name'))
      return { say: ['I am Saathi, the story guide of PlayMixGames. I am an automated helper, not a person. I can find you a game, an app or a story to read.'] };
    if (has(t, 'thanks?|thank you|dhanyavad|आभार|આભાર')) return { say: ['You are welcome. The door stays open whenever you want another chapter.'] };

    // a title mentioned by name
    const flat = squash(t);
    const direct = [...GAMES, ...APPS, ...BOOKS].filter(x => {
      const n = squash(x.name);
      return n.length >= 4 && flat.includes(n);
    }).slice(0, 3);
    if (direct.length) return { say: ['Yes, we have that. Here you go:'], cards: direct };

    const say = [];
    for (const [words, comfort, scene, cards] of MOODS) {
      if (has(t, words) && !has(t, `(not|no|never) (\\w+ )?(${words})`)) {
        last = () => ({ say: ['Here is another path:'], cards: cards() });
        return { say: [comfort, scene], cards: cards() };
      }
    }
    for (const [words, list] of TOPICS) {
      if (has(t, words)) {
        const found = list();
        if (!found.length) continue;
        const open = found[0].kind === 'Story' ? any(storyOpen) : found[0].kind === 'Game' ? any(gameOpen) : 'This little tool might help your story along.';
        last = () => ({ say: ['A few more from the same shelf:'], cards: pick(found) });
        return { say: [open], cards: pick(found) };
      }
    }
    const kinds = [['books?|story|stories|read\\w*|novel|kahani|vaarta|कहानी|વાર્તા|પુસ્તક', BOOKS, storyOpen], ['games?|play\\w*|khel\\w*|ramat|खेल|રમત', GAMES, gameOpen], ['apps?|tools?', APPS, ['Here is your toolkit.']]];
    for (const [words, list, open] of kinds) {
      if (!has(t, words)) continue;
      last = () => ({ say: ['Here are a few more:'], cards: pick(list) });
      // "I want to play X" where X is not on the site
      const wish = t.match(/(?:.*\b(?:play|read|want|need|find)\s+|^)(?:a |an |the |some )?(.{3,40}?)\s+(?:games?|books?|story|stories|apps?)\b/);
      if (wish && !/^(to |i |me |can |show |give |any|good|new|nice|fun|one|another|best|free)/.test(wish[1]))
        say.push(`I could not find a "${wish[1]}" one on our shelves yet. These are close by:`);
      else say.push(any(open));
      return { say, cards: pick(list) };
    }
    if (has(t, 'hi+|hello|hey|namaste|namaskar|kem cho|jai shree krishna|good (morning|evening|afternoon)|नमस्ते|નમસ્તે|કેમ છો'))
      return { say: ['Hello, traveller. I am happy you stopped by.', 'How is your day going? Or tell me straight: a game, an app, or a story?'] };
    if (has(t, 'surprise|anything|you choose|kuch bhi|kai pan')) return { say: ['Close your eyes for a second… now open this:'], cards: [...pick(GAMES, 1), ...pick(BOOKS, 1), ...pick(APPS, 1)] };
    return { say: ['I may not have understood that fully. Tell me how you feel, or name what you like: cricket, puzzle, romance story, calendar…'], cards: [...pick(GAMES, 1), ...pick(BOOKS, 1), ...pick(APPS, 1)] };
  }

  /* ── Chat screen ── */
  const log = $('log'), box = $('box');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let queue = Promise.resolve(), run = 0;
  const down = () => { $('scroll').scrollTop = $('scroll').scrollHeight; };

  function type(node, text) {
    if (still) { node.textContent = text; down(); return Promise.resolve(); }
    const words = text.split(' '); let i = 0;
    return new Promise(done => {
      const timer = setInterval(() => {
        node.textContent = words.slice(0, ++i).join(' '); down();
        if (i >= words.length) { clearInterval(timer); done(); }
      }, 35);
    });
  }
  function bot(reply) {
    const mine = run;
    queue = queue.then(async () => {
      if (mine !== run) return;
      const msg = el('div', 'msg bot' + (reply.crisis ? ' help' : ''));
      msg.append(el('span', 'avatar', '✦'));
      const body = el('div', 'body'); msg.append(body); log.append(msg);
      for (const line of reply.say) { const p = el('p'); body.append(p); await type(p, line); if (mine !== run) return; }
      if (reply.cards) {
        const cards = el('div', 'cards');
        for (const c of reply.cards) {
          const a = el('a', 'card'); a.href = c.href;
          const info = el('span'); info.append(el('b', '', c.name), el('small', '', [c.kind, c.about].filter(Boolean).join(' · ')));
          const ico = el('span', 'ico');
          if (/\.(png|jpe?g|webp|svg|gif)$/i.test(c.icon)) {
            const img = el('img'); img.alt = ''; img.src = '../' + c.icon;
            img.onerror = () => { ico.textContent = '🎮'; };
            ico.append(img);
          } else ico.textContent = c.icon;
          a.append(ico, info, el('span', 'go', '→'));
          cards.append(a);
        }
        body.append(cards); down();
      }
    });
  }
  function send(text, typed) {
    text = text.trim(); if (!text) return;
    document.body.classList.add('chatting');
    const msg = el('div', 'msg me'); msg.append(el('p', '', text)); log.append(msg); down();
    const reply = answer(text);
    if (typed && !reply.crisis) remember(text);   // sensitive messages are never stored
    bot(reply);
  }

  $('form').addEventListener('submit', e => { e.preventDefault(); const v = box.value; box.value = ''; grow(); send(v, true); });
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('form').requestSubmit(); } });
  const grow = () => { box.style.height = 'auto'; box.style.height = Math.min(box.scrollHeight, 130) + 'px'; $('send').disabled = !box.value.trim(); };
  box.addEventListener('input', grow);
  document.querySelectorAll('[data-say]').forEach(b => b.addEventListener('click', () => { document.body.classList.remove('menu'); send(b.dataset.say, false); }));
  $('new').addEventListener('click', () => { run++; queue = Promise.resolve(); log.textContent = ''; shown.clear(); last = null; document.body.classList.remove('chatting', 'menu'); });
  $('menuBtn').addEventListener('click', () => document.body.classList.toggle('menu'));
  $('shade').addEventListener('click', () => document.body.classList.remove('menu'));

  const hour = new Date().getHours();
  $('hello').textContent = hour < 5 ? 'Still awake, traveller?' : hour < 12 ? 'Good morning, traveller' : hour < 17 ? 'Good afternoon, traveller' : 'Good evening, traveller';
  if (SAVE_INPUT) $('note').textContent += ' Messages you type are saved to help us improve, so please do not share personal details.';
  grow();
})();
