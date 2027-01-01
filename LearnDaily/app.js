/* Learn Daily. Progress is saved only in this browser. */
(() => {
  const $ = (id) => document.getElementById(id);
  const COURSES = window.COURSES, view = $('view');
  const KEY = 'pmg-learndaily-v1';
  // The first eight courses get their topic group here
  const GROUPS = { money: 'Money & Tech', memory: 'Work & Study', habits: 'Mind', talk: 'Life', think: 'Mind', ai: 'Money & Tech', science: 'Life', wisdom: 'Life' };
  COURSES.forEach((c) => { c.group ||= GROUPS[c.id]; });
  let group = 'All';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* nothing saved */ }
  saved.done ||= {};     // lesson id -> best quiz score
  saved.days ||= {};     // date -> lessons finished
  saved.cards ||= [];    // bookmarked card ids
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private window */ } };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const daysAgo = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  const lessons = COURSES.flatMap((c) => c.lessons.map((l, i) => ({ ...l, id: `${c.id}-${i}`, course: c, no: i })));
  const find = (id) => lessons.find((l) => l.id === id);

  function streak() {
    let n = 0, i = saved.days[iso(daysAgo(0))] ? 0 : 1;
    while (saved.days[iso(daysAgo(i++))]) n++;
    return n;
  }

  // Today's pick: an unfinished lesson that stays the same all day
  function today() {
    const day = iso(new Date());
    if (saved.pick?.day !== day || !find(saved.pick.id)) {
      const left = lessons.filter((l) => !(l.id in saved.done));
      const pool = left.length ? left : lessons;
      const n = Math.floor(daysAgo(0).getTime() / 864e5);
      saved.pick = { day, id: pool[(n * 7) % pool.length].id };
      store();
    }
    return find(saved.pick.id);
  }

  // ── Pictures ────────────────────────────────────
  function picture([kind, ...items]) {
    const at = (i) => `style="--i:${i}"`;
    const box = (t, i) => `<div class="box" ${at(i)}>${esc(t)}</div>`;
    let inside;
    if (kind === 'flow') inside = items.map((t, i) => (i ? `<div class="arrow" ${at(i)}>↓</div>` : '') + box(t, i)).join('');
    else if (kind === 'vs') inside = items.map(([head, ...rows], i) => `<div class="box" ${at(i * 2)}><b>${esc(head)}</b>${rows.map((r) => `<span>${esc(r)}</span>`).join('')}</div>`).join('');
    else if (kind === 'bars') {
      const top = Math.max(1, ...items.map((b) => b[1]));
      inside = items.map(([label, value, text], i) => `<div ${at(i)}><b>${esc(text)}</b><i style="--i:${i};height:${Math.max(4, Math.round(value / top * 110))}px"></i><small>${esc(label)}</small></div>`).join('');
    } else if (kind === 'big') inside = `<b ${at(0)}>${esc(items[0])}</b><span ${at(1)}>${esc(items[1])}</span>`;
    else inside = items.map(box).join('');     // cycle, stack, grid
    return `<div class="pic ${kind}">${inside}</div>`;
  }

  // ── Read aloud ──────────────────────────────────
  const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    if (speechSynthesis.speaking) { hush(); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-IN';
    u.rate = 0.95;
    speechSynthesis.speak(u);
  }
  addEventListener('pagehide', hush);

  // ── Screens (the address after # says which one, so the phone's back button works) ──
  const row = (l, mark) => `<button type="button" class="row ${l.id in saved.done ? 'done' : ''}" data-go="lesson/${l.id}"><em>${l.id in saved.done ? '✓' : mark}</em><span><b>${esc(l.title)}</b><small>${esc(l.course.title)} · 4 cards + quiz${l.id in saved.done ? ` · quiz ${saved.done[l.id]}/2` : ''}</small></span></button>`;

  function courseTiles(query) {
    const q = query.trim().toLowerCase();
    if (q) {
      const hits = lessons.filter((l) => [l.title, l.course.title, ...l.cards.map((c) => c[0] + ' ' + c[1])].join(' ').toLowerCase().includes(q));
      return hits.length ? hits.map((l) => row(l, l.no + 1)).join('') : '<p class="empty">No lessons match that search.</p>';
    }
    return '<div class="courses">' + COURSES.filter((c) => group === 'All' || c.group === group).map((c) => {
      const n = c.lessons.filter((_, i) => `${c.id}-${i}` in saved.done).length;
      return `<button type="button" class="course" data-go="course/${c.id}"><i>${c.icon}</i><b>${esc(c.title)}</b><small>${esc(c.about)}</small><small>${n} of ${c.lessons.length} done</small><div class="meter"><span style="width:${n / c.lessons.length * 100}%"></span></div></button>`;
    }).join('') + '</div>';
  }

  function home() {
    const l = today(), count = saved.days[iso(new Date())] || 0;
    view.innerHTML = `<button type="button" class="hero" data-go="lesson/${l.id}"><small>TODAY'S LESSON</small><b>${esc(l.title)}</b><span>${l.course.icon} ${esc(l.course.title)} · about 3 minutes →</span></button>
      <div class="goal"><span>${count ? `✅ Today’s goal done (${count} lesson${count > 1 ? 's' : ''})` : '🎯 Daily goal: 1 lesson'}</span><span>${Object.keys(saved.done).length} of ${lessons.length} lessons</span></div>
      <input id="search" type="search" placeholder="Search lessons" aria-label="Search lessons">
      <h2>${COURSES.length} courses</h2>
      <div class="chips">${['All', 'Mind', 'Health', 'Work & Study', 'Life', 'Money & Tech'].map((g) => `<button type="button" class="${g === group ? 'on' : ''}" data-group="${g}">${g}</button>`).join('')}</div>
      <div id="list">${courseTiles('')}</div>`;
    $('search').oninput = (e) => { $('list').innerHTML = courseTiles(e.target.value); };
    view.querySelectorAll('[data-group]').forEach((b) => {
      b.onclick = () => {
        group = b.dataset.group;
        view.querySelectorAll('[data-group]').forEach((x) => x.classList.toggle('on', x === b));
        $('search').value = '';
        $('list').innerHTML = courseTiles('');
      };
    });
  }

  function course(id) {
    const c = COURSES.find((x) => x.id === id);
    if (!c) return home();
    view.innerHTML = `<h2>${c.icon} ${esc(c.title)}</h2><p>${esc(c.about)}</p>${lessons.filter((l) => l.course === c).map((l) => row(l, l.no + 1)).join('')}<button type="button" data-go="learn">← All courses</button>`;
  }

  const segments = (at) => `<div class="segments">${Array.from({ length: 6 }, (_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('')}</div>`;

  function lesson(id, from) {
    const l = find(id);
    if (!l) return home();
    let step = from, score = 0;
    function card() {
      hush();
      const [head, text, pic] = l.cards[step];
      const key = `${l.id}-${step}`, kept = saved.cards.includes(key);
      view.innerHTML = `<h2>${esc(l.title)}</h2>${segments(step)}<article class="card"><h2>${esc(head)}</h2><p>${esc(text)}</p>${picture(pic)}</article>
        <div class="controls"><button type="button" id="back" aria-label="Previous card" ${step ? '' : 'disabled'}>‹</button>
        <button type="button" id="listen" aria-label="Listen">🔊</button>
        <button type="button" id="keep" aria-pressed="${kept}">${kept ? '★ Saved' : '☆ Save'}</button>
        <button type="button" id="next" class="primary">${step === 3 ? 'Take the quiz' : 'Next'}</button></div>`;
      $('back').onclick = () => { step--; card(); };
      $('next').onclick = () => { step++; step < 4 ? card() : quiz(); scrollTo(0, 0); };
      $('listen').onclick = () => speak(`${head}. ${text}`);
      $('keep').onclick = () => {
        saved.cards = kept ? saved.cards.filter((k) => k !== key) : [...saved.cards, key];
        store();
        card();
      };
    }
    function quiz() {
      hush();
      const [question, right, ...others] = l.quiz[step - 4];
      const options = [right, ...others].map((t) => ({ t, k: Math.random() })).sort((a, b) => a.k - b.k).map((o) => o.t);
      view.innerHTML = `<h2>${esc(l.title)}</h2>${segments(step)}<article class="card"><small>Question ${step - 3} of 2</small><h2>${esc(question)}</h2><div class="answers">${options.map((o) => `<button type="button">${esc(o)}</button>`).join('')}</div><p id="result" role="status"></p></article>
        <div class="controls"><button type="button" id="next" class="primary" disabled>${step === 5 ? 'Finish' : 'Next question'}</button></div>`;
      const buttons = [...view.querySelectorAll('.answers button')];
      buttons.forEach((b, i) => {
        b.onclick = () => {
          const ok = options[i] === right;
          score += ok;
          buttons.forEach((x, j) => { x.disabled = true; if (options[j] === right) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          $('result').textContent = ok ? '✅ Correct!' : 'Not quite. The right answer is marked in green.';
          $('next').disabled = false;
        };
      });
      $('next').onclick = () => { step++; step < 6 ? quiz() : end(); scrollTo(0, 0); };
    }
    function end() {
      const day = iso(new Date());
      saved.done[l.id] = Math.max(score, saved.done[l.id] || 0);
      saved.days[day] = (saved.days[day] || 0) + 1;
      store();
      $('streak').textContent = `🔥 ${streak()} day streak`;
      const next = lessons.find((x) => x.course === l.course && !(x.id in saved.done)) || lessons.find((x) => !(x.id in saved.done));
      view.innerHTML = `<article class="card" style="text-align:center"><h2>Lesson complete 🎉</h2><div class="pic big"><b>${score}/2</b><span>quiz score</span></div><p style="margin-top:16px">🔥 ${streak()} day streak</p><h2>Remember</h2>${l.cards.map((c) => `<p>${esc(c[0])}</p>`).join('')}</article>
        <div class="controls">${next ? `<button type="button" class="primary" data-go="lesson/${next.id}">Next lesson</button>` : ''}<button type="button" data-go="learn">Home</button></div>`;
    }
    step < 4 ? card() : quiz();
  }

  function bookmarks() {
    const cards = saved.cards.map((key) => {
      const cut = key.lastIndexOf('-'), l = find(key.slice(0, cut)), n = Number(key.slice(cut + 1));
      return l?.cards[n] ? { key, l, n, card: l.cards[n] } : null;
    }).filter(Boolean).reverse();
    view.innerHTML = cards.length
      ? '<h2>Saved cards</h2>' + cards.map((c) => `<button type="button" class="row" data-go="lesson/${c.l.id}/${c.n}"><em>★</em><span><b>${esc(c.card[0])}</b><small>${esc(c.card[1])}</small></span></button>`).join('')
      : '<p class="empty">Tap ☆ Save on any card to keep it here.</p>';
  }

  function progress() {
    const done = Object.keys(saved.done).filter(find);
    const right = done.reduce((n, id) => n + saved.done[id], 0);
    view.innerHTML = `<div class="stats"><div><b>${streak()}</b>day streak</div><div><b>${done.length}</b>of ${lessons.length} lessons</div><div><b>${done.length ? Math.round(right / done.length * 50) : 0}%</b>quiz score</div></div>
      <h2>Last 7 days</h2><div class="card" style="min-height:0">${picture(['bars', ...[6, 5, 4, 3, 2, 1, 0].map((n) => {
        const d = daysAgo(n), count = saved.days[iso(d)] || 0;
        return [d.toLocaleDateString('en-IN', { weekday: 'narrow' }), count, String(count)];
      })])}</div>
      <h2>Finished lessons</h2>${done.length ? done.map((id) => row(find(id), '✓')).join('') : '<p class="empty">Finish a lesson to see it here.</p>'}`;
  }

  // ── Light and dark ──────────────────────────────
  const system = matchMedia('(prefers-color-scheme: dark)');
  function theme() {
    const dark = saved.theme ? saved.theme === 'dark' : system.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#121122' : '#4f46e5';
    $('theme').textContent = dark ? '☀️ Light' : '🌙 Dark';
  }
  $('theme').onclick = () => {
    saved.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    store();
    theme();
  };
  system.addEventListener('change', theme);
  theme();

  function show() {
    hush();
    const [name, id, extra] = location.hash.slice(1).split('/');
    const tab = name === 'saved' || name === 'progress' ? name : 'learn';
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    const n = streak();
    $('streak').textContent = n ? `🔥 ${n} day streak` : '';
    if (name === 'course') course(id);
    else if (name === 'lesson') lesson(id, Math.min(3, Number(extra) || 0));
    else if (name === 'saved') bookmarks();
    else if (name === 'progress') progress();
    else home();
    scrollTo(0, 0);
  }

  const go = (to) => { if (location.hash === `#${to}`) show(); else location.hash = to; };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go], [data-tab]');
    if (b) go(b.dataset.go || b.dataset.tab);
  });
  addEventListener('hashchange', show);
  show();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
