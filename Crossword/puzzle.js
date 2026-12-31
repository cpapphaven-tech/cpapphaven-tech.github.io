/* Builds a crossword from the word bank. The same date and size always give the same puzzle. */
(() => {
  // Small repeatable random number generator
  function random(seed) {
    let h = 2166136261;
    for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const bank = () => window.CROSSWORD_WORDS.trim().split('\n').map((l) => {
    const [word, clue] = l.split('|');
    return { word, clue };
  });

  function attempt(size, words, rnd) {
    const grid = Array(size * size).fill('');
    const used = Array(size * size).fill(0);     // 1 = part of an across word, 2 = of a down word
    const placed = [];
    const at = (r, c) => (r >= 0 && c >= 0 && r < size && c < size ? grid[r * size + c] : '');

    // How many letters the word would share if put here; -1 if it does not fit
    function fits(word, r, c, down) {
      const dr = down ? 1 : 0, dc = down ? 0 : 1;
      if (r < 0 || c < 0 || r + dr * (word.length - 1) >= size || c + dc * (word.length - 1) >= size) return -1;
      if (at(r - dr, c - dc) || at(r + dr * word.length, c + dc * word.length)) return -1;
      let shared = 0;
      for (let i = 0; i < word.length; i++) {
        const y = r + dr * i, x = c + dc * i, k = y * size + x;
        if (grid[k]) {
          if (grid[k] !== word[i] || used[k] & (down ? 2 : 1)) return -1;
          shared++;
        } else if (at(y + dc, x + dr) || at(y - dc, x - dr)) return -1;   // would touch a neighbour
      }
      return shared === word.length ? -1 : shared;
    }
    function put(entry, r, c, down) {
      for (let i = 0; i < entry.word.length; i++) {
        const k = (r + (down ? i : 0)) * size + c + (down ? 0 : i);
        grid[k] = entry.word[i];
        used[k] |= down ? 2 : 1;
      }
      placed.push({ ...entry, r, c, down });
    }

    const pool = words.filter((w) => w.word.length <= size)
      .map((w) => ({ w, key: rnd() })).sort((a, b) => a.key - b.key).map((x) => x.w);
    const first = pool.findIndex((w) => w.word.length >= Math.min(7, size - 3));
    const [start] = pool.splice(first, 1);
    put(start, rnd() < 0.5 ? 0 : 1, Math.floor(rnd() * (size - start.word.length + 1)), false);

    let shared = 0;
    for (let pass = 0; pass < 3; pass++) {
      for (let p = 0; p < pool.length; p++) {
        const entry = pool[p];
        if (!entry) continue;
        let best = null;
        for (let k = 0; k < grid.length; k++) {
          if (!grid[k]) continue;
          const i = entry.word.indexOf(grid[k]);
          if (i < 0) continue;
          for (let j = i; j >= 0; j = entry.word.indexOf(grid[k], j + 1)) {
            for (const down of [false, true]) {
              const r = Math.floor(k / size) - (down ? j : 0), c = (k % size) - (down ? 0 : j);
              const n = fits(entry.word, r, c, down);
              if (n < 1) continue;
              const score = n * 10 + rnd() * 6;
              if (!best || score > best.score) best = { r, c, down, n, score };
            }
          }
        }
        if (best) { put(entry, best.r, best.c, best.down); shared += best.n; pool[p] = null; }
      }
    }
    return { size, grid, placed, score: placed.length * 3 + shared * 4 + grid.filter(Boolean).length };
  }

  window.makeCrossword = (seed, size) => {
    const words = bank(), rnd = random(`${seed}/${size}`);
    let best = null;
    for (let i = 0; i < 40; i++) {
      const next = attempt(size, words, rnd);
      if (!best || next.score > best.score) best = next;
    }
    // Number the squares the newspaper way: left to right, top to bottom
    const numbers = {};
    let n = 0;
    best.placed.map((w) => w.r * size + w.c).sort((a, b) => a - b).forEach((k) => { if (!numbers[k]) numbers[k] = ++n; });
    best.words = best.placed.map((w) => ({
      word: w.word, clue: w.clue, down: w.down, number: numbers[w.r * size + w.c],
      cells: Array.from({ length: w.word.length }, (_, i) => (w.r + (w.down ? i : 0)) * size + w.c + (w.down ? 0 : i))
    })).sort((a, b) => a.down - b.down || a.number - b.number);
    best.numbers = numbers;
    delete best.placed;
    return best;
  };
})();
