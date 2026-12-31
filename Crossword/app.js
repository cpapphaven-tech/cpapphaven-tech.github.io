/* Daily Crossword. Progress is saved only in this browser. */
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'pmg-crossword-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const saved = load();
  saved.games ||= {};
  saved.solved ||= [];
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private window */ } };

  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const daysAgo = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };

  let size = saved.size === 13 ? 13 : 9, date = iso(new Date());
  let puzzle, game, cur = 0, down = false;

  const answer = () => puzzle.words.map((w) => w.word).join(' ');
  const wordAt = (cell, dir) => puzzle.words.find((w) => w.down === dir && w.cells.includes(cell));
  const word = () => wordAt(cur, down) || wordAt(cur, !down);
  const full = (w) => w.cells.every((k) => game.letters[k] === puzzle.grid[k]);

  function open() {
    puzzle = window.makeCrossword(date, size);
    const id = `${date}/${size}`;
    game = saved.games[id];
    // A changed word bank gives a different puzzle, so old letters are dropped
    if (!game || game.answer !== answer()) game = saved.games[id] = { answer: answer(), letters: {}, wrong: [], given: [], time: 0, done: false };
    const first = puzzle.words[0];
    cur = first.cells[0];
    down = first.down;
    build();
    paint();
  }

  function build() {
    const grid = $('grid');
    grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${size}, 1fr)`;
    grid.style.fontSize = size === 9 ? 'clamp(18px, 6vw, 28px)' : 'clamp(13px, 4.2vw, 20px)';
    grid.replaceChildren(...puzzle.grid.map((letter, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cell';
      b.dataset.k = k;
      if (!letter) { b.classList.add('block'); b.disabled = true; return b; }
      if (puzzle.numbers[k]) b.append(Object.assign(document.createElement('small'), { textContent: puzzle.numbers[k] }));
      b.append(document.createElement('span'));
      b.onclick = () => {
        if (k === cur && wordAt(k, !down)) down = !down;
        cur = k;
        if (!wordAt(cur, down)) down = !down;
        paint(true);
      };
      return b;
    }));
    for (const dir of [false, true]) {
      $(dir ? 'down' : 'across').replaceChildren(...puzzle.words.filter((w) => w.down === dir).map((w) => {
        const li = document.createElement('li');
        li.textContent = `${w.number}. ${w.clue} (${w.word.length})`;
        li.dataset.id = `${w.number}-${+w.down}`;
        li.onclick = () => select(w);
        return li;
      }));
    }
    document.querySelectorAll('[data-size]').forEach((b) => b.classList.toggle('on', Number(b.dataset.size) === size));
    $('date').textContent = new Date(`${date}T12:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  function select(w) {
    down = w.down;
    cur = w.cells.find((k) => game.letters[k] !== puzzle.grid[k]) ?? w.cells[0];
    paint();
    $('grid').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function paint() {
    const w = word();
    $('grid').querySelectorAll('.cell:not(.block)').forEach((b) => {
      const k = Number(b.dataset.k);
      b.querySelector('span').textContent = game.letters[k] || '';
      b.classList.toggle('in', w.cells.includes(k));
      b.classList.toggle('cur', k === cur);
      b.classList.toggle('wrong', game.wrong.includes(k));
      b.classList.toggle('given', game.given.includes(k));
      b.setAttribute('aria-label', `${game.letters[k] || 'empty square'}`);
    });
    document.querySelectorAll('.clues li').forEach((li) => {
      const item = puzzle.words.find((x) => `${x.number}-${+x.down}` === li.dataset.id);
      li.classList.toggle('cur', item === w);
      li.classList.toggle('done', game.done);
    });
    $('clue').textContent = `${w.number} ${w.down ? 'Down' : 'Across'}: ${w.clue} (${w.word.length})`;
    $('message').textContent = game.done ? '★ Solved! Well done. ★'
      : puzzle.grid.every((l, k) => !l || game.letters[k]) ? 'All squares are filled, but something is not right. Try Check.' : '';
    clock();
    streak();
  }

  function finish() {
    if (game.done || !puzzle.grid.every((l, k) => !l || game.letters[k] === l)) return;
    game.done = true;
    // The streak counts only puzzles finished by the solver on their own date
    const helped = game.given.length === puzzle.grid.filter(Boolean).length;
    if (!helped && date === iso(new Date()) && !saved.solved.includes(date)) saved.solved.push(date);
  }

  function streak() {
    let n = 0, i = saved.solved.includes(iso(daysAgo(0))) ? 0 : 1;
    while (saved.solved.includes(iso(daysAgo(i++)))) n++;
    $('streak').textContent = n ? `🔥 ${n} day streak` : '';
  }

  function step(by) {
    const w = word(), i = w.cells.indexOf(cur) + by;
    if (i >= 0 && i < w.cells.length) cur = w.cells[i];
  }

  function neighbourClue(by) {
    const list = puzzle.words, i = list.indexOf(word());
    select(list[(i + by + list.length) % list.length]);
  }

  function type(letter) {
    if (game.done) return;
    if (!game.given.includes(cur)) {
      game.letters[cur] = letter;
      game.wrong = game.wrong.filter((k) => k !== cur);
    }
    step(1);
    finish();
    store();
    paint();
  }

  function erase() {
    if (game.done) return;
    if (!game.letters[cur] || game.given.includes(cur)) step(-1);
    if (!game.given.includes(cur)) {
      delete game.letters[cur];
      game.wrong = game.wrong.filter((k) => k !== cur);
    }
    store();
    paint();
  }

  function give(cells) {
    cells.forEach((k) => {
      if (game.letters[k] !== puzzle.grid[k]) { game.letters[k] = puzzle.grid[k]; game.given.push(k); }
    });
    game.wrong = game.wrong.filter((k) => !cells.includes(k));
  }

  const clock = () => { $('time').textContent = `${Math.floor(game.time / 60)}:${String(game.time % 60).padStart(2, '0')}`; };
  setInterval(() => {
    // Time runs once a letter is in, and only while the page is on screen
    if (document.hidden || game.done || !Object.keys(game.letters).length) return;
    game.time++;
    clock();
    if (game.time % 5 === 0) store();
  }, 1000);
  addEventListener('pagehide', store);

  ['QWERTYUIOP', 'ASDFGHJKL', '⇄ZXCVBNM⌫'].forEach((row) => {
    const div = document.createElement('div');
    for (const ch of row) {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: ch });
      if (ch === '⌫' || ch === '⇄') { b.className = 'wide'; b.setAttribute('aria-label', ch === '⌫' ? 'Delete' : 'Switch across or down'); }
      b.onclick = () => {
        if (ch === '⌫') erase();
        else if (ch === '⇄') { if (wordAt(cur, !down)) { down = !down; paint(); } }
        else type(ch);
      };
      div.append(b);
    }
    $('keys').append(div);
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT') return;
    const arrows = { ArrowLeft: [-1, false], ArrowRight: [1, false], ArrowUp: [-size, true], ArrowDown: [size, true] };
    if (/^[a-z]$/i.test(e.key)) type(e.key.toUpperCase());
    else if (e.key === 'Backspace') erase();
    else if (e.key === 'Tab') neighbourClue(e.shiftKey ? -1 : 1);
    else if (arrows[e.key]) {
      const [move, dir] = arrows[e.key];
      for (let k = cur + move; k >= 0 && k < size * size; k += move) {
        if (!dir && Math.floor(k / size) !== Math.floor(cur / size)) break;
        if (puzzle.grid[k]) { cur = k; down = wordAt(k, dir) ? dir : !dir; paint(); break; }
      }
    } else return;
    e.preventDefault();
  });

  document.querySelectorAll('[data-size]').forEach((b) => {
    b.onclick = () => { store(); size = saved.size = Number(b.dataset.size); open(); store(); };
  });
  for (let i = 0; i <= 30; i++) {
    const d = daysAgo(i);
    $('day').add(new Option(i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), iso(d)));
  }
  $('day').onchange = () => { store(); date = $('day').value; open(); $('day').blur(); };
  $('prev').onclick = () => neighbourClue(-1);
  $('next').onclick = () => neighbourClue(1);
  $('check').onclick = () => {
    game.wrong = Object.keys(game.letters).map(Number).filter((k) => game.letters[k] !== puzzle.grid[k]);
    store();
    paint();
    if (!game.done) $('message').textContent = game.wrong.length ? `${game.wrong.length} wrong letter(s), marked in red.` : 'No mistakes so far.';
  };
  $('hint').onclick = () => { give([cur]); step(1); finish(); store(); paint(); };
  $('solve').onclick = () => {
    if (!confirm('Show the whole answer?')) return;
    give(puzzle.grid.map((l, k) => (l ? k : -1)).filter((k) => k >= 0));
    game.done = true;
    store();
    paint();
  };
  $('clear').onclick = () => {
    if (!confirm('Clear this puzzle and start again?')) return;
    Object.assign(game, { letters: {}, wrong: [], given: [], time: 0, done: false });
    store();
    paint();
  };
  $('print').onclick = () => print();

  // Keep only the dates that can still be opened
  const oldest = iso(daysAgo(30));
  Object.keys(saved.games).forEach((id) => { if (id.split('/')[0] < oldest) delete saved.games[id]; });

  open();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
