/* 3D mannequin demo with the working muscles in orange. Uses the poses from demo.js.
   If three.js or WebGL is unavailable, the 2D cartoon in demo.js stays in use. */
(function () {
  'use strict';
  const D = window.PMGDemo, T = window.THREE, canvas = document.getElementById('demo3d'), flat = document.getElementById('demo');
  if (!T || !canvas) return;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true }); } catch (e) { return; }
  canvas.hidden = false; flat.style.display = 'none';

  const MUSCLES = {
    jacks:['shoulders','quads','calves'], knees:['hipFlexors','quads','core'], squat:['quads','glutes','core'],
    lunge:['quads','glutes','hamstrings'], bridge:['glutes','hamstrings','core'], pushup:['chest','triceps','shoulders'],
    dips:['triceps','chest','shoulders'], circles:['shoulders','arms'], crunch:['abs','obliques'],
    raises:['lowerAbs','hipFlexors'], climbers:['core','shoulders','hipFlexors'], plank:['core','shoulders','glutes']
  };
  const PRONE = ['pushup', 'plank', 'climbers'];
  const SKIN = new T.Color('#b9bbc1'), HOT = new T.Color('#ff5a14'), SHORTS = new T.Color('#3a3d44');

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color('#f4f5f7');
  const camera = new T.PerspectiveCamera(30, 1, 1, 2000);
  scene.add(new T.HemisphereLight(0xffffff, 0x777b86, 0.62));
  const sun = new T.DirectionalLight(0xffffff, 0.6);
  sun.position.set(90, 260, 160); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 180, bottom: -60, near: 50, far: 600 });
  scene.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(900, 900), new T.ShadowMaterial({ opacity: 0.18 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const mat = new T.Mesh(new T.BoxGeometry(180, 2, 66), new T.MeshStandardMaterial({ color: 0x565b66, roughness: 0.9 }));
  mat.position.y = -1; mat.receiveShadow = true; scene.add(mat);

  const paint = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02 });
  // Vertex colours are given to the renderer in linear space so they display as written.
  const lin = (c) => c.clone().convertSRGBToLinear();
  const skin = lin(SKIN), hot = lin(HOT), shorts = lin(SHORTS);

  // A tube from a to b whose cross-section follows rows of [t, half width, half depth].
  const SEG = 40, ROWS = 44;
  function loft() {
    const g = new T.BufferGeometry(), index = [], n = SEG + 1;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * (ROWS + 1) * 3), 3));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * (ROWS + 1) * 3), 3));
    for (let r = 0; r < ROWS; r++) for (let s = 0; s < SEG; s++) {
      const i = r * n + s; index.push(i, i + n, i + 1, i + 1, i + n, i + n + 1);
    }
    g.setIndex(index);
    const m = new T.Mesh(g, paint()); m.castShadow = true; m.frustumCulled = false; scene.add(m);
    return m;
  }
  function sample(rows, t) {
    let i = 1; while (i < rows.length - 1 && rows[i][0] < t) i++;
    const a = rows[i - 1], b = rows[i], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }
  // ang: 0 = front of the body, PI = back.
  function shape(mesh, a, b, front, rows, colour, bump, bend) {
    const axis = b.clone().sub(a).normalize();
    let f = front.clone().addScaledVector(axis, -front.dot(axis));
    if (f.lengthSq() < 0.02) f = new T.Vector3(0, 1, 0).addScaledVector(axis, -axis.y);
    f.normalize();
    const side = new T.Vector3().crossVectors(f, axis).normalize();
    const pos = mesh.geometry.attributes.position, col = mesh.geometry.attributes.color;
    const p = new T.Vector3();
    for (let r = 0; r <= ROWS; r++) {
      const t = r / ROWS, [w, d] = sample(rows, t);
      for (let s = 0; s <= SEG; s++) {
        let ang = s / SEG * Math.PI * 2; if (ang > Math.PI) ang -= Math.PI * 2;
        const k = bump ? bump(t, ang) : 1;
        p.copy(a).lerp(b, t).addScaledVector(f, Math.cos(ang) * d * k).addScaledVector(side, Math.sin(ang) * w * k);
        if (bend) p.addScaledVector(bend, Math.sin(Math.PI * t));
        const i = r * (SEG + 1) + s, c = colour(t, ang);
        pos.setXYZ(i, p.x, p.y, p.z); col.setXYZ(i, c.r, c.g, c.b);
      }
    }
    pos.needsUpdate = col.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
    // Join the seam so it does not show as a line.
    const nm = mesh.geometry.attributes.normal;
    for (let r = 0; r <= ROWS; r++) {
      const i = r * (SEG + 1), j = i + SEG;
      const v = new T.Vector3(nm.getX(i) + nm.getX(j), nm.getY(i) + nm.getY(j), nm.getZ(i) + nm.getZ(j)).normalize();
      nm.setXYZ(i, v.x, v.y, v.z); nm.setXYZ(j, v.x, v.y, v.z);
    }
  }
  const ball = () => {
    const g = new T.SphereGeometry(1, 28, 20);
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    const m = new T.Mesh(g, paint()); m.castShadow = true; scene.add(m); return m;
  };
  function place(m, p, sx, sy, sz, c, dir) {
    m.position.copy(p); m.scale.set(sx, sy, sz);
    if (dir) m.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), dir.clone().normalize());
    const col = m.geometry.attributes.color;
    for (let i = 0; i < col.count; i++) col.setXYZ(i, c.r, c.g, c.b);
    col.needsUpdate = true;
  }

  const body = {
    torso: loft(), neck: loft(), head: ball(),
    limbs: [0, 1].map(() => ({ upper: loft(), fore: loft(), thigh: loft(), shin: loft(), delt: ball(), elbow: ball(), hand: ball(), knee: ball(), foot: ball() }))
  };

  const TORSO = [[0,5,5],[0.05,13,8],[0.14,21.5,11.5],[0.28,21,13.5],[0.45,15.5,10.5],[0.66,13,9.5],[0.84,15,11],[0.95,14,11],[1,6,6]];
  const UPPER = [[0,4,4],[0.12,7,7.2],[0.5,8.4,9.2],[0.85,5.8,5.8],[1,4.4,4.4]];
  const FORE = [[0,4.4,4.4],[0.25,6.8,6.6],[0.7,4.6,4.4],[1,3.1,2.9]];
  const THIGH = [[0,6,6],[0.12,11,11],[0.4,10.4,10.8],[0.85,6.7,7],[1,5.5,5.5]];
  const SHIN = [[0,5.5,5.5],[0.28,6.9,7.8],[0.75,3.9,4.1],[1,3.4,3.4]];
  const back = (a) => Math.abs(a) > 2.0, front = (a) => Math.abs(a) < 1.15;
  const hump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));

  const vec = (a) => new T.Vector3(a[0], a[1], a[2]);
  function pose3d(key, p, u) {
    const move = D.MOVES[key];
    if (move.pose3) {
      const q = move.pose3(u), head = vec(q.head), chest = vec(q.chest), hip = vec(q.hip), side = vec(q.side).normalize();
      const limbs = [0, 1].map((n) => {
        const s = n ? -1 : 1;
        return { sh: chest.clone().lerp(hip, 0.14).addScaledVector(side, 18 * s), hp: hip.clone().addScaledVector(side, 7.5 * s),
          el: vec(q.arms[n][0]), ha: vec(q.arms[n][1]), kn: vec(q.legs[n][0]), ft: vec(q.legs[n][1]), toe: vec(q.legs[n][2]).normalize() };
      });
      return { head, chest, hip, up: chest.clone().sub(hip).normalize(), fwd: vec(q.front).normalize(), limbs, bend: q.bend ? vec(q.bend) : null, props: q.props };
    }
    const flatView = D.MOVES[key].view === 'front', prone = PRONE.includes(key);
    const v = (i, z) => flatView ? new T.Vector3(0, 183 - p[i * 2 + 1], p[i * 2] - 100) : new T.Vector3(p[i * 2] - 100, 183 - p[i * 2 + 1], z);
    const head = v(0, 0), chest = v(1, 0), hip = v(2, 0);
    const up = chest.clone().sub(hip).normalize();
    const right = new T.Vector3(0, 0, prone ? -1 : 1);
    const fwd = new T.Vector3().crossVectors(up, right).normalize();
    const hands = key === 'pushup' || key === 'climbers' ? 25 : 21;
    const limbs = [0, 1].map((n) => {
      const s = flatView ? (n ? 1 : -1) : (n ? -1 : 1);
      const sh = chest.clone().lerp(hip, 0.14); sh.z += s * 18;
      const hp = hip.clone(); hp.z += s * 7.5;
      return { sh, hp, el: v(3 + n * 2, s * (hands + 1)), ha: v(4 + n * 2, s * hands), kn: v(7 + n * 2, s * 10), ft: v(8 + n * 2, s * 10) };
    });
    return { head, chest, hip, up, fwd, limbs, prone, props: [] };
  }

  function update(key, p, u) {
    const q = pose3d(key, p, u), m = D.MOVES[key].muscles || MUSCLES[key], has = (n) => m.includes(n);
    const neckBase = q.chest.clone().addScaledVector(q.up, 3), low = q.hip.clone().addScaledVector(q.up, -7);
    shape(body.torso, neckBase, low, q.fwd, TORSO, (t, a) => {
      const f = front(a), side = Math.abs(a) >= 0.75 && Math.abs(a) < 1.8;
      if (has('glutes') && t > 0.76 && back(a)) return hot;
      if (has('chest') && f && t > 0.13 && t < 0.34) return hot;
      if ((has('abs') || has('core')) && Math.abs(a) < 0.75 && t > 0.38 && t < 0.8) return hot;
      if ((has('obliques') || has('core')) && side && t > 0.46 && t < 0.78) return hot;
      if (has('lowerAbs') && Math.abs(a) < 0.85 && t > 0.6 && t < 0.8) return hot;
      if (has('lats') && back(a * 1.25) && t > 0.2 && t < 0.66) return hot;
      if (has('lowerBack') && back(a * 1.1) && t > 0.54 && t < 0.8) return hot;
      return t > 0.8 ? shorts : skin;
    }, (t, a) => {
      let k = 1;
      if (Math.abs(a) < 1.5) k += 0.13 * hump(t, 0.25, 0.08) * hump(Math.abs(a), 0.55, 0.4); // chest
      if (Math.abs(a) < 0.8 && t > 0.36 && t < 0.8) k += 0.07 * Math.abs(Math.sin((t - 0.36) * 26)) * Math.abs(Math.sin(a * 4.2)); // abs
      if (back(a)) k += 0.14 * hump(t, 0.9, 0.08) * (1 - hump(Math.abs(a), Math.PI, 0.2) * 0.7); // glutes
      return k;
    }, q.bend);
    showProps(q.props);
    const headUp = q.head.clone().sub(q.chest).normalize();
    shape(body.neck, q.chest, q.head, q.fwd, [[0,9,8],[0.5,6,6],[1,5.4,5.4]], () => skin);
    body.head.position.copy(q.head); body.head.scale.set(8.8, 11.4, 8.6);
    body.head.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), headUp);
    const hc = body.head.geometry.attributes.color;
    for (let i = 0; i < hc.count; i++) hc.setXYZ(i, skin.r, skin.g, skin.b);
    hc.needsUpdate = true;

    q.limbs.forEach((l, i) => {
      const b = body.limbs[i], arms = has('arms');
      // For the weight exercises the biceps side is the side the elbow folds toward.
      let armFront = q.fwd;
      if (D.MOVES[key].pose3) {
        const axis = l.el.clone().sub(l.sh).normalize(), fold = l.ha.clone().sub(l.el);
        fold.addScaledVector(axis, -fold.dot(axis));
        if (fold.length() > 7) armFront = fold;
      }
      shape(b.upper, l.sh, l.el, armFront, UPPER, (t, a) => arms || (has('shoulders') && t < 0.3) || (has('triceps') && Math.abs(a) > 1.5 && t > 0.15 && t < 0.9) || (has('biceps') && Math.abs(a) < 1.5 && t > 0.3 && t < 0.92) ? hot : skin);
      shape(b.fore, l.el, l.ha, armFront, FORE, () => arms ? hot : skin);
      shape(b.thigh, l.hp, l.kn, q.fwd, THIGH, (t, a) => {
        if (has('quads') && Math.abs(a) < 1.6 && t > 0.3 && t < 0.9) return hot;
        if (has('hipFlexors') && Math.abs(a) < 1.4 && t < 0.42) return hot;
        if (has('hamstrings') && Math.abs(a) > 1.6 && t > 0.3 && t < 0.9) return hot;
        if (has('glutes') && back(a) && t < 0.3) return hot;
        return t < 0.52 ? shorts : skin;
      }, (t) => (t < 0.52 ? 1.05 : 1));
      shape(b.shin, l.kn, l.ft, q.fwd, SHIN, (t, a) => has('calves') && Math.abs(a) > 1.5 && t > 0.08 && t < 0.65 ? hot : skin);
      place(b.delt, l.sh.clone().lerp(l.el, 0.12), 10.5, 9, 9.6, has('shoulders') || arms ? hot : skin, l.el.clone().sub(l.sh));
      place(b.elbow, l.el, 4.4, 4.4, 4.4, arms ? hot : skin);
      place(b.knee, l.kn, 5.6, 5.6, 5.6, skin);
      place(b.hand, l.ha, 5.6, 3.2, 4.6, skin, l.ha.clone().sub(l.el));
      const shin = l.ft.clone().sub(l.kn).normalize(), s = q.prone ? -1 : 1;
      const toe = l.toe || new T.Vector3(-shin.y * s, shin.x * s, 0).normalize();
      place(b.foot, l.ft.clone().addScaledVector(toe, 4.5), 8.4, 4, 4.8, skin, toe);
    });
  }

  // Equipment: dumbbells, barbell and benches.
  const iron = new T.MeshStandardMaterial({ color: 0x23262d, roughness: 0.45, metalness: 0.4 });
  const steel = new T.MeshStandardMaterial({ color: 0x9aa0aa, roughness: 0.35, metalness: 0.6 });
  const pad = new T.MeshStandardMaterial({ color: 0x3a3f4a, roughness: 0.8 });
  const rod = (r, len, x, m) => {
    const c = new T.Mesh(new T.CylinderGeometry(r, r, len, 24), m);
    c.rotation.z = Math.PI / 2; c.position.x = x; c.castShadow = true; return c;
  };
  const dumbbell = () => { const g = new T.Group(); g.add(rod(1.5, 16, 0, steel), rod(6, 4, -8, iron), rod(6, 4, 8, iron)); return g; };
  const bells = [dumbbell(), dumbbell()];
  const barbell = new T.Group(), plates = [rod(1, 5, -45, iron), rod(1, 5, 45, iron)];
  barbell.add(rod(1.6, 104, 0, steel), ...plates);
  plates.forEach((p) => { p.geometry = new T.CylinderGeometry(1, 1, 5, 32); });
  const bench = new T.Mesh(new T.BoxGeometry(1, 1, 1), pad); bench.castShadow = bench.receiveShadow = true;
  [...bells, barbell, bench].forEach((o) => { o.visible = false; scene.add(o); });
  function showProps(list) {
    [...bells, barbell, bench].forEach((o) => { o.visible = false; });
    let n = 0;
    list.forEach((p) => {
      if (p.type === 'db') {
        const o = bells[n++]; o.visible = true; o.position.copy(vec(p.at));
        o.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), vec(p.axis).normalize());
      } else if (p.type === 'bar') {
        barbell.visible = true; barbell.position.copy(vec(p.at)); barbell.rotation.y = Math.PI / 2;
        plates.forEach((d) => d.scale.set(p.r, 1, p.r));
      } else { bench.visible = true; bench.position.copy(vec(p.at)); bench.scale.set(...p.size); }
    });
  }

  // Camera: three-quarter view. Drag sideways on the picture to turn it.
  let turn = 0, grabbed = null, view = null;
  canvas.addEventListener('pointerdown', (e) => { grabbed = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (grabbed !== null) { turn -= (e.clientX - grabbed) * 0.01; grabbed = e.clientX; } });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { grabbed = null; }));

  // Fit the whole movement in the picture.
  function frameMove(key) {
    const move = D.MOVES[key], box = new T.Box3();
    for (let i = 0; i < 16; i++) {
      const q = pose3d(key, D.poseAt(move, i / 16 * move.secs), i / 16);
      [q.head, q.hip, ...q.limbs.flatMap((l) => [l.el, l.ha, l.kn, l.ft])].forEach((v) => box.expandByPoint(v));
      q.props.forEach((p) => {
        const c = vec(p.at);
        if (p.type === 'bar') [-48, 48].forEach((z) => box.expandByPoint(c.clone().add(new T.Vector3(0, 0, z * 0.7))));
        else box.expandByPoint(c);
      });
    }
    box.expandByScalar(13); box.min.y = Math.min(box.min.y, 0);
    const size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3());
    const wide = Math.max(size.x, size.z);
    view = { mid, dist: Math.max(size.y, wide * 0.92) * 0.5 / Math.tan(camera.fov * Math.PI / 360) * 1.1 + 45,
      yaw: move.view === 'front' ? 1.3 : ['crunch','raises','bridge'].includes(key) ? 0.12 : 0.5, lift: PRONE.includes(key) || ['bridge','crunch','raises'].includes(key) ? (PRONE.includes(key) ? 0.2 : 0.4) : 0.13 };
    if (move.pose3) { view.yaw = move.yaw; view.lift = move.lift; }
    mat.scale.x = move.view === 'front' || view.yaw > 0.7 ? 0.7 : 1;
  }
  function render() {
    const yaw = view.yaw + turn, d = view.dist;
    camera.position.set(view.mid.x + Math.sin(yaw) * d, view.mid.y + d * view.lift, view.mid.z + Math.cos(yaw) * d);
    camera.lookAt(view.mid);
    renderer.render(scene, camera);
  }

  let frame = 0;
  D.play = (key, unused, isPaused) => {
    cancelAnimationFrame(frame);
    turn = 0; frameMove(key);
    let time = 0, last = null;
    const step = (now) => {
      if (last !== null && !isPaused()) time += Math.min(0.1, (now - last) / 1000);
      last = now;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (w && h) {
        if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
          renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
        }
        update(key, D.poseAt(D.MOVES[key], time), (time / D.MOVES[key].secs) % 1);
        render();
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  D.stop = () => cancelAnimationFrame(frame);
  D.still = (key, t) => { turn = 0; renderer.setSize(400, 400, false); camera.aspect = 1; camera.updateProjectionMatrix(); frameMove(key); update(key, D.poseAt(D.MOVES[key], t * D.MOVES[key].secs), t); render(); return canvas.toDataURL(); };
})();
