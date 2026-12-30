(() => {
  const $ = (id) => document.getElementById(id);
  const synth = window.speechSynthesis;
  const RATES = [1, 1.25, 1.5, 0.8];
  const THEMES = [
    { id: 'dark', label: '🌙 Dark' },
    { id: 'sepia', label: '📜 Sepia' },
    { id: 'light', label: '☀️ Light' }
  ];
  const save = (k, v) => { try { localStorage.setItem('pmg_story_' + k, JSON.stringify(v)); } catch (e) {} };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pmg_story_' + k)) ?? d; } catch (e) { return d; } };

  let story, chapter = 0, line = 0, speaking = false, run = 0, rate = 0;
  let size = load('size', 19);
  let activeTopic = load('topic', 'all');
  let query = '';
  let progress = load('progress', {});
  let favorites = new Set(load('favs', []));
  let readChapters = new Set(load('read_chs', []));
  let themeIdx = load('theme', 0);
  let useSans = load('sans', false);
  let autoNext = load('autonext', true);
  let lastAdSync = Date.now();

  const catMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const estimateMins = (s) => {
    const words = s.chapters.flat().join(' ').trim().split(/\s+/).length;
    return Math.max(2, Math.round(words / 180));
  };

  const posterOf = (s) => `posters/${s.id}.${s.poster || 'svg'}`;

  function applyTheme() {
    const t = THEMES[themeIdx % THEMES.length];
    document.body.dataset.theme = t.id;
    $('theme-btn').textContent = t.label;
  }

  function applyFont() {
    $('text').classList.toggle('sans', useSans);
    $('font-btn').textContent = useSans ? 'Sans' : 'Serif';
  }

  function updateAutoBtn() {
    $('auto-btn').textContent = autoNext ? 'Auto: On' : 'Auto: Off';
  }

  function syncAdSafely() {
    const now = Date.now();
    if (now - lastAdSync < 45000) return;
    lastAdSync = now;
    if (!window.DEV_MODE && typeof window.syncPMGLayout === 'function') {
      try { window.syncPMGLayout(); } catch (e) {}
    }
  }

  // Aria recordings (made with generate_voices.py) are used when present, else the phone's voice.
  const clips = new Set(window.STORY_CLIPS || []);
  const player = new Audio();
  const clipId = (text) => {
    let h = 0x811c9dc5;
    for (const byte of new TextEncoder().encode(text)) h = Math.imul(h ^ byte, 0x01000193) >>> 0;
    return h.toString(16).padStart(8, '0');
  };
  // Closest match to Aria among the voices on this phone.
  const phoneVoice = () => {
    if (!synth) return null;
    const voices = synth.getVoices();
    for (const name of ['microsoft ava', 'microsoft aria', 'ava', 'samantha', 'microsoft jenny', 'google us english', 'microsoft zira']) {
      const v = voices.find((x) => x.name.toLowerCase().includes(name));
      if (v) return v;
    }
    return null;
  };

  function stop(reset) {
    run++; speaking = false;
    if (synth) synth.cancel();
    player.onended = player.onerror = null; player.pause();
    if (reset) line = 0;
    $('listen').textContent = '▶ Listen';
    document.querySelectorAll('.speaking').forEach((p) => p.classList.remove('speaking'));
  }

  // One paragraph at a time, so long text is not cut off and pause resumes at the same place.
  function speak() {
    const paras = story.chapters[chapter];
    if (line >= paras.length) {
      if (autoNext && chapter < story.chapters.length - 1) {
        read(story.id, chapter + 1, true);
        return;
      }
      stop(true);
      return;
    }
    const mine = ++run;
    speaking = true; $('listen').textContent = '❚❚ Pause';
    document.querySelectorAll('#text p').forEach((p, i) => p.classList.toggle('speaking', i === line));
    $('text').children[line].scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (synth) synth.cancel();
    player.pause();
    const done = () => { if (mine === run) { line++; speak(); } };
    const useDevice = () => {
      if (mine !== run) return;
      if (!synth) { stop(false); return; }
      const u = new SpeechSynthesisUtterance(paras[line]);
      const v = phoneVoice();
      if (v) u.voice = v;
      u.lang = v ? v.lang : 'en-US'; u.rate = RATES[rate];
      u.onend = done;
      u.onerror = () => { if (mine === run) stop(false); };
      synth.speak(u);
    };
    const id = clipId(paras[line]);
    if (!clips.has(id)) { useDevice(); return; }
    player.src = `audio/${id}.mp3`;
    player.playbackRate = RATES[rate];
    player.onended = done;
    player.onerror = useDevice;
    player.play().catch(() => { if (mine === run) stop(false); });
  }

  function updateProgressBar() {
    if ($('reader').hidden || !story) return;
    const total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / total) * 100));
    $('progress-bar').style.width = `${pct.toFixed(1)}%`;
  }

  function renderStats() {
    const parts = [];
    if (readChapters.size > 0) parts.push(`📖 ${readChapters.size} ch read`);
    if (favorites.size > 0) parts.push(`❤️ ${favorites.size} saved`);
    $('stats-pill').hidden = parts.length === 0;
    $('stats-pill').textContent = parts.join(' · ');
  }

  function renderFeatured() {
    const feat = STORIES.find((s) => s.featured) || STORIES[0];
    if (!feat) { $('featured').hidden = true; return; }
    const cat = catMap[feat.category] || { name: 'Featured' };
    const savedCh = progress[feat.id];
    const btnText = typeof savedCh === 'number' ? `Continue Ch ${savedCh + 1} →` : 'Read Free →';
    $('featured').hidden = false;
    $('featured').innerHTML =
      `<img src="${posterOf(feat)}" alt="">` +
      `<div class="feat-body">` +
      `<span class="feat-tag">★ Featured ${cat.name} · ${feat.chapters.length} Chapters</span>` +
      `<b>${feat.title}</b>` +
      `<p>${feat.about}</p>` +
      `<button type="button" class="main feat-btn">${btnText}</button>` +
      `</div>`;
    $('featured').querySelector('.feat-btn').onclick = () => read(feat.id, typeof savedCh === 'number' ? savedCh : 0);
  }

  function renderTopics() {
    const items = [
      CATEGORIES[0],
      { id: 'saved', name: 'Saved', icon: '❤️', tagline: 'Your personal shelf of saved stories.' },
      ...CATEGORIES.slice(1)
    ];
    $('topics').replaceChildren(...items.map((c) => {
      const count = c.id === 'all'
        ? STORIES.length
        : c.id === 'saved'
          ? STORIES.filter((s) => favorites.has(s.id)).length
          : STORIES.filter((s) => s.category === c.id).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'topic-btn' + (activeTopic === c.id ? ' active' : '');
      b.textContent = `${c.icon} ${c.name} (${count})`;
      b.setAttribute('aria-pressed', String(activeTopic === c.id));
      b.onclick = () => {
        activeTopic = c.id;
        save('topic', activeTopic);
        renderTopics();
        renderList();
      };
      return b;
    }));
    const cat = items.find((x) => x.id === activeTopic) || CATEGORIES[0];
    $('topic-tagline').textContent = cat.tagline;
  }

  function storyCard(s) {
    const savedCh = progress[s.id];
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'card';
    const progBadge = typeof savedCh === 'number' ? `<span class="badge prog">Ch ${savedCh + 1}/${s.chapters.length}</span>` : '';
    const favBadge = favorites.has(s.id) ? `<span class="badge fav">❤️</span>` : '';
    b.title = `${s.title} — ${s.about}`;
    b.innerHTML = `<div class="poster-wrap"><img src="${posterOf(s)}" alt="" loading="lazy">${favBadge}${progBadge}</div>` +
      `<b>${s.title}</b>` +
      `<small>${s.chapters.length} ${s.comic ? 'episodes' : 'ch'} · ~${estimateMins(s)}m</small>`;
    b.onclick = () => read(s.id, typeof savedCh === 'number' ? savedCh : 0);
    return b;
  }

  function renderList() {
    const q = query.trim().toLowerCase();
    const filtered = STORIES.filter((s) => {
      if (activeTopic === 'saved' && !favorites.has(s.id)) return false;
      if (activeTopic !== 'all' && activeTopic !== 'saved' && s.category !== activeTopic) return false;
      if (!q) return true;
      const catName = (catMap[s.category]?.name || '').toLowerCase();
      return s.title.toLowerCase().includes(q) || s.about.toLowerCase().includes(q) || catName.includes(q);
    });
    $('empty').hidden = filtered.length > 0;
    $('list').replaceChildren(...filtered.map(storyCard));
  }

  function updateFavBtn() {
    if (!story) return;
    const isSaved = favorites.has(story.id);
    $('fav-btn').classList.toggle('saved', isSaved);
    $('fav-btn').textContent = isSaved ? '❤️ Saved' : '🤍 Save';
  }

  function renderUpNext(isLast) {
    $('up-next').hidden = !isLast;
    if (!isLast) return;
    const others = STORIES.filter((s) => s.id !== story.id);
    others.sort((a, b) => {
      const aScore = (a.category === story.category ? 2 : 0) + (typeof progress[a.id] !== 'number' ? 1 : 0);
      const bScore = (b.category === story.category ? 2 : 0) + (typeof progress[b.id] !== 'number' ? 1 : 0);
      return bScore - aScore;
    });
    $('up-next-list').replaceChildren(...others.slice(0, 3).map(storyCard));
  }

  function read(id, ch, autoplay = false) {
    stop(true);
    story = STORIES.find((s) => s.id === id);
    if (!story) return;
    chapter = Math.max(0, Math.min(ch, story.chapters.length - 1));
    const cat = catMap[story.category] || { icon: '📖', name: 'Fiction' };
    const chTitle = story.chapterTitles?.[chapter] ? ` · ${story.chapterTitles[chapter]}` : '';
    $('title').textContent = story.title;
    $('reader-about').textContent = story.about;
    $('poster').src = posterOf(story);
    $('poster').alt = `Poster for ${story.title}`;
    $('poster').hidden = !!story.comic; // comics go straight to the pictures
    $('text').classList.toggle('comic', !!story.comic);
    const part = story.comic ? 'Episode' : 'Chapter', short = story.comic ? 'Ep' : 'Ch';
    $('chapter').textContent = `${cat.icon} ${cat.name} · ${part} ${chapter + 1} of ${story.chapters.length}${chTitle}`;
    updateFavBtn();

    const nav = $('chapters-nav');
    nav.replaceChildren(...story.chapters.map((_, i) => {
      const p = document.createElement('button');
      p.type = 'button';
      p.className = 'ch-pill' + (i === chapter ? ' active' : '');
      p.textContent = `${short} ${i + 1}`;
      p.title = story.chapterTitles?.[i] || `${part} ${i + 1}`;
      p.onclick = () => read(story.id, i);
      return p;
    }));
    const activePill = nav.children[chapter];
    if (activePill) activePill.scrollIntoView({ inline: 'center', block: 'nearest' });

    $('text').replaceChildren(...story.chapters[chapter].map((t, i) => {
      const p = document.createElement('p');
      p.textContent = t;
      if (story.comic) { // picture above, words below
        const img = document.createElement('img');
        img.src = `comics/${story.id}-${chapter + 1}-${i + 1}.webp`;
        img.width = 720; img.height = 540; img.alt = '';
        img.loading = i < 2 ? 'eager' : 'lazy';
        p.prepend(img);
      }
      p.onclick = () => {
        line = i;
        if (speaking) speak();
        else {
          document.querySelectorAll('#text p').forEach((el, idx) => el.classList.toggle('speaking', idx === i));
        }
      };
      return p;
    }));

    $('prev').disabled = chapter === 0;
    const isLast = chapter === story.chapters.length - 1;
    $('next').disabled = false;
    $('next').textContent = isLast ? 'Back to Library' : `Next: ${short} ${chapter + 2} →`;
    $('next').onclick = isLast ? home : () => read(story.id, chapter + 1);
    renderUpNext(isLast);

    $('home').hidden = true;
    $('reader').hidden = false;
    $('progress-wrap').hidden = false;
    $('player').hidden = !synth && !clips.size;

    save('last', { id: story.id, ch: chapter });
    progress[story.id] = chapter;
    save('progress', progress);
    readChapters.add(`${story.id}:${chapter}`);
    save('read_chs', [...readChapters]);
    try { history.replaceState(null, '', `?story=${encodeURIComponent(story.id)}&ch=${chapter + 1}`); } catch (e) {}

    scrollTo(0, 0);
    updateProgressBar();
    syncAdSafely();
    if (autoplay) speak();
  }

  function home() {
    stop(true);
    $('reader').hidden = true;
    $('player').hidden = true;
    $('progress-wrap').hidden = true;
    $('home').hidden = false;
    try { history.replaceState(null, '', location.pathname); } catch (e) {}

    const last = load('last', null), s = last && STORIES.find((x) => x.id === last.id);
    $('resume').hidden = !s;
    if (s) {
      const chTitle = s.chapterTitles?.[last.ch] ? ` — ${s.chapterTitles[last.ch]}` : '';
      $('resume').textContent = `Continue reading: ${s.title} (Ch ${last.ch + 1}/${s.chapters.length}${chTitle})`;
      $('resume').onclick = () => read(s.id, last.ch);
    }
    renderStats();
    renderFeatured();
    renderTopics();
    renderList();
    scrollTo(0, 0);
  }

  $('search').addEventListener('input', (e) => { query = e.target.value; renderList(); });
  const resize = (d) => { size = Math.min(26, Math.max(15, size + d)); $('text').style.setProperty('--size', size + 'px'); save('size', size); };
  resize(0);
  applyTheme();
  applyFont();
  updateAutoBtn();

  $('smaller').onclick = () => resize(-2);
  $('bigger').onclick = () => resize(2);
  $('font-btn').onclick = () => { useSans = !useSans; save('sans', useSans); applyFont(); };
  $('theme-btn').onclick = () => { themeIdx = (themeIdx + 1) % THEMES.length; save('theme', themeIdx); applyTheme(); };
  $('fav-btn').onclick = () => {
    if (!story) return;
    if (favorites.has(story.id)) favorites.delete(story.id);
    else favorites.add(story.id);
    save('favs', [...favorites]);
    updateFavBtn();
  };
  $('back').onclick = home;
  $('prev').onclick = () => read(story.id, chapter - 1);
  $('listen').onclick = () => { if (speaking) stop(false); else speak(); };
  $('stop').onclick = () => stop(true);
  $('speed').onclick = () => { rate = (rate + 1) % RATES.length; $('speed').textContent = `${RATES[rate]}x`; if (speaking) speak(); };
  $('auto-btn').onclick = () => { autoNext = !autoNext; save('autonext', autoNext); updateAutoBtn(); };
  addEventListener('scroll', updateProgressBar, { passive: true });
  addEventListener('pagehide', () => stop(false));
  addEventListener('message', (e) => { if (e.data === 'pmg-stop') stop(false); });

  const params = new URLSearchParams(location.search);
  const startId = params.get('story');
  const startCh = Math.max(0, (parseInt(params.get('ch'), 10) || 1) - 1);
  if (startId && STORIES.some((s) => s.id === startId)) {
    read(startId, startCh);
  } else {
    home();
  }
})();