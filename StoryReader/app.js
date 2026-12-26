(() => {
  const $ = (id) => document.getElementById(id);
  const synth = window.speechSynthesis;
  const RATES = [1, 1.25, 1.5, 0.8];
  const save = (k, v) => { try { localStorage.setItem('pmg_story_' + k, JSON.stringify(v)); } catch (e) {} };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pmg_story_' + k)) ?? d; } catch (e) { return d; } };
  let story, chapter = 0, line = 0, speaking = false, run = 0, rate = 0;
  let size = load('size', 19);
  let activeTopic = load('topic', 'all');
  let query = '';
  let progress = load('progress', {});

  const catMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const estimateMins = (s) => {
    const words = s.chapters.flat().join(' ').trim().split(/\s+/).length;
    return Math.max(2, Math.round(words / 180));
  };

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
    if (line >= paras.length) { stop(true); return; }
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

  function renderTopics() {
    $('topics').replaceChildren(...CATEGORIES.map((c) => {
      const count = c.id === 'all' ? STORIES.length : STORIES.filter((s) => s.category === c.id).length;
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
    const cat = catMap[activeTopic] || CATEGORIES[0];
    $('topic-tagline').textContent = cat.tagline;
  }

  function renderList() {
    const q = query.trim().toLowerCase();
    const filtered = STORIES.filter((s) => {
      if (activeTopic !== 'all' && s.category !== activeTopic) return false;
      if (!q) return true;
      const catName = (catMap[s.category]?.name || '').toLowerCase();
      return s.title.toLowerCase().includes(q) || s.about.toLowerCase().includes(q) || catName.includes(q);
    });
    $('empty').hidden = filtered.length > 0;
    $('list').replaceChildren(...filtered.map((s) => {
      const cat = catMap[s.category] || { icon: '📖', name: 'Story' };
      const savedCh = progress[s.id];
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'card';
      const progBadge = typeof savedCh === 'number' ? `<span class="badge prog">Ch ${savedCh + 1}/${s.chapters.length}</span>` : '';
      b.title = `${s.title} — ${s.about}`;
      b.innerHTML = `<div class="poster-wrap"><img src="posters/${s.id}.svg" alt="" loading="lazy">` +
        `${progBadge}</div>` +
        `<b>${s.title}</b>` +
        `<small>${s.chapters.length} ch · ~${estimateMins(s)}m</small>`;
      b.onclick = () => read(s.id, typeof savedCh === 'number' ? savedCh : 0);
      return b;
    }));
  }

  function read(id, ch) {
    stop(true);
    story = STORIES.find((s) => s.id === id);
    if (!story) return;
    chapter = Math.max(0, Math.min(ch, story.chapters.length - 1));
    const cat = catMap[story.category] || { icon: '📖', name: 'Fiction' };
    const chTitle = story.chapterTitles?.[chapter] ? ` · ${story.chapterTitles[chapter]}` : '';
    $('title').textContent = story.title;
    $('reader-about').textContent = story.about;
    $('poster').src = `posters/${story.id}.svg`;
    $('poster').alt = `Poster for ${story.title}`;
    $('poster').hidden = false;
    $('chapter').textContent = `${cat.icon} ${cat.name} · Chapter ${chapter + 1} of ${story.chapters.length}${chTitle}`;

    $('chapters-nav').replaceChildren(...story.chapters.map((_, i) => {
      const p = document.createElement('button');
      p.type = 'button';
      p.className = 'ch-pill' + (i === chapter ? ' active' : '');
      p.textContent = `Ch ${i + 1}`;
      p.title = story.chapterTitles?.[i] || `Chapter ${i + 1}`;
      p.onclick = () => read(story.id, i);
      return p;
    }));

    $('text').replaceChildren(...story.chapters[chapter].map((t, i) => {
      const p = document.createElement('p');
      p.textContent = t;
      p.onclick = () => { if (speaking) { line = i; speak(); } };
      return p;
    }));

    $('prev').disabled = chapter === 0;
    const isLast = chapter === story.chapters.length - 1;
    $('next').disabled = false;
    $('next').textContent = isLast ? 'Back to Library' : `Next: Ch ${chapter + 2}`;
    $('next').onclick = isLast ? home : () => read(story.id, chapter + 1);

    $('home').hidden = true;
    $('reader').hidden = false;
    $('progress-wrap').hidden = false;
    $('player').hidden = !synth && !clips.size;
    save('last', { id: story.id, ch: chapter });
    progress[story.id] = chapter;
    save('progress', progress);
    scrollTo(0, 0);
    updateProgressBar();
  }

  function home() {
    stop(true);
    $('reader').hidden = true;
    $('player').hidden = true;
    $('progress-wrap').hidden = true;
    $('home').hidden = false;
    const last = load('last', null), s = last && STORIES.find((x) => x.id === last.id);
    $('resume').hidden = !s;
    if (s) {
      const chTitle = s.chapterTitles?.[last.ch] ? ` — ${s.chapterTitles[last.ch]}` : '';
      $('resume').textContent = `Continue reading: ${s.title} (Ch ${last.ch + 1}/${s.chapters.length}${chTitle})`;
      $('resume').onclick = () => read(s.id, last.ch);
    }
    renderTopics();
    renderList();
    scrollTo(0, 0);
  }

  $('search').addEventListener('input', (e) => { query = e.target.value; renderList(); });
  const resize = (d) => { size = Math.min(26, Math.max(15, size + d)); $('text').style.setProperty('--size', size + 'px'); save('size', size); };
  resize(0);
  $('smaller').onclick = () => resize(-2);
  $('bigger').onclick = () => resize(2);
  $('back').onclick = home;
  $('prev').onclick = () => read(story.id, chapter - 1);
  $('listen').onclick = () => { if (speaking) stop(false); else speak(); };
  $('stop').onclick = () => stop(true);
  $('speed').onclick = () => { rate = (rate + 1) % RATES.length; $('speed').textContent = `Speed ${RATES[rate]}x`; if (speaking) speak(); };
  addEventListener('scroll', updateProgressBar, { passive: true });
  addEventListener('pagehide', () => stop(false));
  home();
})();