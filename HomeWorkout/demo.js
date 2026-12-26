/* Animated cartoon bodybuilder for each exercise. Plain SVG, no libraries or video files. */
(function () {
  'use strict';
  // Joints: head, chest, hip, elbowA, handA, elbowB, handB, kneeA, footA, kneeB, footB
  const STAND = [100,40, 100,62, 100,110, 74,82, 70,108, 126,82, 130,108, 90,142, 86,176, 110,142, 114,176];
  const SIDE = [100,40, 100,62, 100,112, 96,88, 98,114, 104,88, 106,114, 100,144, 98,176, 104,144, 106,176];
  const PLANK = [44,100, 64,110, 114,130, 62,138, 62,168, 70,138, 72,168, 144,148, 174,168, 146,150, 178,168];
  const LIE = [34,156, 56,162, 108,166, 72,170, 98,172, 74,170, 100,172, 134,134, 154,170, 140,136, 160,170];
  const set = (p, c) => { const q = p.slice(); Object.keys(c).forEach((i) => q.splice(i * 2, 2, ...c[i])); return q; };

  const kneeA = set(SIDE, { 3:[84,84], 4:[94,104], 5:[114,86], 6:[130,68], 7:[134,110], 8:[126,144] });
  const kneeB = set(SIDE, { 3:[114,86], 4:[130,68], 5:[84,84], 6:[94,104], 9:[138,110], 10:[130,144] });
  const circle = (t) => {
    const a = t * Math.PI * 2, x = Math.cos(a) * 9, y = Math.sin(a) * 9;
    return set(STAND, { 3:[66 + x / 2, 66 + y / 2], 4:[36 + x, 66 + y], 5:[134 - x / 2, 66 + y / 2], 6:[164 - x, 66 + y] });
  };

  // Exercises with planted hands or feet are built from fixed bone lengths, so limbs never
  // stretch or shrink and the hands and feet do not slide.
  const mix = (a, b, t) => a + (b - a) * t;
  const mixP = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const smooth = (t) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;
  // One repetition: move in, hold, move back, hold. Returns 0 (start) to 1 (furthest).
  const rep = (u) => u < 0.35 ? smooth(u / 0.35) : u < 0.5 ? 1 : u < 0.85 ? 1 - smooth((u - 0.5) / 0.35) : 0;
  // Middle joint (knee or elbow) between two points; bend picks the side it points to.
  function joint(a, b, l1, l2, bend) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, d = Math.min(len, l1 + l2 - 0.01);
    const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), ux = dx / len, uy = dy / len;
    return [a[0] + ux * k - uy * h * bend, a[1] + uy * k + ux * h * bend];
  }
  const make = (head, chest, hip, eA, hA, eB, hB, kA, fA, kB, fB) => [head, chest, hip, eA, hA, eB, hB, kA, fA, kB, fB].flat();

  // Arms travel out to the sides and up, never across the chest. Feet open as the arms rise.
  function jacks(u) {
    const t = rep(u), hop = 6 * Math.sin(Math.PI * t);
    const spread = mix(9, 30, t), hipY = 176 - Math.sqrt(66.5 * 66.5 - (spread - 7.5) ** 2), dy = hipY - 110 - hop;
    const a = mix(0.2, 2.9, t);
    const arm = (s) => {
      const sh = [100 + s * 18, 69 + dy];
      const el = [sh[0] + s * Math.sin(a) * 27, sh[1] + Math.cos(a) * 27];
      return [el, [el[0] + s * Math.sin(a) * 25, el[1] + Math.cos(a) * 25]];
    };
    const leg = (s) => {
      const hip = [100 + s * 7.5, hipY - hop], foot = [100 + s * spread, 176 - hop];
      return [mixP(hip, foot, 0.5), foot];
    };
    return make([100, 40 + dy], [100, 62 + dy], [100, hipY - hop], ...arm(-1), ...arm(1), ...leg(-1), ...leg(1));
  }
  function squat(u) {
    const t = rep(u), foot = [100, 176], hip = mixP([100, 112], [80, 143], t);
    const lean = mix(0, 0.72, t), chest = [hip[0] + Math.sin(lean) * 50, hip[1] - Math.cos(lean) * 50];
    const head = [chest[0] + Math.sin(lean * 0.6) * 22, chest[1] - Math.cos(lean * 0.6) * 22];
    const reach = mix(0.05, 1.5, t), sh = mixP(chest, hip, 0.14);
    const el = [sh[0] + Math.sin(reach) * 26, sh[1] + Math.cos(reach) * 26];
    const hand = [el[0] + Math.sin(reach) * 25, el[1] + Math.cos(reach) * 25];
    const knee = joint(hip, foot, 33, 33, -1);
    return make(head, chest, hip, el, hand, el, hand, knee, foot, knee, foot);
  }
  // Stand, step one foot forward, lower, push back, then the other leg.
  function lunge(u) {
    const second = u >= 0.5, v = (u * 2) % 1;
    const step = v < 0.22 ? smooth(v / 0.22) : v < 0.78 ? 1 : 1 - smooth((v - 0.78) / 0.22);
    const low = v < 0.22 ? 0 : v < 0.45 ? smooth((v - 0.22) / 0.23) : v < 0.55 ? 1 : v < 0.78 ? 1 - smooth((v - 0.55) / 0.23) : 0;
    const air = v < 0.22 || v > 0.78 ? Math.sin(Math.PI * step) * 9 : 0;
    const front = [mix(86, 140, step), 176 - air], rear = [mix(86, 70, low), mix(176, 167, low)];
    const hip = [mix(86, 108, step), mix(mix(112, 117, step), 142, low)];
    const chest = [hip[0] + 2 * step, hip[1] - 50], head = [chest[0] + 1, chest[1] - 22];
    const el = [chest[0] - 2, chest[1] + 30], hand = [chest[0] + 2, chest[1] + 53];
    const kF = joint(hip, front, 33, 33, -1), kR = joint(hip, rear, 33, 33, -1);
    const f = [kF, front], r = [kR, rear];
    return make(head, chest, hip, el, hand, el, hand, ...(second ? r : f), ...(second ? f : r));
  }
  function bridge(u) {
    const t = rep(u), chest = [60, 164], foot = [150, 171];
    const angle = mix(0.02, -0.46, t), hip = [chest[0] + Math.cos(angle) * 48, chest[1] + Math.sin(angle) * 48];
    const knee = joint(hip, foot, 33, 34, -1);
    return make([38, 164], chest, hip, [82, 171], [106, 172], [82, 171], [106, 172], knee, foot, knee, foot);
  }
  // Straight body pivoting on the toes, hands fixed under the shoulders.
  function pushup(u) {
    const t = rep(u), toe = [174, 170], hand = [68, 171];
    const chest = [66, mix(117, 153, t)], hip = mixP(chest, toe, 0.44), knee = mixP(chest, toe, 0.72);
    const elbow = joint(mixP(chest, hip, 0.14), hand, 29, 28, -1);
    const head = [chest[0] - 20, chest[1] - mix(9, 6, t)];
    return make(head, chest, hip, elbow, hand, elbow, hand, knee, toe, knee, toe);
  }
  function dips(u) {
    const t = rep(u), hand = [56, 171], foot = [152, 172];
    const chest = mixP([70, 104], [70, 126], t), hip = mixP([86, 146], [90, 165], t);
    const elbow = joint(mixP(chest, hip, 0.14), hand, 30, 29, 1), knee = joint(hip, foot, 37, 38, -1);
    return make([chest[0] - 3, chest[1] - 22], chest, hip, elbow, hand, elbow, hand, knee, foot, knee, foot);
  }
  // Both legs stay straight and turn about the hips. They stop just above the floor.
  function raises(u) {
    const t = rep(u), a = mix(0.1, 1.45, t), hip = [108, 167];
    const at = (d) => [hip[0] + Math.cos(a) * d, hip[1] - Math.sin(a) * d];
    return make([34, 164], [58, 166], hip, [80, 171], [106, 172], [80, 171], [106, 172], at(33), at(66), at(33), at(66));
  }
  // High plank: one knee comes toward the chest and returns before the other one moves.
  function climbers(u) {
    const second = u >= 0.5, t = rep((u * 2) % 1);
    const chest = [66, 117], hip = [113, 138], back = [170, 169], hand = [68, 171];
    const moving = [mix(back[0], 112, t), mix(back[1], 163, t) - Math.sin(Math.PI * t) * 5];
    const elbow = joint(mixP(chest, hip, 0.14), hand, 29, 28, -1);
    const still = [joint(hip, back, 33, 33, 1), back], bent = [joint(hip, moving, 33, 33, 1), moving];
    return make([46, 108], chest, hip, elbow, hand, elbow, hand, ...(second ? still : bent), ...(second ? bent : still));
  }

  // view: front or side. secs: time for one repetition (both sides where they alternate).
  const MOVES = {
    jacks: { view:'front', secs:3, path:jacks },
    knees: { view:'side', secs:2.2, frames:[kneeA, SIDE, kneeB, SIDE] },
    squat: { view:'side', secs:4.5, path:squat },
    lunge: { view:'side', secs:10, path:lunge },
    bridge: { view:'side', secs:4.5, path:bridge },
    pushup: { view:'side', secs:4.5, path:pushup },
    dips: { view:'side', secs:4.5, path:dips },
    circles: { view:'front', secs:2, path:circle },
    crunch: { view:'side', secs:4.5, frames:[
      set(LIE, { 3:[74,160], 4:[64,148], 5:[76,160], 6:[66,148] }),
      set(LIE, { 0:[54,122], 1:[72,136], 3:[92,140], 4:[78,130], 5:[94,140], 6:[80,130] })] },
    raises: { view:'side', secs:5.5, path:raises },
    climbers: { view:'side', secs:4.4, path:climbers },
    plank: { view:'side', secs:3.5, frames:[
      [38,130, 60,138, 112,148, 62,168, 36,170, 66,168, 40,171, 142,158, 174,170, 144,160, 178,170],
      [38,127, 60,135, 112,144, 62,168, 36,170, 66,168, 40,171, 142,155, 174,170, 144,157, 178,170]] }
  };

  const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;
  const BONES = [[1,0],[2,1],[1,3],[3,4],[1,5],[5,6],[2,7],[7,8],[2,9],[9,10]]; // parent, child
  const pt = (p, i) => [p[i * 2], p[i * 2 + 1]];

  // arc: turn bones around their parent joint so limbs keep their length on big swings.
  function blend(a, b, t, arc) {
    if (!arc) return a.map((v, i) => v + (b[i] - v) * t);
    const out = a.slice();
    out[4] = a[4] + (b[4] - a[4]) * t; out[5] = a[5] + (b[5] - a[5]) * t;
    [[2,1],[1,0],[1,3],[3,4],[1,5],[5,6],[2,7],[7,8],[2,9],[9,10]].forEach(([p, c]) => {
      const polar = (q) => { const dx = q[c * 2] - q[p * 2], dy = q[c * 2 + 1] - q[p * 2 + 1]; return [Math.hypot(dx, dy), Math.atan2(dy, dx)]; };
      const [la, aa] = polar(a), [lb, ab] = polar(b);
      let turn = ab - aa;
      if (turn > Math.PI) turn -= Math.PI * 2;
      if (turn < -Math.PI) turn += Math.PI * 2;
      const len = la + (lb - la) * t, ang = aa + turn * t;
      out[c * 2] = out[p * 2] + Math.cos(ang) * len;
      out[c * 2 + 1] = out[p * 2 + 1] + Math.sin(ang) * len;
    });
    return out;
  }

  function poseAt(move, time) {
    const u = (time / move.secs) % 1;
    if (move.path) return move.path(u);
    const n = move.frames.length, f = u * n, i = Math.floor(f);
    return blend(move.frames[i], move.frames[(i + 1) % n], ease(f - i), move.arc);
  }

  const NEAR = { skin:'#e8a06a', line:'#5a2f18', short:'#f97316', shoe:'#f8fafc' };
  const FAR = { skin:'#b9774c', line:'#4a2614', short:'#b4530f', shoe:'#b8c0cc' };

  // A muscle segment: wider in the belly than at the joints.
  function muscle(a, b, w1, belly, w2, fill, line) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const at = (k, w, s) => (a[0] + dx * k + nx * w * s).toFixed(1) + ' ' + (a[1] + dy * k + ny * w * s).toFixed(1);
    return `<path d="M${at(0,w1,1)} Q${at(.45,belly,1)} ${at(1,w2,1)} A${w2} ${w2} 0 0 0 ${at(1,w2,-1)} Q${at(.45,belly,-1)} ${at(0,w1,-1)} A${w1} ${w1} 0 0 0 ${at(0,w1,1)}Z" fill="${fill}" stroke="${line}" stroke-width="1.4"/>`;
  }
  const dot = (p, r, fill, line) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="1.4"` : ''}/>`;

  const arm = (s, e, h, c) => muscle(s, e, 6.5, 10.5, 4.5, c.skin, c.line) + muscle(e, h, 4.8, 7, 3.2, c.skin, c.line) + dot(h, 4.6, c.skin, c.line);
  function leg(h, k, f, c, side) {
    const cut = [h[0] + (k[0] - h[0]) * .45, h[1] + (k[1] - h[1]) * .45];
    const shoe = side
      ? `<ellipse cx="${f[0] + 4}" cy="${f[1] + 1}" rx="9" ry="5" fill="${c.shoe}" stroke="${c.line}" stroke-width="1.4"/>`
      : `<ellipse cx="${f[0]}" cy="${f[1] + 2}" rx="8" ry="5" fill="${c.shoe}" stroke="${c.line}" stroke-width="1.4"/>`;
    return muscle(h, k, 8.5, 11.5, 5.5, c.skin, c.line) + muscle(k, f, 5.5, 8, 3.5, c.skin, c.line) + muscle(h, cut, 9.5, 11.5, 9, c.short, c.line) + shoe;
  }

  function head(p, chest, side, prone) {
    const [x, y] = p;
    // Tilt the face to match the body.
    const tilt = Math.atan2(x - chest[0], chest[1] - y) * 180 / Math.PI;
    const face = side
      ? `<circle cx="${x + 5}" cy="${y - 1}" r="1.6" fill="#2a140a"/><path d="M${x + 3} ${y + 5}q3 2 6 0" fill="none" stroke="#2a140a" stroke-width="1.3"/>`
      : `<circle cx="${x - 4}" cy="${y - 1}" r="1.6" fill="#2a140a"/><circle cx="${x + 4}" cy="${y - 1}" r="1.6" fill="#2a140a"/><path d="M${x - 5} ${y + 5}q5 4 10 0" fill="none" stroke="#2a140a" stroke-width="1.4"/>`;
    const inner = dot(p, 12, NEAR.skin, NEAR.line)
      + `<path d="M${x - 12} ${y - 2}C${x - 12} ${y - 17} ${x + 12} ${y - 17} ${x + 12} ${y - 3}Q${x} ${y - 10} ${x - 12} ${y - 2}Z" fill="#2a140a"/>` + face;
    // Face-down exercises mirror the head so the eyes look at the floor.
    const flip = prone ? ` translate(${2 * x} 0) scale(-1 1)` : '';
    return `<g transform="rotate(${tilt.toFixed(1)} ${x} ${y})${flip}">${inner}</g>`;
  }

  function draw(key, pose) {
    const side = MOVES[key].view === 'side';
    const [hd, ch, hip, eA, hA, eB, hB, kA, fA, kB, fB] = Array.from({ length: 11 }, (_, i) => pt(pose, i));
    const dx = hip[0] - ch[0], dy = hip[1] - ch[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const off = (p, w) => [p[0] + nx * w, p[1] + ny * w];
    const sW = side ? 6 : 18, hW = side ? 3 : 7;
    const sA = off(ch, sW), sB = off(ch, -sW), lA = off(hip, hW), lB = off(hip, -hW);
    // Front view: nx points to the screen's left when standing, matching limb A.
    const torso = muscle(ch, hip, side ? 13 : 19, side ? 16 : 17, side ? 9 : 10, NEAR.skin, NEAR.line)
      + muscle([hip[0] - dx * .14, hip[1] - dy * .14], hip, 10, 11, side ? 9.5 : 12, NEAR.short, NEAR.line);
    const detail = side ? '' : `<path d="M${ch[0] - 13} ${ch[1] + 9}q6 7 12 1m2 0q6 6 12-1M${ch[0]} ${ch[1] + 17}v20M${ch[0] - 6} ${ch[1] + 25}h12M${ch[0] - 5} ${ch[1] + 33}h10" fill="none" stroke="${NEAR.line}" stroke-width="1.2" opacity=".55" stroke-linecap="round"/>`;
    const neck = muscle(ch, hd, 7, 6.5, 5.5, NEAR.skin, NEAR.line);
    const parts = side
      ? [leg(lB, kB, fB, FAR, true), arm(sB, eB, hB, FAR), neck, torso, head(hd, ch, true, ['pushup','plank','climbers'].includes(key)), leg(lA, kA, fA, NEAR, true), arm(sA, eA, hA, NEAR)]
      : [leg(lA, kA, fA, NEAR), leg(lB, kB, fB, NEAR), neck, torso, detail, head(hd, ch), arm(sA, eA, hA, NEAR), arm(sB, eB, hB, NEAR)];
    const lift = Math.max(0, 176 - Math.max(fA[1], fB[1]));
    return `<line x1="12" y1="183" x2="188" y2="183" stroke="#5a4032" stroke-width="3" stroke-linecap="round"/>`
      + `<ellipse cx="${side ? (hd[0] + fA[0]) / 2 : 100}" cy="183" rx="${Math.max(30 - lift, Math.abs(fA[0] - hd[0]) / 2)}" ry="3.5" fill="#000" opacity=".35"/>`
      + parts.join('');
  }

  let frame = 0;
  function play(key, svg, isPaused) {
    cancelAnimationFrame(frame);
    let time = 0, last = null;
    svg.setAttribute('aria-label', 'Animated demonstration of the exercise');
    const step = (now) => {
      if (last !== null && !isPaused()) time += Math.min(0.1, (now - last) / 1000);
      last = now;
      svg.innerHTML = draw(key, poseAt(MOVES[key], time));
      frame = requestAnimationFrame(step);
    };
    svg.innerHTML = draw(key, poseAt(MOVES[key], 0));
    frame = requestAnimationFrame(step);
  }

  window.PMGDemo = { play, stop: () => cancelAnimationFrame(frame), draw, poseAt, MOVES };
})();
