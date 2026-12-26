(() => {
  const $ = (id) => document.getElementById(id);
  const synth = window.speechSynthesis;
  const RATES = [1, 1.25, 1.5, 0.8];
  const save = (k, v) => { try { localStorage.setItem('pmg_story_' + k, JSON.stringify(v)); } catch (e) {} };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pmg_story_' + k)) ?? d; } catch (e) { return d; } };
  let story, chapter = 0, line = 0, speaking = false, run = 0, rate = 0, size = load('size', 19);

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

  function read(id, ch) {
    stop(true);
    story = STORIES.find((s) => s.id === id); chapter = ch;
    $('title').textContent = story.title;
    $('poster').src = `posters/${story.id}.svg`; $('poster').alt = `Poster for ${story.title}`; $('poster').hidden = false;
    $('chapter').textContent = `Chapter ${ch + 1} of ${story.chapters.length} · fiction`;
    $('text').replaceChildren(...story.chapters[ch].map((t, i) => {
      const p = document.createElement('p');
      p.textContent = t;
      p.onclick = () => { if (speaking) { line = i; speak(); } };
      return p;
    }));
    $('prev').disabled = ch === 0;
    $('next').disabled = ch === story.chapters.length - 1;
    $('next').textContent = $('next').disabled ? 'The end' : 'Next chapter';
    $('home').hidden = true; $('reader').hidden = false; $('player').hidden = !synth && !clips.size;
    save('last', { id, ch });
    scrollTo(0, 0);
  }

  function home() {
    stop(true);
    $('reader').hidden = true; $('player').hidden = true; $('home').hidden = false;
    const last = load('last', null), s = last && STORIES.find((x) => x.id === last.id);
    $('resume').hidden = !s;
    if (s) { $('resume').textContent = `Continue: ${s.title}, chapter ${last.ch + 1}`; $('resume').onclick = () => read(s.id, last.ch); }
    scrollTo(0, 0);
  }

  $('list').replaceChildren(...STORIES.map((s) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'card';
    b.innerHTML = `<img src="posters/${s.id}.svg" alt=""><b>${s.title}</b><span>${s.about}</span><small>${s.chapters.length} chapters</small>`;
    b.onclick = () => read(s.id, 0);
    return b;
  }));
  const resize = (d) => { size = Math.min(26, Math.max(15, size + d)); $('text').style.setProperty('--size', size + 'px'); save('size', size); };
  resize(0);
  $('smaller').onclick = () => resize(-2);
  $('bigger').onclick = () => resize(2);
  $('back').onclick = home;
  $('prev').onclick = () => read(story.id, chapter - 1);
  $('next').onclick = () => read(story.id, chapter + 1);
  $('listen').onclick = () => { if (speaking) stop(false); else speak(); };
  $('stop').onclick = () => stop(true);
  $('speed').onclick = () => { rate = (rate + 1) % RATES.length; $('speed').textContent = `Speed ${RATES[rate]}x`; if (speaking) speak(); };
  addEventListener('pagehide', () => stop(false));
  home();
})();
