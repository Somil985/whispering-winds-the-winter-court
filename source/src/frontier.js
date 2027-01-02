// Geometry, progression and persistent expedition state. No renderer or DOM required.
const Frontier = (() => {
  const span = 288;
  const places = [
    // Named story sites, two waystations and three hunting grounds per province.
    [
      [0, 184],
      [-123, 161],
      [114, 106],
      [-204, 32],
      [6, 32],
      [185, -11],
      [-101, -64],
      [112, -132],
      [-172, -198],
      [3, -219],
      [-15, 209],
      [0, -90],
      [-208, 210],
      [214, 162],
      [222, -210],
    ],
    [
      [-175, 201],
      [-27, 225],
      [-229, 62],
      [55, 113],
      [-110, 22],
      [199, 65],
      [-167, -140],
      [15, -91],
      [200, -113],
      [78, -225],
      [-151, 214],
      [98, 3],
      [-244, -202],
      [-46, -214],
      [189, 226],
    ],
    [
      [100, 215],
      [209, 84],
      [7, 110],
      [-120, 213],
      [-199, 97],
      [-95, -12],
      [92, -30],
      [-200, -160],
      [9, -170],
      [205, -217],
      [80, 235],
      [-46, -99],
      [222, -57],
      [-225, 225],
      [16, 8],
    ],
    [
      [-22, 212],
      [165, 159],
      [-157, 113],
      [47, 79],
      [-227, -29],
      [156, -25],
      [-73, -38],
      [11, -151],
      [185, -193],
      [-196, -214],
      [0, 230],
      [67, -39],
      [-226, 206],
      [-92, -167],
      [232, 45],
    ],
    [
      [193, 202],
      [42, 162],
      [-169, 204],
      [188, 42],
      [20, 5],
      [-139, 37],
      [-230, -94],
      [22, -127],
      [-135, -214],
      [194, -202],
      [168, 218],
      [-87, -66],
      [248, -70],
      [-13, 235],
      [87, -61],
    ],
    [
      [-175, 206],
      [19, 191],
      [206, 178],
      [-222, 23],
      [0, 63],
      [142, 11],
      [-147, -117],
      [5, -84],
      [229, -143],
      [-14, -238],
      [-151, 222],
      [54, -41],
      [237, 77],
      [-238, -213],
      [110, -210],
    ],
  ];
  const roads = [
    '01 02 04 13 14 24 25 36 46 45 47 57 68 69 79 89',
    '01 02 04 13 24 26 34 35 47 46 57 58 67 79 78 89',
    '01 02 03 12 16 23 25 26 34 45 47 56 57 58 68 69 78 89',
    '01 02 03 13 15 24 23 36 35 46 49 57 58 67 69 78 79',
    '01 03 12 14 24 25 34 39 45 47 56 57 68 78 79 89',
    '01 03 12 14 25 34 36 45 46 47 57 58 67 69 78 79 89',
  ];
  const names = [
    ['First Ferry', 'House of Blue Thread', 'The Fallen Choir', 'Minnow Lake', 'Sparrow Rookery'],
    ['Swan Anchorage', 'Divers’ Rest', 'The Salt Range', 'Glassfish Narrows', 'Rime Island'],
    ['Wheat Gate', 'The Upper Mill', 'Orchard Blind', 'Longshadow Lake', 'Paper Nest'],
    ['Ash Quay', 'The Coppersmith', 'The Kiln Range', 'Blackwater', 'Scorched Nest'],
    ['Hearth at Dusk', 'The Deer Shrine', 'Driftwood Range', 'Stag Lake', 'Moon Rookery'],
    ['The Last Inn', 'Pale Loft', 'Cloud Range', 'The High Tarn', 'Court Rookery'],
  ];
  const kinds = ['seal', 'camp', 'range', 'lake', 'roost', 'side', 'cache', 'letter', 'exit', 'myth'];
  const rewards = [
    'Quilted guard',
    'Honed edge',
    'Bell string',
    'Rush sandals',
    'Firefly flask',
    'Crane feather',
  ];
  const gifts = [
    '+12 maximum vitality',
    '+9% blade damage',
    'Begin with 25 resolve',
    'Faster sprint on foot',
    'Perfect evades restore 5 vitality',
    'Stronger wind while gliding',
  ];
  const price = [3, 4, 3, 2, 5, 4];
  const dist2 = (x, z, p) => (x - p.x) ** 2 + (z - p.z) ** 2;
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => {
    x = clamp01(x);
    return x * x * (3 - 2 * x);
  };
  const cache = new Map();
  function create(record) {
    const valid = (v, cap) => Number.isInteger(v) && v >= 0 && v < cap;
    const clean = (arr, limit) =>
      Array.isArray(arr) ? [...new Set(arr.filter((v) => valid(v, limit)))] : [];
    const saved = record || {};
    return {
      dye:
        valid(saved.dye, 6) && clean(saved.prizes, 240).includes(40 * saved.dye + 38) ? saved.dye : -1,
      open: saved.open === true,
      known: clean(saved.known, 240),
      prizes: clean(saved.prizes, 240),
      gear: clean(saved.gear, 6),
      rescue: clean(saved.rescue, 6),
      heard: clean(saved.heard, 6),
      sun: valid(saved.sun, 3) ? saved.sun : 0,
      pin: valid(saved.pin, 240) ? saved.pin : null,
      best: Array.from({ length: 18 }, (_, i) => (valid(saved.best?.[i], 1000000) ? saved.best[i] : 0)),
      samples: Array.from({ length: 6 }, (_, i) =>
        Array.isArray(saved.samples?.[i])
          ? saved.samples[i]
              .filter(
                (a) =>
                  Array.isArray(a) &&
                  a.length === 64 &&
                  a.every((v) => Number.isFinite(v) && Math.abs(v) <= 1.01)
              )
              .slice(-4)
              .map((a) => a.slice())
          : []
      ),
    };
  }
  function balance(f) {
    return Math.max(0, f.prizes.length + 2 * f.rescue.length - f.gear.reduce((s, i) => s + price[i], 0));
  }
  function craft(f, i) {
    if (!Number.isInteger(i) || !rewards[i] || f.gear.includes(i) || balance(f) < price[i]) return false;
    f.gear.push(i);
    return true;
  }
  function award(f, id) {
    if (!Number.isInteger(id) || id < 0 || id >= 240 || f.prizes.includes(id)) return false;
    f.prizes.push(id);
    return true;
  }
  function beforeBoss(set, r) {
    let n = 0;
    for (let i = 0; i < 9; i++) if (set.has(r * 10 + i)) n++;
    return n;
  }
  function world(r) {
    if (cache.has(r)) return cache.get(r);
    let seed = 9481 + r * 8153;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const nodes = [],
      links = [],
      segments = [];
    const add = (k, j, x, z, name = '') => {
      const node = { key: r * 40 + nodes.length, index: nodes.length, k, j, x, z, name };
      nodes.push(node);
      return node;
    };
    places[r].forEach(([x, z], i) =>
      add(
        i < 10 ? 'seal' : i < 12 ? 'camp' : ['range', 'lake', 'roost'][i - 12],
        i < 10 ? i : 0,
        x,
        z,
        i < 10 ? '' : names[r][i - 10]
      )
    );
    const seals = nodes.slice(0, 10);
    function free(k, j, lo, hi) {
      const c = seals[j];
      for (let n = 0; n < 260; n++) {
        const a = rand() * Math.PI * 2,
          d = lo + (hi - lo) * rand();
        let x = Math.round(c.x + Math.sin(a) * d),
          z = Math.round(c.z + Math.cos(a) * d);
        if (
          Math.abs(x) > 260 ||
          Math.abs(z) > 260 ||
          nodes.some((p) => dist2(x, z, p) < (p.k === 'lake' ? 43 : p.k === 'seal' ? 31 : 21) ** 2)
        )
          continue;
        return add(k, j, x, z);
      }
      throw Error('No safe site');
    }
    for (let j = 0; j < 10; j++) free('side', j, 42, 87);
    for (let j = 0; j < 10; j++) free('cache', j, 32, 94);
    const letter = free('letter', [0, 2, 4, 3, 6, 8][r], 35, 73);
    const exit = add('exit', 9, seals[9].x, seals[9].z - 18);
    const spawn = add('start', 0, seals[0].x, seals[0].z + 27);
    const myth = add('myth', 0, ...Legends.sites[r], Legends.tales[r][0]);
    const bins = new Map(),
      idx = (x, z) => Math.floor(x / 32) + 100 * Math.floor(z / 32);
    function connect(a, b, main) {
      const d = Math.hypot(a.x - b.x, a.z - b.z),
        n = Math.ceil(d / 11),
        bend = (rand() - 0.5) * Math.min(51, d * 0.42);
      const path = [];
      for (let q = 0; q <= n; q++) {
        let u = q / n,
          f = (Math.sin(u * Math.PI) * bend) / d;
        const x = a.x + (b.x - a.x) * u + (b.z - a.z) * f,
          z = a.z + (b.z - a.z) * u - (b.x - a.x) * f;
        if (q) {
          const p = path[q - 1],
            dx = x - p.x,
            dz = z - p.z;
          const s = { x: p.x, z: p.z, dx, dz, inv: 1 / (dx * dx + dz * dz), main };
          segments.push(s);
          for (let i = -1; i <= 1; i++)
            for (let j = -1; j <= 1; j++) {
              const key = idx(x, z) + i + 100 * j;
              if (!bins.has(key)) bins.set(key, []);
              bins.get(key).push(s);
            }
        }
        path.push({ x, z });
      }
      links.push({ a, b, main, path });
    }
    roads[r].split(' ').forEach((s) => connect(seals[+s[0]], seals[+s[1]], true));
    const nearest = (x, z, subset = seals) => {
      let min = Infinity,
        res;
      for (const p of subset) {
        const d = dist2(x, z, p);
        if (d < min) {
          min = d;
          res = p;
        }
      }
      return res;
    };
    for (const p of nodes.slice(10)) {
      if (p.k === 'cache' || p.k === 'letter' || p.k === 'myth') continue;
      const list = seals.slice().sort((a, b) => dist2(p.x, p.z, a) - dist2(p.x, p.z, b));
      connect(p, p.k === 'side' ? seals[p.j] : list[0], p.k === 'start' || p.k === 'exit');
      if (p.k === 'camp' || p.k === 'roost') connect(p, list[1], false);
    }
    function trail(x, z) {
      let d = 400;
      const near = bins.get(idx(x, z));
      if (!near) return 20;
      for (const s of near) {
        let a = x - s.x,
          b = z - s.z,
          t = clamp01((a * s.dx + b * s.dz) * s.inv);
        d = Math.min(d, (a - s.dx * t) ** 2 + (b - s.dz * t) ** 2 + (s.main ? 0 : 2.7));
      }
      return Math.sqrt(d);
    }
    function base(x, z) {
      return (
        8 * Math.sin(x * 0.017 + r * 1.71) * Math.cos(z * 0.013 + r) +
        3.9 * Math.sin(0.028 * z - 0.021 * x) +
        [0, 1, 2, 1, 1, 2][r] * Math.sin((x + z) * 0.035 + r) +
        [0.025, 0.003, 0.066, 0.032, 0.042, 0.1][r] * (210 - z)
      );
    }
    const lake = nodes[13],
      water = base(lake.x, lake.z) - 1.7;
    function pond(x, z) {
      let a = (x - lake.x) / (30 + 2 * r),
        b = (z - lake.z) / 25;
      return a * a + b * b + 0.035 * Math.sin(0.29 * x + 0.12 * z);
    }
    for (const p of nodes) p.elev = base(p.x, p.z);
    function height(x, z) {
      const n = nearest(x, z),
        d = dist2(x, z, n);
      let y =
        base(x, z) +
        ease((Math.max(Math.abs(x), Math.abs(z)) - 258) / 48) *
          (21 + 5 * Math.cos(0.157 * x + 0.073 * z));
      y +=
        ease(trail(x, z) / 11) *
        (0.85 * Math.sin(0.124 * x - 0.053 * z) +
          0.54 * Math.cos(z * 0.145) +
          0.17 * Math.sin(0.3 * x + 0.28 * z));
      if (d < 1089) y = n.elev + (y - n.elev) * ease((Math.sqrt(d) - 14) / 19);
      const t = pond(x, z);
      if (t < 2.4) y = water + (y - water) * ease((t - 1) / 1.4);
      const ring = dist2(x, z, myth);
      if (ring < 625) y = myth.elev + (y - myth.elev) * ease((Math.sqrt(ring) - 16) / 9);
      return y;
    }
    function route(j) {
      const b = seals[j],
        candidates = links.filter(
          (l) => l.main && (l.a === b || l.b === b) && l.a.k === 'seal' && l.b.k === 'seal'
        );
      let l = candidates.reduce((l, s) => (l.path.length > s.path.length ? l : s)),
        pts = l.a === b ? l.path.slice().reverse() : l.path;
      const steps = [0];
      for (let i = 1; i < pts.length; i++)
        steps.push(steps[i - 1] + Math.sqrt(dist2(pts[i].x, pts[i].z, pts[i - 1])));
      return (d) => {
        const at = Math.max(0, steps.at(-1) + d - 126);
        let k = 1;
        while (k < steps.length - 1 && steps[k] < at) k++;
        const p = pts[k - 1],
          q = pts[k],
          u = (at - steps[k - 1]) / (steps[k] - steps[k - 1]);
        return { x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u };
      };
    }
    const lanes = seals.map((p, i) => route(i));
    const value = {
      nodes,
      seals,
      links,
      near: nearest,
      trail,
      height,
      pond,
      lake,
      water,
      letter,
      exit,
      spawn,
      lanes,
      bounds: span,
      region: r,
    };
    cache.set(r, value);
    return value;
  }
  return Object.freeze({
    world,
    span,
    names,
    kinds,
    create,
    balance,
    award,
    craft,
    price,
    rewards,
    gifts,
    beforeBoss,
    dist2,
  });
})();
