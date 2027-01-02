(() => {
  const DATA = window.MEMORY_TRAINER_DATA;
  const $ = (id) => document.getElementById(id);
  const save = (k, v) => { try { localStorage.setItem('pmg_memory_trainer_' + k, JSON.stringify(v)); } catch (e) {} };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pmg_memory_trainer_' + k)) ?? d; } catch (e) { return d; } };

  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const dateOffsetKey = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  let state = load('state', {
    xp: 0,
    played: 0,
    streak: 0,
    lastDay: '',
    best: {},
    daily: {},       // { 'YYYY-MM-DD': ['matrix', ...] }
    palaceItems: {}  // { roomId: { '0': { item, cue }, ... } }
  });
  const persist = () => save('state', state);

  let activeTab = 'home';
  let activeGame = null;
  let activeRoomId = DATA.palaces[0].id;
  let gameTimerIds = [];
  let quizState = null;

  // Web Audio tones for Sequence Echo and feedback
  let audioCtx = null;
  function tone(freq, dur = 0.16, type = 'sine', vol = 0.08) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (e) {}
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  function clearGameTimers() {
    while (gameTimerIds.length) clearTimeout(gameTimerIds.pop());
  }
  const wait = (fn, ms) => {
    const id = setTimeout(fn, ms);
    gameTimerIds.push(id);
    return id;
  };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getLevelInfo() {
    const lvl = Math.floor(state.xp / 100) + 1;
    const into = state.xp % 100;
    return { lvl, into, need: 100 };
  }

  function dailyPicks() {
    const dayNum = Math.floor(Date.now() / 86400000);
    const ids = DATA.games.map((g) => g.id);
    return [ids[dayNum % ids.length], ids[(dayNum + 2) % ids.length], ids[(dayNum + 4) % ids.length]];
  }

  function recordFinish(gameId, score) {
    const today = todayKey();
    state.played += 1;
    const earnedXp = Math.max(15, Math.min(80, Math.round(score / 4) + 15));
    state.xp += earnedXp;

    if (score > (state.best[gameId] || 0)) state.best[gameId] = score;

    if (!state.daily[today]) state.daily[today] = [];
    if (!state.daily[today].includes(gameId)) state.daily[today].push(gameId);

    if (state.lastDay !== today) {
      const yest = dateOffsetKey(1);
      state.streak = state.lastDay === yest ? state.streak + 1 : 1;
      state.lastDay = today;
    }
    persist();
    renderHeader();
    return earnedXp;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderHeader() {
    const { lvl } = getLevelInfo();
    $('hdr-streak').textContent = `🔥 ${state.streak}d`;
    $('hdr-level').textContent = `Lv ${lvl}`;
  }

  function openModal(html) {
    $('modal-box').innerHTML = html;
    $('modal-bg').hidden = false;
  }
  function closeModal() {
    $('modal-bg').hidden = true;
  }
  $('modal-bg').onclick = (e) => { if (e.target === $('modal-bg')) closeModal(); };

  function openLesson(id) {
    const lesson = DATA.lessons.find((l) => l.id === id);
    if (!lesson) return;
    openModal(
      `<div class="row spread" style="margin-bottom:8px;">` +
      `<b style="font-size:1.05rem;">${lesson.icon} ${esc(lesson.title)}</b>` +
      `<button type="button" id="m-close" style="padding:5px 10px;">✕</button></div>` +
      `<p class="muted small" style="margin:0 0 10px;">${esc(lesson.summary)} · ${lesson.time} read</p>` +
      `<ol style="padding-left:18px;margin:0 0 12px;display:grid;gap:8px;font-size:.9rem;">` +
      lesson.steps.map((s) => `<li>${esc(s)}</li>`).join('') +
      `</ol>` +
      `<div style="background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.35);border-radius:12px;padding:10px;font-size:.84rem;">` +
      `<b>Try it:</b> ${esc(lesson.tip)}</div>` +
      `<div style="margin-top:14px;"><button type="button" id="m-done" class="primary" style="width:100%;">Got it!</button></div>`
    );
    $('m-close').onclick = closeModal;
    $('m-done').onclick = closeModal;
  }

  function renderHome() {
    const { into, need } = getLevelInfo();
    const today = todayKey();
    const doneToday = state.daily[today] || [];
    const picks = dailyPicks();
    const completedCount = picks.filter((id) => doneToday.includes(id)).length;

    $('xp-label').textContent = `${into} / ${need} XP to next level`;
    $('today-done-label').textContent = `${completedCount} / 3 daily drills`;
    $('xp-fill').style.width = `${Math.round((into / need) * 100)}%`;

    $('hero-title').textContent = completedCount === 3 ? 'Daily Workout Complete! 🎉' : 'Train Your Memory Daily';

    $('daily-list').innerHTML = picks.map((id) => {
      const g = DATA.games.find((x) => x.id === id);
      const isDone = doneToday.includes(id);
      return `<button type="button" class="daily-item${isDone ? ' done' : ''}" data-gid="${g.id}">` +
        `<div class="d-ico" style="background:${g.color};">${g.icon}</div>` +
        `<div class="d-mid"><b>${g.name}</b><small>${g.skill} · ${g.desc}</small></div>` +
        `<span class="d-tag">${isDone ? '✓ Done' : 'Play →'}</span></button>`;
    }).join('');
    $('daily-list').querySelectorAll('button').forEach((b) => {
      b.onclick = () => launchGame(b.dataset.gid);
    });

    const nextId = picks.find((id) => !doneToday.includes(id)) || picks[0];
    $('start-daily-btn').textContent = completedCount === 3 ? 'Replay →' : 'Start Next →';
    $('start-daily-btn').onclick = () => launchGame(nextId);

    $('home-lessons').innerHTML = DATA.lessons.slice(0, 3).map((l) =>
      `<button type="button" class="lesson-card" data-lid="${l.id}">` +
      `<div class="d-ico">${l.icon}</div>` +
      `<div class="d-mid"><b>${esc(l.title)}</b><small>${esc(l.summary)}</small></div>` +
      `<span class="muted small">${l.time}</span></button>`
    ).join('');
    $('home-lessons').querySelectorAll('button').forEach((b) => {
      b.onclick = () => openLesson(b.dataset.lid);
    });
  }

  function renderGamesHub() {
    $('games-hub').hidden = false;
    $('game-arena').hidden = true;
    $('games-grid').innerHTML = DATA.games.map((g) => {
      const best = state.best[g.id] || 0;
      return `<button type="button" class="game-tile" data-gid="${g.id}">` +
        `<div class="g-top"><div class="g-ico" style="background:${g.color};">${g.icon}</div>` +
        `<span class="g-best">${best ? `Best ${best}` : 'New'}</span></div>` +
        `<b>${g.name}</b><small>${g.desc}</small>` +
        `<span class="g-skill">${g.skill}</span></button>`;
    }).join('');
    $('games-grid').querySelectorAll('button').forEach((b) => {
      b.onclick = () => launchGame(b.dataset.gid);
    });
  }

  function setArenaMeta(roundText, score) {
    $('arena-round').textContent = roundText;
    $('arena-score').textContent = `${score} pts`;
  }

  function showGameOver(gameId, score, summary) {
    clearGameTimers();
    const xp = recordFinish(gameId, score);
    const g = DATA.games.find((x) => x.id === gameId);
    const best = state.best[gameId] || score;
    $('arena-box').innerHTML =
      `<div style="font-size:2.6rem;">${score > 0 ? '🏆' : '💪'}</div>` +
      `<h2 style="margin:0;">${g.name} Complete</h2>` +
      `<p class="muted" style="margin:0;">${esc(summary)}</p>` +
      `<div class="stats-grid" style="width:min(100%,320px);margin:4px 0;">` +
      `<div class="stat-box"><b>${score}</b><small>Score</small></div>` +
      `<div class="stat-box"><b>${best}</b><small>Best</small></div>` +
      `<div class="stat-box" style="color:var(--ok);"><b>+${xp}</b><small>XP</small></div></div>` +
      `<div class="row" style="justify-content:center;">` +
      `<button type="button" id="go-retry" class="primary">Play Again</button>` +
      `<button type="button" id="go-hub">All Games</button></div>`;
    $('go-retry').onclick = () => launchGame(gameId);
    $('go-hub').onclick = () => { clearGameTimers(); activeGame = null; renderGamesHub(); };
  }

  function launchGame(gameId) {
    clearGameTimers();
    activeGame = gameId;
    if (activeTab !== 'games') switchTab('games', false);
    $('games-hub').hidden = true;
    $('game-arena').hidden = false;

    const map = {
      matrix: startMatrixGame,
      numbers: startNumbersGame,
      pairs: startPairsGame,
      echo: startEchoGame,
      faces: startFacesGame,
      words: startWordsGame
    };
    (map[gameId] || startMatrixGame)();
  }

  // ── 1. SPATIAL GRID (Matrix Recall) ─────────────────────
  function startMatrixGame() {
    let round = 1, score = 0, lives = 2;

    function playRound() {
      const size = round >= 4 ? 4 : 3;
      const count = Math.min(size * size - 2, 2 + round);
      const targets = new Set(shuffle([...Array(size * size).keys()]).slice(0, count));
      const picked = new Set();
      let inputOpen = false;

      setArenaMeta(`Round ${round} · ❤ ${lives}`, score);
      $('arena-box').innerHTML =
        `<p id="mx-msg" class="muted" style="margin:0;">Memorize the glowing tiles…</p>` +
        `<div id="mx-grid" class="matrix" style="grid-template-columns:repeat(${size},1fr);">` +
        Array.from({ length: size * size }, (_, i) => `<button type="button" class="m-cell${targets.has(i) ? ' lit' : ''}" data-i="${i}" aria-label="Tile ${i + 1}"></button>`).join('') +
        `</div>`;

      const cells = $('mx-grid').querySelectorAll('button');
      wait(() => {
        cells.forEach((c) => c.classList.remove('lit'));
        $('mx-msg').textContent = `Tap the ${count} tiles from memory!`;
        inputOpen = true;
      }, 950 + round * 140);

      cells.forEach((cell) => {
        cell.onclick = () => {
          if (!inputOpen) return;
          const idx = Number(cell.dataset.i);
          if (picked.has(idx)) return;
          picked.add(idx);
          if (targets.has(idx)) {
            cell.classList.add('hit');
            tone(520 + picked.size * 50, 0.1);
            if (picked.size === targets.size) {
              inputOpen = false;
              score += count * 10;
              setArenaMeta(`Round ${round} · ❤ ${lives}`, score);
              $('mx-msg').textContent = 'Great! Next pattern…';
              if (round >= 6) wait(() => showGameOver('matrix', score, `You cleared all ${round} grid patterns!`), 700);
              else { round++; wait(playRound, 750); }
            }
          } else {
            cell.classList.add('miss');
            tone(190, 0.2, 'sawtooth');
            lives--;
            inputOpen = false;
            targets.forEach((ti) => cells[ti].classList.add('lit'));
            if (lives <= 0) {
              wait(() => showGameOver('matrix', score, `Reached round ${round}.`), 900);
            } else {
              $('mx-msg').textContent = `Missed! ${lives} try left — retrying…`;
              wait(playRound, 1100);
            }
          }
        };
      });
    }
    playRound();
  }

  // ── 2. NUMBER SPAN (Digit Recall) ───────────────────────
  function startNumbersGame() {
    let digits = 3, score = 0, lives = 2;

    function playRound() {
      const seq = Array.from({ length: digits }, () => Math.floor(Math.random() * 10)).join('');
      const chunked = seq.replace(/(\d{3})(?=\d)/g, '$1 ');
      setArenaMeta(`${digits} digits · ❤ ${lives}`, score);
      $('arena-box').innerHTML =
        `<p class="muted" style="margin:0;">Memorize this number (try chunking!):</p>` +
        `<div class="big-display">${chunked}</div>` +
        `<small class="muted">Hiding in a moment…</small>`;

      wait(() => {
        $('arena-box').innerHTML =
          `<p style="margin:0;">Type the ${digits}-digit number:</p>` +
          `<input id="num-in" class="input-lg" type="tel" inputmode="numeric" maxlength="${digits}" autocomplete="off" placeholder="${'•'.repeat(digits)}">` +
          `<button id="num-sub" type="button" class="primary">Check Answer</button>`;
        const inp = $('num-in');
        inp.focus();
        const submit = () => {
          const val = inp.value.replace(/\D/g, '');
          if (val === seq) {
            tone(660, 0.14);
            score += digits * 12;
            digits++;
            if (digits > 9) showGameOver('numbers', score, 'Incredible 9-digit span mastered!');
            else { toast(`Exact match! Now ${digits} digits`); playRound(); }
          } else {
            tone(180, 0.25, 'sawtooth');
            lives--;
            if (lives <= 0) showGameOver('numbers', score, `Answer was ${chunked}. Max span: ${digits - 1} digits.`);
            else {
              toast(`Was ${chunked} — 1 try left`);
              playRound();
            }
          }
        };
        $('num-sub').onclick = submit;
        inp.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
      }, 1100 + digits * 360);
    }
    playRound();
  }

  // ── 3. CARD PAIRS (Visual Match) ────────────────────────
  function startPairsGame() {
    const theme = DATA.pairThemes[Math.floor(Math.random() * DATA.pairThemes.length)];
    const deck = shuffle([...theme, ...theme]);
    let open = [], matched = 0, moves = 0, lock = false;

    setArenaMeta(`0/8 pairs`, 0);
    $('arena-box').innerHTML =
      `<p id="pr-msg" class="muted" style="margin:0;">Find all 8 matching pairs</p>` +
      `<div id="pr-grid" class="pairs-grid" style="grid-template-columns:repeat(4,1fr);">` +
      deck.map((_, i) => `<button type="button" class="pair-card" data-i="${i}" aria-label="Card ${i + 1}">?</button>`).join('') +
      `</div>`;

    const cards = $('pr-grid').querySelectorAll('button');
    cards.forEach((btn) => {
      btn.onclick = () => {
        if (lock || btn.classList.contains('open') || btn.classList.contains('matched')) return;
        const i = Number(btn.dataset.i);
        btn.classList.add('open');
        btn.textContent = deck[i];
        tone(440 + i * 20, 0.08);
        open.push(i);
        if (open.length === 2) {
          moves++;
          lock = true;
          const [a, b] = open;
          if (deck[a] === deck[b]) {
            cards[a].classList.replace('open', 'matched');
            cards[b].classList.replace('open', 'matched');
            matched++;
            tone(740, 0.14);
            open = [];
            lock = false;
            const curScore = Math.max(20, 220 - moves * 8);
            setArenaMeta(`${matched}/8 · ${moves} moves`, curScore);
            if (matched === theme.length) {
              wait(() => showGameOver('pairs', curScore, `Matched all 8 pairs in ${moves} moves!`), 450);
            }
          } else {
            wait(() => {
              cards[a].classList.remove('open'); cards[a].textContent = '?';
              cards[b].classList.remove('open'); cards[b].textContent = '?';
              open = [];
              lock = false;
            }, 650);
          }
        }
      };
    });
  }

  // ── 4. SEQUENCE ECHO (Simon Tone + Light) ───────────────
  function startEchoGame() {
    const freqs = [261.6, 329.6, 392.0, 523.3];
    const seq = [];
    let playerIdx = 0, locked = true, score = 0;

    $('arena-box').innerHTML =
      `<p id="ec-msg" class="muted" style="margin:0;">Watch &amp; listen carefully…</p>` +
      `<div class="echo-grid">` +
      [0, 1, 2, 3].map((i) => `<button type="button" class="echo-pad echo-${i}" data-i="${i}" aria-label="Pad ${i + 1}"></button>`).join('') +
      `</div>`;
    const pads = $('arena-box').querySelectorAll('.echo-pad');

    function flashPad(i, ms = 360) {
      pads[i].classList.add('flash');
      tone(freqs[i], ms / 1000, 'triangle', 0.1);
      wait(() => pads[i].classList.remove('flash'), ms);
    }

    function nextRound() {
      seq.push(Math.floor(Math.random() * 4));
      playerIdx = 0;
      locked = true;
      setArenaMeta(`Step ${seq.length}`, score);
      $('ec-msg').textContent = `Watch sequence (${seq.length})`;
      seq.forEach((p, idx) => {
        wait(() => flashPad(p, 320), 500 + idx * 520);
      });
      wait(() => {
        locked = false;
        $('ec-msg').textContent = 'Your turn!';
      }, 500 + seq.length * 520);
    }

    pads.forEach((pad) => {
      pad.onclick = () => {
        if (locked) return;
        const i = Number(pad.dataset.i);
        flashPad(i, 220);
        if (i === seq[playerIdx]) {
          playerIdx++;
          if (playerIdx === seq.length) {
            locked = true;
            score += seq.length * 15;
            setArenaMeta(`Step ${seq.length}`, score);
            $('ec-msg').textContent = 'Nice! Adding one more…';
            wait(nextRound, 750);
          }
        } else {
          locked = true;
          tone(160, 0.3, 'sawtooth');
          wait(() => showGameOver('echo', score, `Remembered a sequence of ${seq.length - 1} steps!`), 450);
        }
      };
    });
    nextRound();
  }

  // ── 5. NAME & FACE MATCH ────────────────────────────────
  function startFacesGame() {
    const people = shuffle(DATA.faces).slice(0, 4);
    let studyIdx = 0, quizOrder = [], quizIdx = 0, score = 0, right = 0;

    function showStudy() {
      const p = people[studyIdx];
      setArenaMeta(`Study ${studyIdx + 1}/${people.length}`, 0);
      $('arena-box').innerHTML =
        `<p class="muted" style="margin:0;">Remember this person's name &amp; role:</p>` +
        `<div class="face-card">` +
        `<div class="face-avatar" style="background:${p.bg};">${p.emoji}</div>` +
        `<b style="display:block;font-size:1.35rem;">${p.name}</b>` +
        `<span class="muted">${p.role}</span></div>` +
        `<button id="fc-next" type="button" class="primary">${studyIdx === people.length - 1 ? 'Start Quiz →' : 'Next Person →'}</button>`;
      $('fc-next').onclick = () => {
        studyIdx++;
        if (studyIdx < people.length) showStudy();
        else { quizOrder = shuffle(people); showQuiz(); }
      };
    }

    function showQuiz() {
      const p = quizOrder[quizIdx];
      const opts = shuffle([p.name, ...shuffle(people.filter((x) => x.name !== p.name)).slice(0, 3).map((x) => x.name)]);
      setArenaMeta(`Quiz ${quizIdx + 1}/${quizOrder.length}`, score);
      $('arena-box').innerHTML =
        `<p style="margin:0;">Who is the <b>${p.role}</b>?</p>` +
        `<div class="face-avatar" style="background:${p.bg};">${p.emoji}</div>` +
        `<div class="choice-grid">` +
        opts.map((n) => `<button type="button" class="choice-btn" data-n="${esc(n)}">${esc(n)}</button>`).join('') +
        `</div>`;

      const btns = $('arena-box').querySelectorAll('.choice-btn');
      let answered = false;
      btns.forEach((b) => {
        b.onclick = () => {
          if (answered) return;
          answered = true;
          const pick = b.dataset.n;
          if (pick === p.name) {
            b.classList.add('right');
            tone(660, 0.14);
            score += 40;
            right++;
          } else {
            b.classList.add('wrong');
            tone(190, 0.22, 'sawtooth');
            btns.forEach((x) => { if (x.dataset.n === p.name) x.classList.add('right'); });
          }
          wait(() => {
            quizIdx++;
            if (quizIdx < quizOrder.length) showQuiz();
            else showGameOver('faces', score, `Matched ${right} of ${quizOrder.length} names & faces!`);
          }, 800);
        };
      });
    }
    showStudy();
  }

  // ── 6. WORD CHAIN (Verbal Recall) ───────────────────────
  function startWordsGame() {
    const pool = shuffle(DATA.words);
    const targets = pool.slice(0, 5);
    const options = shuffle([...targets, ...pool.slice(5, 10)]);
    const picked = new Set();

    setArenaMeta('Memorize 5 words', 0);
    $('arena-box').innerHTML =
      `<p class="muted" style="margin:0;">Link these 5 words into a quick story:</p>` +
      `<div class="word-chips">${targets.map((w) => `<span class="word-chip picked">${esc(w)}</span>`).join('')}</div>` +
      `<button id="wc-ready" type="button" class="primary">I'm Ready →</button>`;

    const goQuiz = () => {
      clearGameTimers();
      setArenaMeta('Pick the 5 words', 0);
      $('arena-box').innerHTML =
        `<p style="margin:0;">Tap the <b>5 words</b> you saw:</p>` +
        `<div id="wc-opts" class="word-chips">` +
        options.map((w) => `<button type="button" class="word-chip" data-w="${esc(w)}">${esc(w)}</button>`).join('') +
        `</div>` +
        `<button id="wc-check" type="button" class="primary" disabled>Check (0/5)</button>`;

      const btns = $('wc-opts').querySelectorAll('button');
      btns.forEach((b) => {
        b.onclick = () => {
          const w = b.dataset.w;
          if (picked.has(w)) { picked.delete(w); b.classList.remove('picked'); }
          else if (picked.size < 5) { picked.add(w); b.classList.add('picked'); }
          $('wc-check').disabled = picked.size !== 5;
          $('wc-check').textContent = `Check (${picked.size}/5)`;
        };
      });

      $('wc-check').onclick = () => {
        let hits = 0;
        const targetSet = new Set(targets);
        btns.forEach((b) => {
          b.disabled = true;
          const w = b.dataset.w;
          if (targetSet.has(w)) { b.classList.add('right'); if (picked.has(w)) hits++; }
          else if (picked.has(w)) b.classList.add('wrong');
        });
        const score = hits * 30;
        tone(hits >= 4 ? 700 : 320, 0.18);
        wait(() => showGameOver('words', score, `Recalled ${hits} of 5 words correctly!`), 950);
      };
    };

    $('wc-ready').onclick = goQuiz;
    wait(goQuiz, 6500);
  }

  // ── VIRTUAL MIND PALACE ─────────────────────────────────
  function renderPalace() {
    const room = DATA.palaces.find((r) => r.id === activeRoomId) || DATA.palaces[0];
    const saved = state.palaceItems[room.id] || {};

    $('room-tabs').innerHTML = DATA.palaces.map((r) =>
      `<button type="button" class="room-tab${r.id === room.id ? ' active' : ''}" data-rid="${r.id}">${r.icon} ${r.name}</button>`
    ).join('');
    $('room-tabs').querySelectorAll('button').forEach((b) => {
      b.onclick = () => { activeRoomId = b.dataset.rid; quizState = null; renderPalace(); };
    });

    const pinsHtml = room.loci.map((loc, idx) => {
      const has = saved[idx] && saved[idx].item;
      const isActive = quizState && quizState.idx === idx;
      return `<button type="button" class="locus-pin${has ? ' filled' : ''}${isActive ? ' active' : ''}" ` +
        `style="left:${loc.x}%;top:${loc.y}%;" data-idx="${idx}" title="${esc(loc.name)}">${idx + 1}</button>`;
    }).join('');
    $('palace-stage').innerHTML = room.svg + pinsHtml;
    $('palace-stage').querySelectorAll('.locus-pin').forEach((p) => {
      p.onclick = () => {
        if (quizState) return;
        editLocus(room, Number(p.dataset.idx));
      };
    });

    if (quizState) {
      renderPalaceQuiz(room, saved);
      $('loci-list').hidden = true;
    } else {
      $('palace-quiz-box').hidden = true;
      $('loci-list').hidden = false;
      $('loci-list').innerHTML = room.loci.map((loc, idx) => {
        const entry = saved[idx];
        return `<button type="button" class="locus-row" data-idx="${idx}">` +
          `<div class="locus-num">${idx + 1}</div>` +
          `<div class="locus-body"><b>${esc(loc.name)}${entry?.item ? ' — ' + esc(entry.item) : ''}</b>` +
          `<small>${entry?.cue ? esc(entry.cue) : 'Tap to attach a memory item'}</small></div>` +
          `<span class="muted small">${entry?.item ? 'Edit' : '+ Add'}</span></button>`;
      }).join('');
      $('loci-list').querySelectorAll('button').forEach((b) => {
        b.onclick = () => editLocus(room, Number(b.dataset.idx));
      });
    }
  }

  function editLocus(room, idx) {
    const loc = room.loci[idx];
    const saved = (state.palaceItems[room.id] || {})[idx] || { item: '', cue: '' };
    openModal(
      `<div class="row spread"><b style="font-size:1rem;">Spot #${idx + 1}: ${esc(loc.name)}</b>` +
      `<button type="button" id="m-close" style="padding:5px 10px;">✕</button></div>` +
      `<label>Item / Fact to Remember<input id="loc-item" type="text" maxlength="60" placeholder="e.g. Fresh Milk, Key Idea #1" value="${esc(saved.item)}"></label>` +
      `<label>Vivid Mental Picture (Cue)<textarea id="loc-cue" rows="2" maxlength="160" placeholder="e.g. A giant bottle dancing on the ${esc(loc.name.toLowerCase())}">${esc(saved.cue)}</textarea></label>` +
      `<div class="row" style="margin-top:14px;">` +
      (saved.item ? `<button type="button" id="loc-clear" class="danger">Clear</button>` : '') +
      `<button type="button" id="loc-save" class="primary" style="flex:1;">Save Spot</button></div>`
    );
    $('m-close').onclick = closeModal;
    $('loc-save').onclick = () => {
      const item = $('loc-item').value.trim();
      const cue = $('loc-cue').value.trim();
      if (!state.palaceItems[room.id]) state.palaceItems[room.id] = {};
      if (item) state.palaceItems[room.id][idx] = { item, cue };
      else delete state.palaceItems[room.id][idx];
      persist();
      closeModal();
      renderPalace();
      toast(item ? 'Saved to Mind Palace' : 'Spot cleared');
    };
    const clr = $('loc-clear');
    if (clr) clr.onclick = () => {
      if (state.palaceItems[room.id]) delete state.palaceItems[room.id][idx];
      persist();
      closeModal();
      renderPalace();
    };
  }

  function renderPalaceQuiz(room, saved) {
    const box = $('palace-quiz-box');
    box.hidden = false;
    const filledIdxs = quizState.indices;
    if (quizState.pos >= filledIdxs.length) {
      const xp = 20 + quizState.hits * 10;
      state.xp += xp;
      persist();
      renderHeader();
      box.innerHTML =
        `<div style="text-align:center;">` +
        `<b style="font-size:1.1rem;">Palace Quiz Done! 🎉</b>` +
        `<p class="muted" style="margin:6px 0 12px;">Recalled <b>${quizState.hits} / ${filledIdxs.length}</b> spots (+${xp} XP)</p>` +
        `<button type="button" id="pq-exit" class="primary">Back to Palace</button></div>`;
      $('pq-exit').onclick = () => { quizState = null; renderPalace(); };
      return;
    }

    const locIdx = filledIdxs[quizState.pos];
    const loc = room.loci[locIdx];
    const entry = saved[locIdx];
    box.innerHTML =
      `<div class="row spread" style="margin-bottom:6px;">` +
      `<b>Recall Spot #${locIdx + 1}: ${esc(loc.name)}</b>` +
      `<small class="muted">${quizState.pos + 1}/${filledIdxs.length}</small></div>` +
      (quizState.revealed
        ? `<p style="margin:6px 0;"><b>${esc(entry.item)}</b><br><span class="muted small">${esc(entry.cue || '')}</span></p>` +
          `<div class="row" style="margin-top:10px;">` +
          `<button type="button" id="pq-miss" class="danger" style="flex:1;">Forgot</button>` +
          `<button type="button" id="pq-hit" class="good" style="flex:1;">Got It!</button></div>`
        : `<p class="muted small" style="margin:4px 0 10px;">Picture this spot in your mind. What did you place here?</p>` +
          `<div class="row"><button type="button" id="pq-rev" class="primary" style="flex:1;">Reveal Answer</button>` +
          `<button type="button" id="pq-cancel">Exit</button></div>`);

    if ($('pq-rev')) $('pq-rev').onclick = () => { quizState.revealed = true; renderPalaceQuiz(room, saved); };
    if ($('pq-cancel')) $('pq-cancel').onclick = () => { quizState = null; renderPalace(); };
    if ($('pq-hit')) $('pq-hit').onclick = () => { quizState.hits++; quizState.pos++; quizState.revealed = false; renderPalace(); };
    if ($('pq-miss')) $('pq-miss').onclick = () => { quizState.pos++; quizState.revealed = false; renderPalace(); };
  }

  $('palace-sample-btn').onclick = () => {
    const room = DATA.palaces.find((r) => r.id === activeRoomId) || DATA.palaces[0];
    state.palaceItems[room.id] = {};
    room.sample.forEach((s, i) => { state.palaceItems[room.id][i] = { item: s.item, cue: s.cue }; });
    quizState = null;
    persist();
    renderPalace();
    toast(`Loaded sample list into ${room.name}`);
  };

  $('palace-quiz-btn').onclick = () => {
    const room = DATA.palaces.find((r) => r.id === activeRoomId) || DATA.palaces[0];
    const saved = state.palaceItems[room.id] || {};
    const indices = room.loci.map((_, i) => i).filter((i) => saved[i]?.item);
    if (!indices.length) { toast('Add at least 1 item (or tap Load Sample) first'); return; }
    quizState = { indices, pos: 0, hits: 0, revealed: false };
    renderPalace();
  };

  // ── STATS TAB ───────────────────────────────────────────
  function renderStats() {
    $('st-played').textContent = state.played;
    $('st-streak').textContent = state.streak;
    $('st-xp').textContent = state.xp;

    const days = [];
    let maxVal = 1;
    for (let i = 6; i >= 0; i--) {
      const k = dateOffsetKey(i);
      const count = (state.daily[k] || []).length;
      if (count > maxVal) maxVal = count;
      const d = new Date(); d.setDate(d.getDate() - i);
      days.push({ label: d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2), count });
    }
    $('week-bars').innerHTML = days.map((d) =>
      `<div class="w-col"><div class="w-bar${d.count ? '' : ' zero'}" style="height:${d.count ? Math.round((d.count / maxVal) * 78) : 3}px;" title="${d.count} drills"></div><small>${d.label}</small></div>`
    ).join('');

    $('best-list').innerHTML = DATA.games.map((g) =>
      `<div class="locus-row" style="cursor:default;">` +
      `<div class="d-ico" style="width:34px;height:34px;font-size:1.1rem;background:${g.color};">${g.icon}</div>` +
      `<div class="locus-body"><b>${g.name}</b><small>${g.skill} memory</small></div>` +
      `<b>${state.best[g.id] || 0} pts</b></div>`
    ).join('');

    $('all-lessons').innerHTML = DATA.lessons.map((l) =>
      `<button type="button" class="lesson-card" data-lid="${l.id}" style="margin-bottom:6px;background:var(--surface2);">` +
      `<div class="d-ico" style="width:34px;height:34px;font-size:1.1rem;">${l.icon}</div>` +
      `<div class="d-mid"><b>${esc(l.title)}</b><small>${esc(l.summary)}</small></div>` +
      `<span class="muted small">${l.time}</span></button>`
    ).join('');
    $('all-lessons').querySelectorAll('button').forEach((b) => {
      b.onclick = () => openLesson(b.dataset.lid);
    });
  }

  $('reset-btn').onclick = () => {
    openModal(
      `<b style="font-size:1rem;">Reset all Memory Trainer data?</b>` +
      `<p class="muted small" style="margin:6px 0 14px;">This clears your scores, streak, and Mind Palace items on this device.</p>` +
      `<div class="row"><button type="button" id="rst-cancel" style="flex:1;">Cancel</button>` +
      `<button type="button" id="rst-ok" class="danger" style="flex:1;">Reset Everything</button></div>`
    );
    $('rst-cancel').onclick = closeModal;
    $('rst-ok').onclick = () => {
      state = { xp: 0, played: 0, streak: 0, lastDay: '', best: {}, daily: {}, palaceItems: {} };
      quizState = null;
      persist();
      closeModal();
      renderHeader();
      renderStats();
      toast('Data cleared');
    };
  };

  // ── NAVIGATION ──────────────────────────────────────────
  function switchTab(tab, showHub = true) {
    clearGameTimers();
    activeTab = tab;
    $('view-home').hidden = tab !== 'home';
    $('view-games').hidden = tab !== 'games';
    $('view-palace').hidden = tab !== 'palace';
    $('view-stats').hidden = tab !== 'stats';
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    renderHeader();
    if (tab === 'home') renderHome();
    if (tab === 'games' && showHub) renderGamesHub();
    if (tab === 'palace') renderPalace();
    if (tab === 'stats') renderStats();
    window.scrollTo(0, 0);
  }

  document.querySelectorAll('.tab-btn').forEach((b) => {
    b.onclick = () => switchTab(b.dataset.tab);
  });
  $('arena-back').onclick = () => { clearGameTimers(); activeGame = null; renderGamesHub(); };

  renderHeader();
  switchTab('home');
})();
