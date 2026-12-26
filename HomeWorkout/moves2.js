/* Weight, core and yoga exercises. Poses are 3D: x = forward, y = height above the floor, z = sideways. */
(function () {
  'use strict';
  const D = window.PMGDemo;
  const add = (...v) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const sub = (a, b) => add(a, mul(b, -1));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
  const lerp = (a, b, t) => add(a, mul(sub(b, a), t));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;
  const rep = (u) => u < 0.35 ? smooth(u / 0.35) : u < 0.5 ? 1 : u < 0.85 ? 1 - smooth((u - 0.5) / 0.35) : 0;
  // Angle in the forward/up plane: 0 points down, PI/2 forward, PI up.
  const sag = (a, z = 0) => unit([Math.sin(a), -Math.cos(a), z]);
  // Angle out to the side: 0 points down, PI/2 sideways.
  const lat = (a, s, x = 0) => unit([x, -Math.cos(a), s * Math.sin(a)]);
  // Knee or elbow between two points with fixed bone lengths, bent toward "pole".
  function ik(a, b, l1, l2, pole) {
    const ab = sub(b, a), d = Math.min(Math.hypot(...ab) || 1, l1 + l2 - 0.01), u = unit(ab);
    const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    return add(a, mul(u, k), mul(unit(sub(pole, mul(u, dot(pole, u)))), Math.sqrt(Math.max(0, l1 * l1 - k * k))));
  }
  const Z = [0, 0, 1], UP = [0, 1, 0], X = [1, 0, 0], SIDES = [1, -1];
  const shoulder = (b, s) => add(lerp(b.chest, b.hip, 0.14), mul(b.side, 18 * s));
  const hipAt = (b, s) => add(b.hip, mul(b.side, 7.5 * s));
  // Arm given by the directions of the upper arm and forearm.
  const fk = (b, s, d1, d2) => { const el = add(shoulder(b, s), mul(unit(d1), 27)); return [el, add(el, mul(unit(d2), 26))]; };
  // Arm given by where the hand is.
  const reach = (b, s, hand, pole) => [ik(shoulder(b, s), hand, 27, 26, pole), hand];
  const leg = (b, s, foot, pole = X, toe = X) => [ik(hipAt(b, s), foot, 33, 33, pole), foot, toe];

  // Upright or leaning-forward trunk. lean is in radians from vertical.
  function trunk(hip, lean, headLean = lean * 0.6) {
    const up = [Math.sin(lean), Math.cos(lean), 0], chest = add(hip, mul(up, 50));
    return { hip, chest, head: add(chest, mul([Math.sin(headLean), Math.cos(headLean), 0], 22)), side: Z, front: [Math.cos(lean), -Math.sin(lean), 0] };
  }
  const standing = (b) => SIDES.map((s) => leg(b, s, [0, 7, 10 * s]));
  const stand = () => trunk([0, 71, 0], 0);
  // Lying on the back (head toward -x) or face down.
  const supine = (hipX = 10) => ({ hip: [hipX, 10, 0], chest: [hipX - 50, 12, 0], head: [hipX - 72, 12, 0], side: Z, front: UP });
  const bentLegs = (b, x = 52) => SIDES.map((s) => leg(b, s, [x, 7, 13 * s], UP));
  const db = (at, axis) => ({ type: 'db', at, axis });
  const dbs = (arms, axis) => arms.map((a) => db(a[1], axis));
  const bar = (at, r = 13) => ({ type: 'bar', at, r });
  const barIn = (arms, r) => bar(lerp(arms[0][1], arms[1][1], 0.5), r);
  const box = (x, top, w, z = 0, depth = 60) => ({ type: 'box', at: [x, top / 2, z], size: [w, top, depth] });
  const done = (body, arms, legs, props = []) => Object.assign(body, { arms, legs, props });

  const M = {};
  // key, name, muscles, seconds per repetition, camera [turn, height], short tip, 4 steps, pose
  function ex(key, name, muscles, secs, cam, tip, steps, pose) {
    M[key] = { name, tip, steps: steps.map((s) => s.split(': ')), muscles, secs, yaw: cam[0], lift: cam[1], pose3: pose };
  }

  /* ---------- Chest and triceps ---------- */
  ex('wallpush', 'Wall Push-ups', ['chest','triceps','shoulders'], 4.5, [0.25, 0.15], 'Keep your body straight from head to heels.',
    ['Face a wall: Stand an arm\'s length away with hands at shoulder height.', 'Lean in: Bend your elbows and bring your chest toward the wall.', 'Stay straight: Do not let your hips sag or stick out.', 'Press back: Push until your arms are almost straight.'],
    (u) => {
      const a = mix(0.2, 0.45, rep(u)), ankle = [-20, 7, 0], d = [Math.sin(a), Math.cos(a), 0];
      const b = { hip: add(ankle, mul(d, 64)), chest: add(ankle, mul(d, 114)), head: add(ankle, mul(d, 136)), side: Z, front: [Math.cos(a), -Math.sin(a), 0] };
      return done(b, SIDES.map((s) => reach(b, s, [55, 112, 23 * s], [-0.4, -1, 0.7 * s])), SIDES.map((s) => leg(b, s, [-20, 7, 9 * s])), [box(63, 160, 8, 0, 90)]);
    });
  ex('inclinepush', 'Incline Push-ups', ['chest','triceps','shoulders'], 4.5, [0.3, 0.2], 'Hands on a sturdy bench or step that cannot slide.',
    ['Set your hands: Place hands on a firm bench, a little wider than shoulders.', 'Walk back: Make a straight line from head to heels.', 'Lower: Bend your elbows and bring your chest toward the edge.', 'Press up: Push away until your arms are almost straight.'],
    (u) => {
      const a = mix(0.66, 0.42, rep(u)), ankle = [62, 8, 0], d = [-Math.cos(a), Math.sin(a), 0];
      const b = { hip: add(ankle, mul(d, 64)), chest: add(ankle, mul(d, 114)), head: add(ankle, mul(d, 136)), side: Z, front: [-Math.sin(a), -Math.cos(a), 0] };
      return done(b, SIDES.map((s) => reach(b, s, [-52, 34, 23 * s], [1, 0.3, 0.8 * s])), SIDES.map((s) => leg(b, s, [62, 8, 8 * s], [0, -1, 0], [0, -1, 0])), [box(-60, 31, 26, 0, 70)]);
    });
  const floorPress = (barbell) => (u) => {
    const t = rep(u), b = supine();
    // Upper arms swing out until the elbows rest on the floor; forearms stay upright.
    const arms = SIDES.map((s) => fk(b, s, lerp(UP, [0.45, -0.13, 0.88 * s], t), UP));
    return done(b, arms, bentLegs(b), barbell ? [barIn(arms)] : dbs(arms, Z));
  };
  const pressSteps = ['Lie down: Lie on your back with knees bent and feet flat.', 'Start up: Hold the weight above your chest with arms straight.', 'Lower: Bend your elbows until upper arms gently touch the floor.', 'Press: Push straight up without bouncing off the floor.'];
  ex('floorpress', 'Barbell Floor Press', ['chest','triceps'], 4.5, [0.25, 0.55], 'Lower until your upper arms touch the floor.', pressSteps, floorPress(true));
  ex('dbpress', 'Dumbbell Floor Press', ['chest','triceps'], 4.5, [0.25, 0.55], 'Keep your wrists above your elbows.', pressSteps, floorPress(false));
  ex('fly', 'Dumbbell Floor Fly', ['chest','shoulders'], 5, [1.15, 0.6], 'Keep a soft bend in your elbows.',
    ['Lie down: Lie on your back holding dumbbells above your chest.', 'Open wide: Lower your arms out to the sides in an arc.', 'Stop at the floor: Do not stretch past what feels comfortable.', 'Close: Bring the dumbbells back together above your chest.'],
    (u) => {
      const b = supine(), a = mix(0.1, 1.45, rep(u));
      const arms = SIDES.map((s) => { const d = [0, Math.cos(a), s * Math.sin(a)], el = add(shoulder(b, s), mul(d, 27)); return [el, add(el, mul(unit([0, Math.cos(a * 0.75), s * Math.sin(a * 0.75)]), 26))]; });
      return done(b, arms, bentLegs(b), dbs(arms, X));
    });
  ex('benchdip', 'Bench Dips', ['triceps','chest','shoulders'], 4.5, [0.3, 0.18], 'Stay close to the bench. Stop if your shoulders hurt.',
    ['Sit on the edge: Hold the bench edge beside your hips.', 'Move forward: Slide your hips just off the bench.', 'Lower: Bend your elbows straight back, only as far as comfortable.', 'Press up: Straighten your arms without locking hard.'],
    (u) => {
      const t = rep(u), b = { hip: [-5, mix(49, 29, t), 0], chest: [-11, mix(98, 78, t), 0], head: [-9, mix(120, 100, t), 0], side: Z, front: X };
      return done(b, SIDES.map((s) => reach(b, s, [-20, 39, 20 * s], [-1, 0, 0.15 * s])), SIDES.map((s) => leg(b, s, [42, 7, 9 * s], [0.4, 1, 0])), [box(-36, 36, 34, 0, 76)]);
    });
  ex('overhead', 'Seated Overhead Triceps Extension', ['triceps'], 4.5, [0.35, 0.18], 'Upper arms stay still. Only your elbows move.',
    ['Sit tall: Sit on a bench holding one dumbbell with both hands.', 'Reach up: Lift it above your head with elbows pointing up.', 'Lower behind: Bend your elbows slowly, without arching your back.', 'Extend: Straighten your arms back to the top.'],
    (u) => {
      const b = trunk([0, 46, 0], 0), a = mix(0.1, 2.1, rep(u));
      const arms = SIDES.map((s) => { const el = add(shoulder(b, s), mul(unit([0.12, 1, -0.2 * s]), 27)); return [el, add(el, mul(unit([-Math.sin(a), Math.cos(a), -0.3 * s]), 26))]; });
      return done(b, arms, SIDES.map((s) => leg(b, s, [34, 7, 14 * s], [1, 1, 0])), [box(-4, 37, 30, 0, 50), db(lerp(arms[0][1], arms[1][1], 0.5), UP)]);
    });
  const skull = (barbell) => (u) => {
    const b = supine(), a = mix(0.05, 2, rep(u));
    const arms = SIDES.map((s) => fk(b, s, [-0.2, 1, 0], [-Math.sin(a), Math.cos(a), -0.12 * s]));
    return done(b, arms, bentLegs(b), barbell ? [barIn(arms, 9)] : dbs(arms, X));
  };
  const skullSteps = ['Lie down: Lie on your back with knees bent.', 'Start up: Hold the weight above your shoulders, arms straight.', 'Lower with control: Bend only your elbows and bring the weight just above your forehead.', 'Extend: Straighten your arms. Start light and never drop fast.'];
  ex('skullbar', 'Barbell Skull Crushers', ['triceps'], 5, [0.15, 0.4], 'Go slowly. Keep the bar clear of your head.', skullSteps, skull(true));
  ex('skulldb', 'Dumbbell Skull Crushers', ['triceps'], 5, [0.15, 0.4], 'Go slowly. Keep the weights clear of your head.', skullSteps, skull(false));
  ex('kickback', 'Triceps Kickback', ['triceps'], 4, [0.3, 0.18], 'Keep your upper arm still beside your body.',
    ['Hinge forward: Bend at your hips with a flat back and soft knees.', 'Set your elbows: Hold upper arms close to your sides.', 'Kick back: Straighten your elbows until your arms are long.', 'Return: Bend your elbows slowly without swinging.'],
    (u) => {
      const b = trunk([-10, 66, 0], 1.1, 1), t = rep(u);
      const arms = SIDES.map((s) => fk(b, s, [-0.89, -0.45, 0], lerp([0, -1, 0], [-0.89, -0.4, 0], t)));
      return done(b, arms, standing(b), dbs(arms, X));
    });

  /* ---------- Back and biceps ---------- */
  const hingeSteps = ['Hinge: Bend at your hips with knees soft and back flat.', 'Hang: Let the weight hang below your shoulders.', 'Row: Pull your elbows back toward your hips.', 'Lower: Straighten your arms slowly, keeping your back still.'];
  const row = (barbell) => (u) => {
    const b = trunk([-10, 66, 0], 1.02), t = rep(u);
    const arms = SIDES.map((s) => reach(b, s, lerp([27, 39, 22 * s], [13, 72, 23 * s], t), [-1, 0.8, 0.3 * s]));
    return done(b, arms, standing(b), barbell ? [barIn(arms)] : dbs(arms, X));
  };
  ex('bbrow', 'Barbell Row', ['lats','biceps'], 4.5, [0.35, 0.2], 'Flat back. Do not jerk the weight up.', hingeSteps, row(true));
  ex('dbrow', 'Dumbbell Bent Over Row', ['lats','biceps'], 4.5, [0.45, 0.25], 'Squeeze your shoulder blades together.', hingeSteps, row(false));
  ex('onearm', 'Single Arm Dumbbell Row', ['lats','biceps'], 4.5, [0.45, 0.22], 'Change sides halfway through.',
    ['Support yourself: Put one knee and the same-side hand on a bench.', 'Flat back: Plant the other foot and let the dumbbell hang.', 'Row: Pull your elbow up toward your hip without twisting.', 'Lower and switch: Lower slowly. Change sides halfway.'],
    (u) => {
      const b = trunk([-10, 68, 0], 1.45, 1.35), t = rep(u);
      const working = reach(b, 1, lerp([34, 20, 21], [10, 63, 22], t), [-1, 1, 0.2]);
      const support = reach(b, -1, [36, 39, -18], [-1, 0, -0.3]);
      const kneel = [[-12, 40, -13], [-44, 40, -13], [-1, 0, 0]];
      return done(b, [working, support], [leg(b, 1, [-14, 7, 22]), kneel], [box(2, 35, 100, -20, 28), db(working[1], X)]);
    });
  const curlSteps = ['Stand tall: Hold the weight with arms long and elbows by your sides.', 'Curl: Bend your elbows and lift toward your shoulders.', 'Keep still: Do not swing your back or move your elbows.', 'Lower: Take the weight down slowly until arms are long.'];
  const curlArm = (b, s, t) => fk(b, s, [0, -1, 0.1 * s], sag(mix(0.12, 2.4, t)));
  ex('curlbar', 'Barbell Biceps Curl', ['biceps'], 4.5, [0.65, 0.15], 'Elbows stay at your sides.', curlSteps,
    (u) => { const b = stand(), arms = SIDES.map((s) => curlArm(b, s, rep(u))); return done(b, arms, standing(b), [barIn(arms, 10)]); });
  ex('curlalt', 'Alternating Dumbbell Curl', ['biceps'], 8, [0.65, 0.15], 'One arm at a time. No swinging.', curlSteps,
    (u) => {
      const b = stand(), arms = SIDES.map((s, i) => curlArm(b, s, (u < 0.5) === (i === 0) ? rep((u * 2) % 1) : 0));
      return done(b, arms, standing(b), dbs(arms, Z));
    });
  ex('hammer', 'Seated Hammer Curls', ['biceps'], 4.5, [0.65, 0.18], 'Palms face each other the whole time.',
    ['Sit tall: Sit on a bench with a dumbbell in each hand.', 'Palms in: Turn your palms toward your body.', 'Curl: Lift both weights without moving your elbows.', 'Lower: Return slowly until your arms are long.'],
    (u) => {
      const b = trunk([0, 46, 0], 0), t = rep(u), arms = SIDES.map((s) => curlArm(b, s, t)), a = mix(0.12, 2.4, t);
      return done(b, arms, SIDES.map((s) => leg(b, s, [34, 7, 14 * s], [1, 1, 0])), [box(-4, 37, 30, 0, 50), ...dbs(arms, [Math.cos(a), Math.sin(a), 0])]);
    });
  ex('conc', 'Concentration Curl', ['biceps'], 4.5, [1.05, 0.22], 'Elbow rests inside your thigh. Change arms halfway.',
    ['Sit wide: Sit on a bench with feet wide apart.', 'Brace your elbow: Rest the back of your upper arm inside your thigh.', 'Curl: Lift the dumbbell toward your shoulder.', 'Lower and switch: Lower fully and change arms halfway.'],
    (u) => {
      const b = trunk([-6, 46, 0], 0.55), a = mix(0.15, 2.3, rep(u)), elbow = add(shoulder(b, 1), mul(unit([0.22, -1, -0.12]), 27));
      const working = [elbow, add(elbow, mul(sag(a), 26))];
      const rest = reach(b, -1, [20, 52, -22], [-0.3, 0, -1]);
      return done(b, [working, rest], SIDES.map((s) => leg(b, s, [30, 7, 28 * s], [1, 1, s])), [box(-10, 37, 30, 0, 50), db(working[1], Z)]);
    });
  ex('deadlift', 'Barbell Deadlift', ['hamstrings','glutes','lowerBack'], 5, [0.2, 0.15], 'Flat back, bar close to your legs. Start light.',
    ['Set up: Stand with feet hip-width apart and the bar over your feet.', 'Grip: Bend hips and knees, keep your back flat and hold the bar.', 'Stand: Push the floor away and bring your hips forward.', 'Return: Push hips back first and lower the bar close to your legs.'],
    (u) => {
      const t = rep((u + 0.425) % 1), b = trunk([mix(0, -20, t), mix(71, 52, t), 0], mix(0, 1.15, t));
      const sh = shoulder(b, 1), x = mix(8, 14, t);
      const arms = SIDES.map((s) => reach(b, s, [x, sh[1] - Math.sqrt(Math.max(0, 52.5 * 52.5 - (x - sh[0]) ** 2 - 16)), 22 * s], [-1, 0, s]));
      return done(b, arms, standing(b), [barIn(arms, 13)]);
    });

  /* ---------- Shoulders ---------- */
  ex('press', 'Barbell Shoulder Press', ['shoulders','triceps'], 4.5, [0.8, 0.12], 'Brace your stomach and do not lean back.',
    ['Hold at shoulders: Stand with the bar in front of your shoulders.', 'Brace: Tighten your stomach and glutes.', 'Press up: Push the bar overhead, moving your face back out of its way.', 'Lower: Bring it down slowly to your shoulders.'],
    (u) => {
      const b = stand(), t = rep(u);
      const arms = SIDES.map((s) => reach(b, s, [15 - 12 * t * t, mix(114, 165, t), 25 * s], [0.6, -1, 0.9 * s]));
      return done(b, arms, standing(b), [barIn(arms, 12)]);
    });
  const raise = (lean, top) => (u) => {
    const b = trunk([lean ? -12 : 0, lean ? 65 : 71, 0], lean, lean * 0.8), a = mix(0.12, top, rep(u));
    const arms = SIDES.map((s) => fk(b, s, lat(a, s, 0.06), lat(a * 0.96, s, 0.2)));
    return done(b, arms, standing(b), dbs(arms, X));
  };
  ex('lateral', 'Dumbbell Lateral Raise', ['shoulders'], 4.5, [1.35, 0.12], 'Lift only to shoulder height.',
    ['Stand tall: Hold a dumbbell in each hand at your sides.', 'Lift out: Raise your arms to the sides with elbows soft.', 'Stop level: Stop at shoulder height without shrugging.', 'Lower: Take the weights down slowly.'], raise(0, 1.55));
  ex('bentlateral', 'Bent Over Lateral Raise', ['shoulders','lats'], 4.5, [1.15, 0.25], 'Light weights. Keep your back flat.',
    ['Hinge: Bend at your hips with a flat back and soft knees.', 'Hang: Let the dumbbells hang with palms facing back.', 'Open: Lift your arms out to the sides.', 'Lower: Return slowly without lifting your chest.'], raise(1.2, 1.45));
  ex('frontraise', 'Barbell Front Raise', ['shoulders'], 4.5, [0.45, 0.15], 'Stop at shoulder height. Do not swing.',
    ['Stand tall: Hold the bar in front of your thighs.', 'Lift forward: Raise it with arms long and elbows soft.', 'Stop level: Stop at shoulder height.', 'Lower: Return slowly to your thighs.'],
    (u) => {
      const b = stand(), a = mix(0.2, 1.55, rep(u)), arms = SIDES.map((s) => fk(b, s, sag(a), sag(a + 0.05)));
      return done(b, arms, standing(b), [barIn(arms, 10)]);
    });
  ex('upright', 'Dumbbell Upright Row', ['shoulders','biceps'], 4.5, [1.2, 0.12], 'Stop at chest height. Stop if your shoulder pinches.',
    ['Stand tall: Hold the dumbbells in front of your thighs.', 'Lead with elbows: Pull the weights up close to your body.', 'Stop at chest: Keep elbows no higher than your shoulders.', 'Lower: Take the weights down slowly.'],
    (u) => {
      const b = stand(), t = rep(u), arms = SIDES.map((s) => reach(b, s, [14, mix(65, 100, t), 11 * s], [-0.2, 0.3, s]));
      return done(b, arms, standing(b), dbs(arms, Z));
    });

  /* ---------- Legs and glutes ---------- */
  ex('hack', 'Barbell Hack Squat', ['quads','glutes'], 5, [0.55, 0.15], 'The bar stays behind your legs. Start very light.',
    ['Bar behind: Stand with the bar behind your heels and hold it.', 'Stand ready: Chest up, back flat, feet shoulder-width.', 'Squat: Bend knees and hips, keeping heels down.', 'Stand: Push through your feet to rise.'],
    (u) => {
      const t = rep(u), b = trunk([mix(0, -17, t), mix(71, 42, t), 0], mix(0.08, 0.45, t));
      const hy = shoulder(b, 1)[1] - 50;
      const arms = SIDES.map((s) => reach(b, s, [mix(-13, -24, t), Math.max(13, hy), 21 * s], [-1, 0, s]));
      return done(b, arms, SIDES.map((s) => leg(b, s, [0, 7, 13 * s])), [barIn(arms, 11)]);
    });
  ex('legcurl', 'Dumbbell Lying Leg Curl', ['hamstrings'], 4.5, [0.2, 0.3], 'Grip the dumbbell firmly between your feet.',
    ['Lie face down: Rest on your forearms on a mat.', 'Hold the weight: Grip one light dumbbell firmly between your feet.', 'Curl: Bend your knees until your shins are upright.', 'Lower: Return slowly. Never swing the weight over your back.'],
    (u) => {
      const b = { hip: [0, 11, 0], chest: [-50, 15, 0], head: [-72, 20, 0], side: Z, front: [0, -1, 0] }, a = mix(0.08, 1.55, rep(u));
      const legs = SIDES.map((s) => [[33, 9, 7 * s], [33 + Math.cos(a) * 33, 9 + Math.sin(a) * 33, 5 * s], [-Math.sin(a), Math.cos(a), 0]]);
      return done(b, SIDES.map((s) => [[-48, 5, 24 * s], [-72, 5, 14 * s]]), legs, [db(lerp(legs[0][1], legs[1][1], 0.5), UP)]);
    });
  ex('hipthrust', 'Hip Thrust', ['glutes','hamstrings'], 4.5, [0.2, 0.2], 'Tuck your chin and squeeze your glutes at the top.',
    ['Set up: Rest your upper back on a sturdy bench with the bar over your hips.', 'Plant feet: Feet flat, a little wider than your hips.', 'Drive up: Lift your hips until your body is level.', 'Lower: Bring your hips down with control.'],
    (u) => {
      const a = mix(-0.65, 0, rep(u)), chest = [-40, 42, 0], d = [Math.cos(a), Math.sin(a), 0];
      const b = { chest, hip: add(chest, mul(d, 50)), head: add(chest, mul(unit([-0.8, 0.6, 0]), 22)), side: Z, front: [-Math.sin(a), Math.cos(a), 0] };
      const load = add(b.hip, mul(b.front, 17));
      return done(b, SIDES.map((s) => reach(b, s, [load[0], load[1], 27 * s], [-0.3, -0.4, s])), SIDES.map((s) => leg(b, s, [44, 7, 13 * s], UP)), [box(-52, 33, 24, 0, 80), bar(load, 11)]);
    });
  ex('calfstand', 'Standing Dumbbell Calf Raise', ['calves'], 3.5, [0.3, 0.12], 'Rise high, lower slowly.',
    ['Stand tall: Hold dumbbells by your sides, feet hip-width.', 'Rise: Lift your heels and stand on the balls of your feet.', 'Pause: Hold the top for a moment.', 'Lower: Bring your heels down slowly.'],
    (u) => {
      const h = 11 * rep(u), b = trunk([0, 71 + h, 0], 0), arms = SIDES.map((s) => fk(b, s, [0, -1, 0.12 * s], [0, -1, 0.02 * s]));
      return done(b, arms, SIDES.map((s) => leg(b, s, [0, 7 + h, 9 * s], X, unit([9, -h, 0]))), dbs(arms, X));
    });
  ex('calfseat', 'Seated Dumbbell Calf Raise', ['calves'], 3.5, [0.35, 0.15], 'Rest the dumbbells just above your knees.',
    ['Sit: Sit on a bench with knees bent to a right angle.', 'Place weights: Rest dumbbells on your thighs near your knees.', 'Rise: Lift your heels as high as you comfortably can.', 'Lower: Bring your heels down slowly.'],
    (u) => {
      const h = 9 * rep(u), b = trunk([0, 46, 0], 0.12);
      const legs = SIDES.map((s) => [[32, 43 + h, 11 * s], [32, 8 + h, 11 * s], unit([9, -h, 0])]);
      const arms = SIDES.map((s) => reach(b, s, [27, 55 + h, 12 * s], [-1, 0, s]));
      return done(b, arms, legs, [box(-6, 37, 30, 0, 50), ...dbs(arms, Z)]);
    });

  /* ---------- Core ---------- */
  ex('superman', 'Superman Hold', ['lowerBack','glutes','shoulders'], 6, [0.2, 0.22], 'Lift only a little. Keep looking down.',
    ['Lie face down: Stretch your arms forward and legs back.', 'Lift: Raise arms, chest and legs a few inches.', 'Hold: Breathe and keep your neck long.', 'Rest: Lower gently to the floor.'],
    (u) => {
      const t = rep(u), a = 0.24 * t, hip = [0, 11, 0], chest = add(hip, mul([-Math.cos(a), Math.sin(a), 0], 50));
      const b = { hip, chest, head: add(chest, mul(unit([-1, a, 0]), 22)), side: Z, front: [0, -1, 0] };
      const arms = SIDES.map((s) => fk(b, s, [-1, mix(-0.14, 0.35, t), 0.05 * s], [-1, mix(-0.02, 0.35, t), 0]));
      const legs = SIDES.map((s) => { const d = unit([1, mix(-0.03, 0.27, t), 0]), kn = add(hipAt(b, s), mul(d, 33)); return [kn, add(kn, mul(d, 33)), [0.3, -1, 0]]; });
      return done(b, arms, legs);
    });
  // Turns the trunk around the spine; a positive angle turns the chest toward +z.
  const twisted = (b, front, a) => { b.front = add(mul(front, Math.cos(a)), mul(Z, Math.sin(a))); b.side = add(mul(Z, Math.cos(a)), mul(front, -Math.sin(a))); return b; };
  const plankArms = (b) => SIDES.map((s) => [[-41, 6, 18 * s], [-66, 6, 13 * s]]);
  ex('hipdip', 'Hip Dip Plank', ['obliques','abs','shoulders'], 5, [0.75, 0.4], 'Small controlled dips. Do not drop your hips.',
    ['Forearm plank: Elbows under shoulders, body straight.', 'Roll one side: Turn your hips gently toward one side.', 'Come back: Return to the middle.', 'Other side: Dip to the other side without touching the floor.'],
    (u) => {
      const s = Math.sin(u * Math.PI * 2), b = { chest: [-40, 34, 0], hip: [9, 27 - 9 * Math.abs(s), 8 * s], head: [-62, 36, 0] };
      twisted(b, [0, -1, 0], 0.5 * s);
      return done(b, plankArms(b), SIDES.map((k) => leg(b, k, [68, 9, 7 * k], [0, -1, 0], [0, -1, 0])));
    });
  ex('sideplank', 'Side Plank', ['obliques','abs','shoulders'], 7, [0.25, 0.18], 'Change sides halfway through.',
    ['Lie on your side: Elbow under your shoulder, legs straight and stacked.', 'Lift: Raise your hips until your body is straight.', 'Hold: Reach your top arm up and keep breathing.', 'Switch: Lower gently and do the other side. Bend knees if needed.'],
    (u) => {
      const t = u < 0.2 ? smooth(u / 0.2) : u < 0.85 ? 1 : 1 - smooth((u - 0.85) / 0.15);
      const b = { chest: [-36, mix(39, 48, t), 0], hip: [8, mix(17, 31, t), 0], head: [-57, mix(43, 55, t), 0], side: UP, front: Z };
      const el = [-30, 5, 0], top = fk(b, 1, UP, UP);
      return done(b, [top, [el, [-30, 5, 26]]], [leg(b, 1, [70, 17, 0], UP, Z), leg(b, -1, [70, 7, 0], UP, Z)]);
    });
  ex('twist', 'Feet Raised Russian Twist', ['obliques','abs','hipFlexors'], 6, [1.1, 0.32], 'Turn your chest, not just your arms. Feet down if needed.',
    ['Sit and lean back: Keep your back long, not rounded.', 'Lift feet: Raise them a little, knees bent.', 'Twist: Turn your chest to one side with hands together.', 'Other side: Move slowly through the middle and turn the other way.'],
    (u) => {
      const b = { hip: [0, 13, 0], chest: [-28, 54, 0], head: [-37, 74, 0] };
      twisted(b, [0.82, 0.57, 0], 0.85 * Math.sin(u * Math.PI * 2));
      const clasp = add([-8, 37, 0], mul(b.front, 26));
      const arms = SIDES.map((s) => reach(b, s, add(clasp, mul(b.side, 4 * s)), add(mul(b.side, s), [0, -0.5, 0])));
      return done(b, arms, SIDES.map((s) => leg(b, s, [52, 34, 8 * s], UP)));
    });
  ex('bicycle', 'Bicycle Crunch', ['abs','obliques','hipFlexors'], 6, [0.35, 0.6], 'Slow and controlled. Do not pull your neck.',
    ['Lie down: Hands lightly beside your head, lower back pressed down.', 'Curl up: Lift your shoulders off the floor.', 'Elbow to knee: Turn toward one bent knee as the other leg reaches out.', 'Switch: Change legs slowly and turn the other way.'],
    (u) => {
      const s = Math.sin(u * Math.PI * 2), k = (s + 1) / 2;
      const b = { hip: [0, 11, 0], chest: [-45, 30, 0], head: [-64, 42, 0] };
      twisted(b, [0.39, 0.92, 0], 0.6 * s);
      const arms = SIDES.map((i) => reach(b, i, add(b.head, mul(b.side, 10 * i), [-3, 0, 0]), add(mul(b.side, i), [0.5, 0.2, 0])));
      const legs = [leg(b, 1, lerp([60, 24, 8], [18, 36, 8], k), UP), leg(b, -1, lerp([18, 36, -8], [60, 24, -8], k), UP)];
      return done(b, arms, legs);
    });

  /* ---------- Yoga ---------- */
  ex('catcow', 'Cat Cow Stretch', ['abs','lowerBack'], 8, [0.2, 0.15], 'Move gently with your breath.',
    ['All fours: Hands under shoulders, knees under hips.', 'Cat: Breathe out, round your back and tuck your chin.', 'Cow: Breathe in, let your belly lower and look slightly up.', 'Flow: Move slowly between the two without forcing.'],
    (u) => {
      const s = Math.sin(u * Math.PI * 2), b = { hip: [20, 40, 0], chest: [-28, 46, 0], head: [-50, 46 - 13 * s, 0], side: Z, front: [0, -1, 0], bend: [0, 9 * s, 0] };
      return done(b, SIDES.map((k) => reach(b, k, [-25, 4, 19 * k], [1, 0, 0.2 * k])), SIDES.map((k) => [[20, 7, 9 * k], [53, 6, 9 * k], [1, -0.2, 0]]));
    });
  ex('child', "Child's Pose", ['lowerBack','lats'], 8, [0.2, 0.3], 'Relax and breathe slowly.',
    ['Kneel: Knees apart and big toes close together.', 'Sit back: Move your hips toward your heels.', 'Fold: Lower your chest and rest your forehead down.', 'Reach: Stretch your arms forward and breathe.'],
    (u) => {
      const s = Math.sin(u * Math.PI * 2), b = { hip: [24, 24, 0], chest: [-23, 17 + s, 0], head: [-43, 11, 0], side: Z, front: [0, -1, 0], bend: [0, 5 + 1.5 * s, 0] };
      return done(b, SIDES.map((k) => reach(b, k, [-76, 4, 17 * k], [0, 1, k])), SIDES.map((k) => [[-7, 6, 16 * k], [28, 6, 6 * k], [1, -0.1, 0]]));
    });
  ex('cobra', 'Cobra Pose', ['lowerBack','abs'], 8, [0.2, 0.18], 'Lift gently. Hips stay on the floor.',
    ['Lie face down: Hands under your shoulders, elbows close.', 'Lift: Breathe in and raise your chest.', 'Hold: Keep elbows soft and shoulders down.', 'Lower: Breathe out and come down slowly.'],
    (u) => {
      const a = mix(0.06, 0.7, rep(u)), hip = [0, 11, 0], chest = add(hip, mul([-Math.cos(a), Math.sin(a), 0], 50));
      const b = { hip, chest, head: add(chest, mul(unit([-Math.cos(a + 0.45), Math.sin(a + 0.45), 0]), 22)), side: Z, front: [-Math.sin(a), -Math.cos(a), 0], bend: [0, -6 * rep(u), 0] };
      return done(b, SIDES.map((k) => reach(b, k, [-32, 4, 22 * k], [1, 0.4, 0.4 * k])), SIDES.map((k) => [[33, 8, 8 * k], [66, 7, 8 * k], [1, -0.3, 0]]));
    });
  ex('backtwist', 'Lying Lower Back Twist', ['obliques','lowerBack'], 12, [1.0, 0.75], 'Shoulders stay down. Do not force your knees.',
    ['Lie down: Arms out to the sides, knees bent, feet flat.', 'Lower knees: Let both knees move gently to one side.', 'Breathe: Keep both shoulders on the floor.', 'Other side: Return to the middle and repeat on the other side.'],
    (u) => {
      const b = supine(), s = (u < 0.5 ? 1 : -1) * rep((u * 2) % 1);
      const arms = SIDES.map((k) => fk(b, k, [0.05, -0.1, k], [0, -0.05, k]));
      const legs = SIDES.map((k) => [[mix(28, 26, Math.abs(s)), mix(37, 13, Math.abs(s)), 8 * k + 30 * s], [48, 7 + (k * s < 0 ? 6 * Math.abs(s) : 0), 9 * k + 14 * s], X]);
      return done(b, arms, legs);
    });

  /* ---------- Cool-down stretches: 30 seconds, matching the workout timer ---------- */
  // Two-sided stretches show one side for the first half and the other for the second.
  const hold = (u) => { const v = (u * 2) % 1; return { s: u < 0.5 ? 1 : -1, t: v < 0.12 ? smooth(v / 0.12) : v > 0.9 ? 1 - smooth((v - 0.9) / 0.1) : 1 }; };
  const bySide = (s, working, other) => SIDES.map((k) => (k === s ? working(k) : other(k)));

  ex('cheststretch', 'Chest and Biceps Stretch', ['chest','biceps','shoulders'], 30, [0.45, 0.18], 'Lift your chest. Do not force your arms up.',
    ['Stand tall: Feet hip-width apart and shoulders relaxed.', 'Clasp: Join your hands behind your lower back.', 'Open: Straighten your arms gently and lift your chest.', 'Hold: Breathe slowly and do not arch your lower back.'],
    (u) => {
      const b = stand(), t = smooth(u / 0.15) * (1 - smooth((u - 0.92) / 0.08));
      return done(b, SIDES.map((k) => reach(b, k, lerp([-19, 68, 3 * k], [-31, 76, 3 * k], t), [-0.2, 0, k])), standing(b));
    });
  ex('tricepsstretch', 'Overhead Triceps Stretch', ['triceps'], 30, [1.0, 0.15], 'Press gently. Change arms halfway.',
    ['Reach up: Raise one arm overhead.', 'Bend: Drop that hand behind your neck.', 'Hold the elbow: Use your other hand to guide it gently.', 'Switch: Change arms halfway through.'],
    (u) => {
      const { s, t } = hold(u), b = stand();
      const elbow = add(shoulder(b, s), mul(unit(lerp([0.5, 0.3, 0.3 * s], [0.45, 1, -0.12 * s], t)), 27));
      const working = () => [elbow, add(elbow, mul(unit([-0.55, -1, -0.45 * s]), 26))];
      const helper = (k) => reach(b, k, lerp([4, 65, 22 * k], add(elbow, [3, 3, 0]), t), [0.5, 0.8, k]);
      return done(b, bySide(s, working, helper), standing(b));
    });
  ex('shoulderstretch', 'Cross Body Shoulder Stretch', ['shoulders'], 30, [1.2, 0.15], 'Keep your shoulder down. Change arms halfway.',
    ['Stand tall: Relax your shoulders.', 'Cross: Bring one arm straight across your chest.', 'Support: Hold it near the elbow with your other arm.', 'Switch: Change arms halfway through.'],
    (u) => {
      const { s, t } = hold(u), b = stand();
      const across = reach(b, s, lerp([4, 65, 22 * s], [22, 108, -26 * s], t), [1, 0, 0]);
      const helper = (k) => reach(b, k, lerp([4, 65, 22 * k], add(across[0], [7, -5, -4 * s]), t), [0.3, -1, k]);
      return done(b, bySide(s, () => across, helper), standing(b));
    });
  ex('quadstretch', 'Standing Quad Stretch', ['quads','hipFlexors'], 30, [0.3, 0.15], 'Hold a wall for balance. Change legs halfway.',
    ['Hold support: Place one hand on a wall.', 'Bend: Bring your other heel toward your glutes and hold the ankle.', 'Stand tall: Keep your knees close and hips gently forward.', 'Switch: Change legs halfway through.'],
    (u) => {
      const { s, t } = hold(u), b = stand();
      const knee = lerp([1, 39, 8 * s], [-3, 39, 8 * s], t), foot = add(knee, mul(unit(lerp([0, -1, 0], [-0.55, 0.84, 0], t)), 33));
      const grab = (k) => reach(b, k, lerp([4, 65, 22 * k], add(foot, [1, -1, 3 * k]), t), [-1, 0, k]);
      const wall = (k) => reach(b, k, [33, 106, 22 * k], [0, -1, k]);
      const bent = () => [knee, foot, unit(lerp([1, 0, 0], [-0.8, -0.4, 0], t))];
      return done(b, bySide(s, grab, wall), bySide(s, bent, (k) => leg(b, k, [0, 7, 8 * k])), [box(39, 150, 8, 0, 80)]);
    });
  ex('calfstretch', 'Wall Calf Stretch', ['calves'], 30, [0.2, 0.15], 'Back heel stays down. Change legs halfway.',
    ['Face a wall: Put both hands on it at shoulder height.', 'Step back: Move one foot back with that leg straight.', 'Lean in: Bend the front knee and keep the back heel down.', 'Switch: Change legs halfway through.'],
    (u) => {
      const { s, t } = hold(u), b = trunk([mix(-4, 2, t), mix(68, 63, t), 0], mix(0.2, 0.4, t));
      const legs = bySide(s, (k) => leg(b, k, [-32, 7, 9 * k]), (k) => leg(b, k, [17, 7, 9 * k]));
      return done(b, SIDES.map((k) => reach(b, k, [46, 107, 21 * k], [0, -1, 0.5 * k])), legs, [box(52, 150, 8, 0, 80)]);
    });
  ex('hamstretch', 'Standing Hamstring Stretch', ['hamstrings'], 30, [0.25, 0.18], 'Flat back. Change legs halfway.',
    ['Heel forward: Place one heel a short step ahead, toes up.', 'Soft support: Bend your other knee and rest hands on that thigh.', 'Hinge: Push your hips back with a flat back until you feel a gentle stretch.', 'Switch: Change legs halfway through.'],
    (u) => {
      const { s, t } = hold(u), b = trunk([mix(0, -14, t), mix(70, 60, t), 0], mix(0.1, 0.7, t));
      const straight = (k) => leg(b, k, lerp([6, 7, 9 * k], [30, 11, 9 * k], t), X, unit(lerp([1, 0, 0], [0.4, 0.92, 0], t)));
      const soft = (k) => leg(b, k, [-6, 7, 9 * k]);
      const arms = SIDES.map((k) => reach(b, k, lerp([4, 65, 22 * k], [-1, 50, -8 * s + 5 * k], t), [-1, 0, k]));
      return done(b, arms, bySide(s, straight, soft));
    });

  // Register the moves. The flat path is used by the 2D fallback when WebGL is unavailable.
  Object.keys(M).forEach((key) => {
    const m = M[key];
    m.view = 'side';
    m.path = (u) => {
      const q = m.pose3(u);
      return [q.head, q.chest, q.hip, ...q.arms.flat(), ...q.legs.flatMap((l) => [l[0], l[1]])].flatMap((p) => [p[0] + 100, 183 - p[1]]);
    };
    D.MOVES[key] = m;
  });
  window.PMG_EXTRA = M;
})();
