// World-independent rules. The browser test runner uses these exact modules.
const Rites = (() => {
  const classes = [
    ['Peak', 'Iron mountain', 'Heavy hits break 40% more posture.'],
    ['Valley', 'Still water', 'A parry heals 6 vitality, once per enemy windup.'],
    ['Bolt', 'Forked lightning', 'A dash costs 12 stamina instead of 19.'],
    ['Wave', 'Whitecaps', 'Light hits restore 4 stamina.'],
    ['Circle', 'Returning sun', 'A perfect dodge grants 16 extra resolve.'],
    ['Star', 'Falling heaven', 'Your sword art deals 25% more damage.'],
  ];
  const names = [
    'The lost script',
    'Lantern current',
    'Silk of the sky',
    'At the last beat',
    'Twin flames',
    'Wind gates',
  ];
  const rules = [
    'Recreate the marks from left to right, one continuous stroke per mark. Draw with a finger or mouse, in either direction.',
    'Steer the paper ferry through the lanterns. Hold ← / →, A / D or drag across the water. Dark rocks cost one life.',
    'Tap stars to trace every thread once, without lifting the path. You can return to a star. A gold thread is already used.',
    'Hold your ground. Parry a blue pulse as it reaches you. Jump a red pulse. Miss twice and the bells go silent.',
    'Cut the moving blue flames with a light strike and gold flames with a heavy strike. Avoid the red frost circles. Two mistakes break the seal.',
    'Run through the seven golden arches in order before the wind turns. The nearest glowing arch is the next one.',
  ];
  const grid = (code) => 'NOTQLSC'.includes(code);
  function pathFor(id, types) {
    const r = Math.floor(id / 10),
      j = id % 10;
    if (!types[r] || !grid(types[r][j])) return -1;
    const i = [...types[r].slice(0, j)].filter(grid).length;
    return [
      [0, 1, 2, 4, 5, 3],
      [5, 2, 3, 0, 4, 1],
      [3, 4, 1, 5, 0, 2],
      [1, 3, 5, 2, 4, 0],
      [2, 5, 0, 1, 3, 4],
      [4, 0, 2, 3, 1, 5, 0],
    ][r][i];
  }
  // Arc-length sampling makes speed and pointer event rate irrelevant.
  function features(points) {
    if (points.length < 3) return null;
    const lengths = [0];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      lengths.push(lengths[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1]));
    }
    const end = lengths.at(-1),
      coords = [[], []];
    const first = points[0],
      last = points.at(-1);
    const chord = Math.hypot(last[0] - first[0], last[1] - first[1]);
    // A straight swipe is not a valid symbol, even if diagonal.
    if (!(end > 0) || end < 1.105 * chord) return null;
    for (let i = 0, k = 1; i < 32; i++) {
      const s = end * (i / 31);
      while (k < points.length - 1 && lengths[k] < s) k++;
      const u = (s - lengths[k - 1]) / (lengths[k] - lengths[k - 1] || 1);
      for (let d = 0; d < 2; d++) coords[d].push(points[k - 1][d] * (1 - u) + points[k][d] * u);
    }
    const mins = coords.map((a) => Math.min(...a)),
      spans = coords.map((a, d) => Math.max(...a) - mins[d]);
    const size = Math.max(...spans);
    if (!size || Math.min(...spans) / size < 0.22 || end / size > 9) return null;
    return Array.from(
      { length: 64 },
      (_, i) => ((coords[i % 2][i >> 1] - mins[i % 2]) / spans[i % 2]) * 2 - 1
    );
  }
  // Optional per-save exemplar bank, bounded to four normalized strokes per class.
  function learn(samples, id, points) {
    const x = features(points);
    if (!x || !Number.isInteger(id) || !samples[id]) return false;
    samples[id].push(x.map((n) => Math.round(1000 * n) / 1000));
    if (samples[id].length > 4) samples[id].shift();
    return true;
  }
  function read(points, samples) {
    let input = features(points);
    if (!input) return { id: -1, confidence: 0 };
    if (samples) {
      const distance = samples.map((group) => {
        let error = Infinity;
        for (const sample of group) {
          let forward = 0,
            backward = 0;
          for (let i = 0; i < 64; i++) {
            forward += (input[i] - sample[i]) ** 2;
            backward += (input[i] - sample[62 - (i & ~1) + (i % 2)]) ** 2;
          }
          error = Math.min(error, forward / 64, backward / 64);
        }
        return error;
      });
      const id = distance.indexOf(Math.min(...distance));
      const runnerUp = Math.min(...distance.filter((_, i) => i !== id));
      if (distance[id] < 0.056 && distance[id] + 0.012 < runnerUp)
        return { id, personal: true, confidence: 1 - Math.sqrt(distance[id]) };
    }
    for (let l = 0; l < 2; l++) {
      const output = BrushWeights.bias[l].slice();
      for (let i = 0; i < input.length; i++) {
        const weights = BrushWeights.w[l][i];
        for (let j = 0; j < output.length; j++) output[j] += weights[j] * input[i];
      }
      input = l ? output : output.map((x) => Math.max(x, 0));
    }
    const best = Math.max(...input);
    const confidence = 1 / input.reduce((v, x) => v + Math.exp(x - best), 0);
    return { id: confidence >= 0.65 ? input.indexOf(best) : -1, confidence };
  }
  function inkSequence(id) {
    return Array.from(
      { length: 2 + Math.floor(id / 21) },
      (_, i) => (id * 5 + i * 3 + Math.floor(i / 2) + 5) % 6
    );
  }
  // Each graph is constructed from a distinct, uninterrupted Euler walk.
  const paths = [
    [0, 1, 2, 3, 4, 0, 2, 4, 1],
    [0, 2, 1, 3, 4, 5, 0, 3, 2, 5],
    [2, 0, 1, 3, 5, 4, 2, 3, 0, 5, 1],
    [0, 1, 2, 4, 6, 0, 3, 5, 2, 6, 1, 4],
    [1, 5, 0, 3, 4, 2, 6, 3, 1, 2, 0, 6, 5, 4],
    [0, 3, 5, 1, 2, 0, 6, 7, 1, 4, 7, 2, 5, 6, 4, 3],
  ];
  function thread(id) {
    const solution = paths[Math.floor(id / 10)],
      size = 1 + Math.max(...solution);
    const edges = solution.slice(1).map((v, i) => [solution[i], v]);
    const points = Array.from({ length: size }, (_, i) => {
      const a = (i * Math.PI * 2) / size + 0.15 * (id % 10) - Math.PI / 2;
      return [260 + 193 * Math.cos(a), 160 + 122 * Math.sin(a)];
    });
    const path = [];
    function join(v) {
      if (!Number.isInteger(v) || v < 0 || v >= size) return false;
      if (path.length) {
        const last = path.at(-1);
        if (!edges.some((e) => e.includes(last) && e.includes(v)) || v === last) return false;
        if (used(last, v)) return false;
      }
      path.push(v);
      return true;
    }
    function used(a, b) {
      return path.some(
        (v, i) => i > 0 && ((v === a && path[i - 1] === b) || (v === b && path[i - 1] === a))
      );
    }
    return { points, path, edges, used, join, won: () => path.length === edges.length + 1 };
  }
  function river(id) {
    const depth = Math.floor(id / 10),
      count = 9 + depth,
      spacing = 2.1 - depth * 0.096;
    const rows = Array.from({ length: count }, (_, i) => {
      const lane = (i * 2 + id + Math.floor(i / 3)) % 3;
      return {
        x: [110, 260, 410][lane],
        t: 2.3 + i * spacing,
        rocks: [110, 260, 410].filter(
          (_, k) => k !== lane && (depth >= 3 || k === (lane + 1 + (i % 2)) % 3)
        ),
      };
    });
    const boat = { rows, age: 0, x: 260, v: 0, lives: 3, lit: 0, next: 0, needed: count - 2 };
    function step(dt, dir) {
      boat.age += dt;
      boat.v += (dir * 295 - boat.v) * (1 - Math.exp(-dt * 10));
      boat.x = Math.max(
        55,
        Math.min(465, boat.x + dt * (boat.v + Math.sin(boat.age * 2.4 + id) * (12 + depth * 2)))
      );
      const row = rows[boat.next];
      if (row && boat.age >= row.t) {
        if (Math.abs(row.x - boat.x) < 43) {
          boat.lit++;
          row.saved = true;
        } else if (row.rocks.some((x) => Math.abs(boat.x - x) < 38)) {
          boat.lives--;
          row.hit = true;
        }
        boat.next++;
      }
      if (boat.lives <= 0 || boat.lit + count - boat.next < boat.needed) return -1;
      return boat.next === count ? 1 : 0;
    }
    return { boat, step };
  }
  return Object.freeze({
    classes,
    names,
    rules,
    grid,
    pathFor,
    read,
    learn,
    inkSequence,
    thread,
    river,
    paths,
  });
})();
