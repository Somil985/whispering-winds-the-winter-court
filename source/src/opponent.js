// Four-class softmax regression. One training sample per resolved windup.
// Neither the forecast nor the selected attack sees inputs during this windup.
const Opponent = (() => {
  const answers = ['parry', 'dodge', 'pressure', 'distance'];
  const counters = ['feint', 'wash', 'flurry', 'charge'];
  // Three candidate counters for each forecast. Credit is measured after the response window.
  const choices = [
    ['feint', 'fall', 'sweep'],
    ['wash', 'fork', 'frost'],
    ['flurry', 'cage', 'sweep'],
    ['charge', 'frost', 'fall'],
  ];
  const calls = [
    'You wait for the steel. Then wait a little longer.',
    'You keep giving ground. The tide will take it.',
    'You always reach for another cut.',
    'That distance will not save you.',
  ];
  const features = 11,
    bound = (n, cap = 1000000) => (Number.isInteger(n) && n >= 0 && n <= cap ? n : 0);
  function restore(record = {}) {
    const weights = Array.from({ length: features * 4 }, (_, i) => {
      const n = record?.weights?.[i];
      return Number.isFinite(n) && Math.abs(n) <= 3 ? n : 0;
    });
    const lastChange = record?.lastChange;
    const valid =
      lastChange &&
      answers.includes(lastChange.expected) &&
      ['cut', 'flurry', 'sweep', 'wash', 'charge', 'feint', 'frost'].includes(lastChange.base) &&
      choices.flat().includes(lastChange.mode) &&
      Number.isInteger(lastChange.percent) &&
      lastChange.percent >= 0 &&
      lastChange.percent <= 100;
    return {
      lastChange: valid
        ? {
            expected: lastChange.expected,
            base: lastChange.base,
            mode: lastChange.mode,
            percent: lastChange.percent,
          }
        : null,
      scores: Array.from({ length: 12 }, (_, i) => {
        const n = bound(record?.scores?.[i]?.n),
          sum = record?.scores?.[i]?.sum;
        return { n, sum: n && Number.isFinite(sum) && Math.abs(sum) <= n ? sum : 0 };
      }),
      weights,
      seen: bound(record?.seen),
      right: bound(record?.right, bound(record?.seen)),
      changes: bound(record?.changes),
      counts: answers.map((_, i) => bound(record?.counts?.[i])),
    };
  }
  function create(record) {
    const model = restore(record);
    let last = -1,
      pending = null,
      cooldown = 0,
      latest = null;
    function forecast(near, phase, prev) {
      const x = [
        1,
        +near,
        +!near,
        +(phase === 1),
        +(phase > 1),
        +(prev === 'charge'),
        +(prev === 'flurry'),
        ...answers.map((_, i) => +(i === last)),
      ];
      const scores = answers.map((_, i) => x.reduce((s, v, k) => s + v * model.weights[4 * k + i], 0));
      const ex = scores.map((s) => Math.exp(s - Math.max(...scores)));
      const probs = ex.map((v) => v / ex.reduce((a, b) => a + b, 0));
      const confidence = Math.max(...probs);
      return { x, probs, guess: probs.indexOf(confidence), confidence };
    }
    let opportunity = -1;
    function reward(value) {
      if (opportunity < 0 || !Number.isFinite(value)) return false;
      const entry = model.scores[opportunity];
      opportunity = -1;
      entry.n++;
      entry.sum += Math.min(1, Math.max(-1, value));
      return true;
    }
    function pick(g, near, style, base, prev) {
      const total = model.scores.slice(3 * g, 3 * g + 3).reduce((x, v) => x + v.n, 0);
      let best = -Infinity,
        idx = -1;
      choices[g].forEach((move, j) => {
        if (move === base || (!near && ['sweep', 'flurry', 'feint', 'wash'].includes(move))) return;
        const { sum, n } = model.scores[3 * g + j];
        // Upper confidence bound encourages experiments even after early successes.
        const value =
          (n ? sum / n + 0.78 * Math.sqrt(Math.log(total + 1) / n) : 3) +
          (style % 3 === j ? 0.09 : 0) -
          (move === prev ? 0.17 : 0);
        if (value > best) {
          idx = j;
          best = value;
        }
      });
      return idx;
    }
    function choose(base, near, phase, prev, style) {
      const p = forecast(near, phase, prev);
      const idx = Number.isInteger(style) ? pick(p.guess, near, style, base, prev) : -1;
      const next =
        idx >= 0
          ? choices[p.guess][idx]
          : Number.isInteger(style)
            ? base
            : near
              ? counters[p.guess]
              : p.guess === 1
                ? 'frost'
                : 'charge';
      opportunity = -1;
      const switched = model.seen >= 3 && p.confidence >= 0.48 && cooldown <= 0 && next !== base;
      if (switched) {
        if (idx >= 0) opportunity = p.guess * 3 + idx;
        model.lastChange = {
          expected: answers[p.guess],
          base,
          mode: next,
          percent: Math.round(p.confidence * 100),
        };
        model.changes++;
        cooldown = 2;
      } else cooldown--;
      pending = { ...p, choice: null };
      latest = {
        guess: p.guess,
        confidence: p.confidence,
        switched,
        base,
        mode: switched ? next : base,
      };
      return latest;
    }
    function observe(label) {
      if (!pending) return;
      const i = answers.indexOf(label);
      // A defense overrides an earlier attack. A later attack cannot erase it.
      if (i >= 0 && (pending.choice === null || i < 2)) pending.choice = i;
    }
    function resolve(near) {
      if (!pending) return;
      const { choice, x, guess, probs } = pending;
      pending = null;
      // Count explicit reactions, or retreat. Ignore idle players at close range.
      if (choice === null && near) return;
      const y = choice ?? 3;
      for (let k = 0; k < x.length; k++)
        for (let i = 0; i < 4; i++) {
          const j = k * 4 + i;
          const next = 0.988 * model.weights[j] + 0.21 * x[k] * ((i === y ? 1 : 0) - probs[i]);
          model.weights[j] = Math.max(-3, Math.min(3, next));
        }
      if (model.seen > 0 && y === guess) model.right++;
      model.counts[y]++;
      model.seen++;
      last = y;
    }
    return {
      choose,
      reward,
      observe,
      resolve,
      forecast,
      model,
      get latest() {
        return latest;
      },
    };
  }
  const names = [
    'Split the weir',
    'Undertow',
    'The harvest',
    'Kiln doors',
    'Antler crown',
    'The last toll',
  ];
  // All offsets describe the visible damage zones. No hidden hit volumes.
  function signature(region, phase, turn) {
    const zones = [];
    const disk = (x, z, r, delay, inner = 0) => zones.push({ x, z, r, delay, inner });
    if (region === 0) {
      for (let i = -3; i <= 3; i++) disk(i * 1.95, 0, 1.32, 0.05 * (i + 3));
      if (phase > 1) for (let i = -2; i <= 2; i++) disk(0, i * 2, 1.24, 0.76);
    } else if (region === 1) {
      disk(0, 0, 6.3, 0, 2.16);
      disk(0, 0, 2.6, 0.95);
      if (phase === 3) disk(0, 0, 6.1, 1.9, 2.23);
    } else if (region === 2) {
      for (let i = 0; i < 6 + phase; i++) {
        let a = i * 0.82 + turn;
        disk(3.2 * Math.sin(a), 3.2 * Math.cos(a), 1.8, 0.22 * i);
      }
      disk(0, 0, 2.05, 0.84);
    } else if (region === 3) {
      for (let side of [-1, 1]) for (let i = -2; i <= 2; i++) disk(side * 2.8, i * 2.1, 1.67, 0);
      for (let i = -2; i <= 2; i++) disk(0, i * 2, 1.46, 0.97);
    } else if (region === 4) {
      disk(0, 0, 1.65, 0);
      for (let j = 1; j <= 3; j++) for (let x of [-1, 1]) disk(x * j * 1.4, -j * 1.49, 1.5, 0.19 * j);
      disk(0, 0, 5.57, 1.14, 3.02);
    } else {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + turn;
        disk(4.12 * Math.sin(a), 4.12 * Math.cos(a), 1.71, (i % 2) * 0.5);
      }
      disk(0, 0, 2.5, 0.98);
      if (phase > 1) disk(0, 0, 6, 1.91, 2.4);
    }
    return zones;
  }
  return Object.freeze({ answers, counters, choices, calls, restore, create, signature, names });
})();
