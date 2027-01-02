// GPU props are shared across all six optional encounters.
const Myths = (() => {
  const blue = flat(0x55dfff);
  const palette = [0xf7544a, 0x49eecb, 0xbb70ff].map((c) => flat(c));
  const markers = Array.from({ length: 6 }, () => {
    const root = group(scene);
    root.visible = false;
    const core = mesh(root, gemG, cold, 0, 1, 0, false);
    core.scale.set(0.77, 1.37, 0.77);
    const ring = mesh(root, strikeRing, hot, 0, 0.11, 0, false);
    ring.rotation.x = -PI2;
    return { root, core, ring };
  });
  const aura = mesh(scene, strikeRing, hot, 0, 0, 0, false);
  aura.rotation.x = -PI2;
  aura.visible = false;
  const fox = group(scene),
    fur = lit(0xc96123, { flatShading: true }),
    tip = lit(0xfff2d5, { flatShading: true });
  fox.visible = false;
  const part = (g, m, x, y, z, w, h, d) => {
    let a = mesh(fox, g, m, x, y, z, false);
    a.scale.set(w, h, d);
    return a;
  };
  part(unitBox, fur, 0, 0.8, 0, 0.58, 0.64, 1.18);
  part(unitBox, fur, 0, 1.21, 0.54, 0.76, 0.63, 0.62);
  part(unitBox, tip, 0, 1.07, 0.93, 0.43, 0.25, 0.29);
  part(unitBox, brass, 0, 1.15, 1.1, 0.17, 0.11, 0.12);
  const tail = part(gemG, fur, 0, 0.9, -0.98, 0.91, 0.94, 2.26);
  tail.rotation.x = 0.48;
  for (let k of [-1, 1]) {
    part(gemG, fur, 0.25 * k, 1.55, 0.52, 0.47, 0.92, 0.4);
    part(unitBox, brass, 0.2 * k, 1.26, 0.87, 0.11, 0.093, 0.06);
    for (let j of [-1, 1]) part(unitBox, fur, 0.2 * k, 0.38, 0.39 * j, 0.17, 0.71, 0.19);
  }
  function reset() {
    aura.visible = fox.visible = false;
    for (const m of markers) m.root.visible = false;
  }
  function open(p) {
    let r = journey.region,
      [title, setup, goal, ending, dye] = Legends.tales[r],
      won = Roam.done(p);
    page(
      'Wild tale  /  ' + provinces[r],
      title,
      '<blockquote>' +
        setup +
        '</blockquote><p>' +
        goal +
        '</p><p class="minor">' +
        (won ? 'Recovered · ' : 'First clear · 1 amber and ') +
        dye +
        ' wings</p>',
      [
        [won ? 'Play again' : 'Accept', () => begin(p)],
        ...(won ? [['Wear ' + dye, () => wear(r)]] : []),
        ['Leave', close],
      ]
    );
  }
  function wear(r) {
    expedition().dye = r;
    close();
    storeState();
    toast((r < 0 ? 'Winter' : Legends.tales[r][4]) + ' wings');
  }
  function dyes(p) {
    page(
      'Waystation',
      'Crane wings',
      '<p>Recover new colors by completing a wild tale in each province.</p>',
      [
        ['Winter', () => wear(-1)],
        ...Legends.tales.flatMap((t, i) =>
          expedition().prizes.includes(i * 40 + 38) ? [[t[4], () => wear(i)]] : []
        ),
        ['Back', () => Roam.camp(p)],
      ]
    );
  }
  function begin(p) {
    close();
    clean();
    const i = journey.region;
    trial = { myth: Legends.create(i, Math.floor(Math.random() * 100000)), site: p, j: 0 };
    let h = hero.position;
    h.x = p.x;
    h.z = p.z + [4, 4, 10, 2, 2, 0][i];
    h.y = floor(h.x, h.z);
    yaw = 0;
    ren.rotation.y = PI;
    tilt = [0.55, 0.4, 0.22, 0.56, 0.96, 0.08][i];
    eyeHeight = NaN;
    stream();
    $('trial').hidden = false;
    tick(0);
    camera(0.25);
    refresh();
  }
  function strike(m) {
    const { site: p, myth } = trial,
      h = hero.position;
    myth.strike(h.x - p.x, h.z - p.z, m.heavy);
  }
  function tick(dt) {
    const { site: p, myth } = trial,
      h = hero.position,
      { s } = myth,
      i = s.i,
      prev = s.step;
    let won = myth.tick(dt, h.x - p.x, h.z - p.z, yaw);
    if (s.step > prev) {
      burst(h, 22, Legends.tales[i][5], 2);
      ringNote(s.step);
    }
    if (won) {
      stopTrial();
      clean();
      let [title, , , ending, dye] = Legends.tales[i];
      const first = won > 0 && Frontier.award(expedition(), p.key);
      if (won > 0) ring(2);
      page(
        title,
        won > 0 ? 'A tale recovered' : 'The wind scatters',
        '<blockquote>' +
          (won > 0 ? ending : 'The shrine falls silent.') +
          '</blockquote>' +
          (first ? '<p>1 amber · ' + dye + ' wings unlocked</p>' : ''),
        [
          ...(won > 0 ? [['Wear ' + dye, () => wear(i)]] : []),
          ['Try again', () => begin(p)],
          ['Leave', close],
        ]
      );
      return;
    }
    aura.visible = i !== 4;
    const ax = p.x + (i === 1 ? s.goal.x : 0),
      az = p.z + (i === 1 ? s.goal.z : 0);
    aura.position.set(ax, floor(ax, az) + 0.12, az);
    aura.scale.setScalar([2.75, 2.25, 1.3, 2.96, 1, 2.93][i]);
    aura.material = hot;
    for (let [k, q] of s.objects.entries()) {
      const { root, ring, core } = markers[k],
        x = p.x + q.x,
        z = p.z + q.z;
      root.visible = !q.done;
      root.position.set(x, floor(x, z), z);
      let m =
        i === 4
          ? s.t < 5 || s.pick === k || s.next === k
            ? palette[q.tone]
            : cold
          : i === 2
            ? [blue, hot, palette[0]][s.phase]
            : i === 3
              ? k
                ? blue
                : s.heat > 0.47
                  ? palette[0]
                  : hot
              : i === 5 && k === s.step
                ? hot
                : blue;
      ring.scale.setScalar(i === 3 ? 1.55 : i === 4 ? 1.43 : 0.94);
      ring.material = core.material = m;
      core.position.y = (i === 5 ? 2.68 : i === 2 ? 2.4 : 1.19) + 0.19 * sin(clock * 3 + k);
      core.rotation.y = clock * 2;
      if (i === 2) {
        fox.visible = true;
        fox.position.copy(root.position);
        fox.rotation.y = s.phase === 2 ? 0 : 2.5;
        tail.rotation.y = 0.28 * sin(clock * 4);
      }
    }
    if (i === 1) {
      const post = markers[1];
      post.root.visible = true;
      post.root.position.copy(aura.position);
      post.core.material = post.ring.material = hot;
      post.core.position.y = 2.38;
    }
    $('trial').textContent =
      s.label + '  ·  ' + s.step + '/' + s.total + '  ·  ' + Math.ceil(s.limit - s.t) + ' s';
  }
  return { open, dyes, reset, tick, strike };
})();
