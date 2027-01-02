// The three outdoor trials share only a fixed pool of props. No frame creates a new material.
const Field = (() => {
  const redInk = flat(0xff4f36);
  redInk.color.setRGB(4, 0.09, 0.05);
  const arches = Array.from({ length: 7 }, () => {
    const root = group(scene);
    root.visible = false;
    const hoop = mesh(root, ringG, hot, 0, 1.15, 0, false);
    hoop.scale.setScalar(2.22);
    const seal = mesh(root, newPlane, wheelMat, 0, 1.15, 0, false);
    seal.scale.setScalar(4.5);
    return { root, hoop, seal };
  });
  const beat = mesh(scene, strikeRing, cold, 0, 0, 0, false);
  beat.rotation.x = -PI2;
  beat.visible = false;
  const sparks = Array.from({ length: 3 }, () => {
    const a = mesh(scene, strikeRing, redInk, 0, 0, 0, false);
    a.rotation.x = -PI2;
    a.visible = false;
    return a;
  });
  function reset() {
    beat.visible = false;
    for (const a of arches) a.root.visible = false;
    for (const a of sparks) a.visible = false;
  }
  function start(j, type) {
    close();
    clean();
    stopTrial();
    const id = gateID(j);
    const start =
      type === 5 ? (openLand ? groundPoint(province().lanes[j](14)) : place(j, 14)) : place(j, 130);
    const a = (trial = {
      j,
      id,
      type,
      field: true,
      age: 0,
      points: 0,
      mistakes: 0,
      stage: 0,
      count: 5 + Math.floor(journey.region / 2),
      p: start.clone(),
      beatTime: 0,
      grace: 0,
    });
    hero.position.copy(start);
    ren.rotation.y = PI;
    yaw = 0;
    tilt = 0.28;
    eyeHeight = NaN;
    stream();
    $('trial').hidden = false;
    if (type === 5) {
      let last = start,
        length = 0;
      for (let i = 0; i < 7; i++) {
        const loc = openLand ? groundPoint(province().lanes[j](27 + i * 16)) : place(j, 27 + i * 16);
        const next = openLand ? groundPoint(province().lanes[j](28 + i * 16)) : place(j, 28 + i * 16);
        length += last.distanceTo(loc);
        const g = arches[i];
        g.root.position.copy(loc);
        g.root.rotation.y = atan2(loc.x - next.x, loc.z - next.z);
        g.root.visible = true;
        last = loc;
      }
      a.limit = length / (4.2 + 0.12 * journey.region) + 6;
      yaw = atan2(arches[0].root.position.x - start.x, start.z - arches[0].root.position.z);
    } else if (type === 3) {
      a.count = 6 + journey.region;
      a.period = 2.04 - journey.region * 0.088;
      beat.visible = true;
    } else {
      for (const [i, t] of targets.entries()) {
        t.visible = i < a.count;
        t.children[1].material = i % 2 ? hot : cold;
        t.children[0].material = i % 2 ? hot : ice;
      }
    }
    tick(0);
    camera(0.15);
  }
  function end(a, win) {
    stopTrial();
    clean();
    if (win) {
      ring(1);
      Routes.win(a.j);
    } else Routes.failed(a.j);
  }
  function label(s) {
    if ($('trial').textContent !== s) $('trial').textContent = s;
  }
  function tick(dt) {
    const a = trial,
      h = hero.position;
    a.age += dt;
    a.grace -= dt;
    if (a.type === 5) {
      const g = arches[a.points],
        p = g.root.position;
      for (const [i, t] of arches.entries()) {
        t.seal.rotation.z = a.age * (i % 2 ? -0.45 : 0.45);
        t.hoop.material = i === a.points ? hot : cold;
        t.root.visible = i >= a.points && i <= a.points + 2;
      }
      label('Wind gates  ·  ' + a.points + '/7  ·  ' + Math.ceil(a.limit - a.age) + ' s');
      if (a.age > a.limit) return end(a, false);
      if (dist(h.x, h.z, p) < 2.6) {
        ringNote(a.points);
        burst(h, 20, 0xffdc88, 2.1);
        g.root.visible = false;
        if (++a.points === 7) return end(a, true);
      }
      return;
    }
    if (dist(h.x, h.z, a.p) > 14) return end(a, false);
    if (a.type === 3) {
      const cycle = Math.floor(a.age / a.period);
      const jumpBeat = (cycle * 3 + a.id + Math.floor(cycle / 3)) % 5 < 2;
      const u = a.age / a.period - cycle;
      const radius = 1 + 7.1 * (1 - u);
      beat.position.set(h.x, floor(h.x, h.z) + 0.12, h.z);
      beat.scale.setScalar(radius);
      beat.material = jumpBeat ? redInk : cold;
      if (u > 0.64 && a.bell !== cycle) {
        a.bell = cycle;
        tone(jumpBeat ? 256 : 635, 0.3, 0.075, 1.04);
      }
      if (u >= 0.94 && a.checked !== cycle) {
        a.checked = cycle;
        if (jumpBeat ? air > 0.37 : guard > 0) {
          burst(h, 19, 0xc1edff, 2);
          ringNote(cycle % 6);
          if (++a.points >= a.count) return end(a, true);
        } else {
          swish(0.2, 190);
          if (++a.mistakes === 2) return end(a, false);
        }
      }
      label(
        (jumpBeat ? 'Red · Jump' : 'Blue · Parry') +
          '   ' +
          a.points +
          '/' +
          a.count +
          '  ·  ' +
          (2 - a.mistakes) +
          ' lives'
      );
    } else {
      const p = place(a.j);
      for (let i = 0; i < a.count; i++) {
        let t = targets[i];
        if (!t.visible) continue;
        const ang = (i * TAU) / a.count + a.age * (0.21 + journey.region * 0.012),
          r = 4.5 + cos(i + a.age);
        let x = p.x + r * sin(ang),
          z = p.z + r * cos(ang);
        t.position.set(x, floor(x, z), z);
        t.rotation.y = a.age * 1.4;
      }
      for (let i = 0; i <= Math.floor(journey.region / 2); i++) {
        let angle = a.age * (0.6 + i * 0.29) + 2 * i,
          x = p.x + 3.1 * sin(angle),
          z = p.z + 3.1 * cos(angle);
        const ring = sparks[i];
        ring.visible = true;
        ring.position.set(x, floor(x, z) + 0.113, z);
        ring.scale.setScalar(1.24);
        if (
          a.age > 1.2 &&
          a.grace <= 0 &&
          air < 0.34 &&
          dodgeTime < 0.08 &&
          dist(h.x, h.z, ring.position) < 1.24
        ) {
          a.grace = 1.6;
          swish(0.3, 185);
          burst(h, 14, 0xff4f32, 1.5);
          if (++a.mistakes === 2) return end(a, false);
        }
      }
      label(
        'Twin flames · ' +
          a.points +
          '/' +
          a.count +
          '  ·  ' +
          (2 - a.mistakes) +
          ' lives  ·  ' +
          Math.ceil(43 - a.age) +
          ' s'
      );
      if (a.age > 43) return end(a, false);
    }
  }
  function strike(m) {
    const a = trial;
    if (a.type !== 4) return;
    let best = -1,
      range = 2.88;
    for (let i = 0; i < a.count; i++) {
      const t = targets[i];
      if (!t.visible) continue;
      const v = t.position.clone().sub(hero.position).setY(0),
        distance = v.length();
      if (distance < range && v.normalize().dot(forward) > 0.12) {
        best = i;
        range = distance;
      }
    }
    if (best < 0) return;
    if (m.heavy !== !!(best % 2)) {
      swish(0.24, 160);
      if (++a.mistakes === 2) end(a, false);
      return;
    }
    const t = targets[best];
    t.visible = false;
    ringNote(a.points);
    burst(t.position, 22, best % 2 ? 0xffc766 : 0x71daff, 2.4);
    if (++a.points === a.count) end(a, true);
  }
  return { start, tick, strike, reset };
})();
