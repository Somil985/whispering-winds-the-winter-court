// Inputs are ground coordinates relative to the landmark. The simulation has no renderer dependency.
const Legends = (() => {
  const tales = [
    [
      'Lantern pasture',
      'The children tied the names of their goats to little lamps. Now the lamps wander home without them.',
      'Herd the three blue lights into the gold circle. Walk up behind each light to push it away from you.',
      'By morning three sets of hoofprints lead out of the pen.',
      'Marigold',
      0xffb842,
    ],
    [
      'The drowned clock',
      'A watchmaker built a clock that tells the time below the ice. For years the hands have run backwards.',
      'Cut when the moving blue jewel crosses the fixed gold one. The hands reverse after every lock. Time the hit, not the start of your swing.',
      'The hands stop at the very minute the tide turned. A sunken roof breaks the surface.',
      'Sea glass',
      0x35eed9,
    ],
    [
      'The listening fox',
      'The miller left her grain out for the last fox. Now something stands watch over the empty bowls.',
      'Move towards the fox on blue. Stop before it listens on red. A gold warning gives you time to slow down.',
      'A fox pads past Ren carrying a single grain of rice. A dozen small shapes follow.',
      'Persimmon',
      0xff703b,
    ],
    [
      'The cold anvil',
      'The last smith left a blade on the anvil. Three winters later, the iron still burns.',
      'Strike beside the anvil in the order shown. Cool the metal by standing on the blue vent between blows. Overheated iron shatters.',
      'The blade splits along its spine. Inside is a list of every tool the village will need in spring.',
      'Rose fire',
      0xff4276,
    ],
    [
      'Footprints of twins',
      'The twins crossed the pass on opposite sides of the snow line. Only their shadows met.',
      'Memorize the three pairs of colored crystals. Step onto two matching stones in turn. Wrong pairs are shown briefly. Match all three.',
      'Two lines of tracks meet in the middle. For the rest of the climb there is only one line, twice as deep.',
      'Iris',
      0xbe84fa,
    ],
    [
      'The watch above',
      'Three silent watchers are keeping a lighthouse lit long after the sea has frozen.',
      'Stay inside the central circle. Turn the camera to face the gold star and follow its drift. Keep it centered until it locks.',
      'A thin line of light travels down the valley. The first house to answer is Ren’s.',
      'North star',
      0xd9ffff,
    ],
  ];
  const sites = [
    [84, -36],
    [-21, -6],
    [99, -126],
    [204, -111],
    [84, 69],
    [-111, 39],
  ];
  const tau = 2 * Math.PI,
    polar = (a, d) => ({ x: Math.sin(a) * d, z: -Math.cos(a) * d });
  const dist = (x, z, p) => Math.hypot(x - p.x, z - p.z);
  function create(i, seed = 0) {
    const s = {
      i,
      t: 0,
      limit: [75, 45, 46, 52, 68, 48][i],
      step: 0,
      total: [3, 4, 1, 5, 3, 3][i],
      miss: 0,
      heat: 0,
      hold: 0,
      pick: -1,
      delay: 0,
      selected: -1,
      label: '',
      goal: { x: 0, z: 0 },
      next: -1,
      flash: 0,
      phase: 0,
      rate: 0,
      angle: 0,
      win: 0,
      lastX: 0,
      lastZ: 10,
      objects: [],
    };
    const obj = s.objects,
      order = [0, 1, 1, 0, 1];
    if (i === 0) for (let j = 0; j < 3; j++) obj.push(polar((j * tau) / 3, 7));
    if (i === 1) {
      s.angle = -1.85;
      s.goal = { x: 0, z: -6 };
      obj.push(polar(s.angle, 6));
    }
    if (i === 2) obj.push({ x: 0, z: -10 });
    if (i === 3) obj.push({ x: 0, z: 0 }, { x: 4, z: 0 });
    if (i === 4) {
      let pairs = [0, 1, 2, 0, 1, 2];
      for (let n = 5; n > 0; n--) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const k = seed % (n + 1);
        [pairs[k], pairs[n]] = [pairs[n], pairs[k]];
      }
      for (let j = 0; j < 6; j++) obj.push({ ...polar((j * tau) / 6, 6.3), tone: pairs[j] });
    }
    if (i === 5) for (let j = 0; j < 3; j++) obj.push(polar((j * tau) / 3, 11));
    function strike(x, z, heavy) {
      if (s.win || s.flash > 0) return;
      if (i === 1) {
        if (dist(0, -6, obj[0]) < 2.25) {
          s.step++;
          s.angle += Math.PI;
          s.flash = 0.47;
        } else {
          s.miss++;
          s.flash = 0.34;
        }
      }
      if (i === 3 && Math.hypot(x, z) <= 3) {
        if (s.heat > 0.47) {
          s.miss++;
          s.heat = 1;
        } else if (+heavy !== order[s.step]) {
          s.miss++;
          s.heat = 0.85;
        } else {
          s.step++;
          s.heat = 0.93;
        }
        s.flash = 0.37;
      }
    }
    function tick(dt, x, z, yaw) {
      if (s.win) return s.win;
      const moved = dist(x, z, { x: s.lastX, z: s.lastZ });
      s.lastX = x;
      s.lastZ = z;
      s.t += dt;
      s.flash = Math.max(0, s.flash - dt);
      const radius = Math.hypot(x, z);
      if (radius > 19 || s.t > s.limit || s.miss >= 3) return (s.win = -1);
      if (i === 0) {
        for (const p of obj)
          if (!p.done) {
            const d = dist(x, z, p);
            if (d < 3.9 && d > 0.01) {
              const v = ((4.6 - d) * dt * 1.21) / d;
              p.x += (p.x - x) * v;
              p.z += (p.z - z) * v;
              const m = Math.max(1, Math.hypot(p.x, p.z) / 12);
              p.x /= m;
              p.z /= m;
              if (Math.hypot(p.x, p.z) < 2.75) {
                p.done = true;
                s.step++;
              }
            }
          }
        s.label = 'Lamps home';
      }
      if (i === 1) {
        s.angle += dt * (1.04 + s.step * 0.23) * (s.step % 2 ? -1 : 1);
        obj[0] = polar(s.angle, 6);
        s.label = 'Clock locks · ' + (3 - s.miss) + ' lives';
      }
      if (i === 2) {
        const u = s.t % 3.85;
        s.phase = u < 1.72 ? 0 : u < 2.43 ? 1 : 2;
        s.label = ['Move', 'Slow down', 'Listening · stop'][s.phase] + ' · ' + (3 - s.miss) + ' lives';
        if (s.phase === 2 && moved > dt * 0.45 && s.flash === 0) {
          s.miss++;
          s.flash = 1.58;
        } else if (dist(x, z, obj[0]) < 1.9 && s.phase === 0) s.step = 1;
      }
      if (i === 3) {
        if (dist(x, z, obj[1]) < 1.68) s.heat = Math.max(0, s.heat - dt * 0.9);
        s.label =
          (s.heat > 0.47 ? 'Cool at vent' : order[s.step] ? 'Heavy' : 'Light') +
          ' · ' +
          Math.round(s.heat * 100) +
          '° · ' +
          (3 - s.miss) +
          ' lives';
      }
      if (i === 4) {
        s.delay = Math.max(0, s.delay - dt);
        if (!s.delay && s.next >= 0) {
          s.pick = s.next = -1;
        }
        const k = obj.findIndex((p) => !p.done && dist(x, z, p) < 1.43);
        if (s.t >= 5 && !s.delay && k >= 0 && k !== s.selected) {
          if (s.pick === -1) s.pick = k;
          else if (k !== s.pick) {
            if (obj[k].tone === obj[s.pick].tone) {
              obj[k].done = obj[s.pick].done = true;
              s.pick = -1;
              s.step++;
            } else {
              s.next = k;
              s.delay = 1.2;
            }
          }
        }
        s.selected = k;
        s.label = s.t < 5 ? 'Remember' : 'Twins reunited';
      }
      if (i === 5) {
        for (let j = 0; j < 3; j++) obj[j] = polar((j * tau) / 3 + 0.76 * Math.sin(s.t * 0.53 + j), 11);
        const p = obj[s.step],
          d = Math.atan2(p.x, -p.z) - yaw,
          delta = Math.atan2(Math.sin(d), Math.cos(d));
        s.hold = Math.max(0, s.hold + dt * (radius < 2.9 && Math.abs(delta) < 0.215 ? 1 : -0.75));
        s.label =
          radius > 2.9
            ? 'Return to center'
            : (Math.abs(delta) < 0.215 ? 'Hold' : delta > 0 ? 'Turn right' : 'Turn left') +
              ' · ' +
              Math.min(100, Math.round(50 * s.hold)) +
              '%';
        if (s.hold >= 2) {
          s.hold = 0;
          s.step++;
        }
      }
      return (s.win = s.step === s.total ? 1 : 0);
    }
    return { s, tick, strike };
  }
  return { tales, sites, create };
})();
