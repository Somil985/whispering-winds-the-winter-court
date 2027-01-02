// This file runs as a classic script after the actual production modules.
const abs = Math.abs,
  prefs = { armor: 1, coat: 0, scarf: true, hem: 1, beacon: false, map: true },
  quality = 1;
const checks = [];
function test(name, fn) {
  try {
    fn();
    checks.push({ name, ok: true });
  } catch (error) {
    checks.push({ name, ok: false, detail: error.message });
  }
}
function assert(value, why = 'Unexpected result') {
  if (!value) throw new Error(why);
}
function rejects(fn) {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  assert(threw, 'Invalid data was accepted');
}
const copy = (v) => JSON.parse(JSON.stringify(v));
const savedRecord = () => ({
  game: 'winds.court.v1',
  format: 1,
  progress: Journey.create().serialize({ ...prefs }, 1, [0, -6, 0, 0.13]),
});
test('Six provinces, sixty named crossings, all original dialogue', () => {
  assert(titles.length === 6 && new Set(titles.flat()).size === 60);
  assert(script.length === 6 && script.every((a) => a.length === 10 && a.every((s) => s.length > 10)));
  assert(Object.keys(outcomes).length === 3 && vows.length === 5);
});
const all = Array.from({ length: 60 }, (_, i) => i);
const alternatives = all.filter((id) => Rites.grid(routeTypes[Math.floor(id / 10)][id % 10]));
test('34 alternative routes cover exactly the old puzzle gates', () => {
  assert(alternatives.length === 34);
  const counts = new Set();
  for (const id of all) {
    const a = Rites.pathFor(id, routeTypes);
    if (alternatives.includes(id)) {
      assert(a >= 0 && a < 6, 'Missing route at ' + id);
      counts.add(a);
    } else assert(a === -1);
  }
  assert(counts.size === 6);
});
for (const id of alternatives) {
  const type = routeTypes[Math.floor(id / 10)][id % 10];
  for (let i = 0; i < 2; i++)
    test(titles[Math.floor(id / 10)][id % 10] + ' · wiki moves · round ' + (i + 1), () => {
      const board = makeBoard(type, id, i),
        original = board.b.slice();
      const moves = Walkthroughs[id][i];
      for (const n of moves) board.tap(n);
      if (board.submit) board.submit();
      assert(board.win(), 'The guide sequence did not solve this round');
      assert(original.join() === makeBoard(type, id, i).b.join(), 'Reset differs');
      let file = savedRecord();
      file.progress.state[id] = { round: i, b: board.b.slice() };
      if (board.log) file.progress.state[id].log = board.log;
      const sanitized = readProgress(copy(file));
      assert(sanitized.state[id].b.join() === board.b.join(), 'Save changed the board');
    });
}
boards.forEach((board, i) =>
  test('Stone garden ' + (i + 1) + ' · all moves', () => {
    let h = board.h,
      b = board.b,
      step;
    for (const k of GardenMoves[i]) {
      step = gardenStep(board, h, b, k);
      assert(step, 'Blocked movement');
      ({ h, b } = step);
    }
    assert(step.solved);
  })
);
for (const [i, path] of Rites.paths.entries())
  test('Silk of the sky · chart ' + (1 + i), () => {
    const net = Rites.thread(i * 10);
    assert(net.join(path[0]) && net.join(path[1]) && !net.join(path[0]));
    assert(path.slice(2).every((n) => net.join(n)));
    assert(net.won());
  });
for (const id of alternatives.filter((i) => Rites.pathFor(i, routeTypes) === 1))
  test('Lantern current · crossing ' + (id + 1), () => {
    for (let hz of [24, 60, 120]) {
      let { boat, step } = Rites.river(id),
        result = 0;
      for (let n = 0; n < hz * 40 && !result; n++) {
        const delta = boat.rows[boat.next].x - boat.x;
        result = step(1 / hz, Math.max(-1, Math.min(1, delta / 47)));
      }
      assert(result === 1 && boat.lit === boat.rows.length, 'Unreachable row at ' + hz + ' Hz');
    }
    let r = Rites.river(id),
      result = 0;
    for (let i = 0; i < 900 && !result; i++) result = r.step(0.05, -1);
    assert(result === -1, 'Missing every lantern should lose');
  });
for (let i = 0; i < 6; i++)
  test('Brush · ' + Rites.classes[i][0] + ' in both directions', () => {
    let path = BrushWeights.shapes[i].map(([x, y], k) => [
      18 + 124 * x + 2 * Math.sin(k),
      68 + 103 * y + Math.cos(k),
    ]);
    for (let p of [path, path.slice().reverse()]) assert(Rites.read(p).id === i);
  });
test('Rejects taps, dots and single lines', () => {
  for (let p of [
    [],
    [[1, 1]],
    [
      [2, 3],
      [2, 3],
      [2, 3],
    ],
    [
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    [
      [1, 1],
      [2, 2],
      [3, 3],
    ],
    [
      [1, 3],
      [2, 2],
      [3, 1],
    ],
  ])
    assert(Rites.read(p).id === -1);
});
for (let i = 0; i < 4; i++)
  test('Keeper learns ' + Opponent.answers[i] + ' and can unlearn it', () => {
    let bot = Opponent.create(),
      name = Opponent.answers[i],
      previous = -99;
    for (let n = 0; n < 15; n++) {
      const seen = bot.model.seen;
      const p = bot.choose('cut', true, 1, 'cut');
      if (p.switched) {
        assert(p.mode === Opponent.counters[i]);
        assert(n >= 3 && n - previous >= 3, 'Counter spam');
        previous = n;
      }
      bot.observe(name);
      assert(bot.model.seen === seen, 'Trained before commitment');
      bot.resolve(true);
      bot.resolve(true);
      assert(bot.model.seen === seen + 1);
    }
    assert(bot.model.changes > 0 && bot.forecast(true, 1, 'cut').guess === i);
    const next = (i + 1) % 4;
    for (let n = 0; n < 12; n++) {
      bot.choose('cut', true, 1, 'cut');
      bot.observe(Opponent.answers[next]);
      bot.resolve(true);
    }
    assert(bot.forecast(true, 1, 'cut').guess === next);
    const saved = Opponent.restore(copy(bot.model));
    assert(saved.seen === 27 && saved.weights.length === 44);
  });
test('An adapted move is fixed before the windup', () => {
  const p = Opponent.create(),
    choice = p.choose('charge', false, 1, 'cut');
  p.observe('dodge');
  p.observe('pressure');
  p.resolve(false);
  assert(choice.mode === 'charge' && p.model.counts[1] === 1);
});
test('Six different attacks with valid disks, gaps and delays', () => {
  const distinct = new Set();
  for (let i = 0; i < 6; i++)
    for (let phase = 1; phase <= 3; phase++) {
      const marks = Opponent.signature(i, phase, 2);
      assert(marks.length > 0 && marks.length <= 16);
      for (const m of marks)
        assert(Number.isFinite(m.x + m.z) && m.inner >= 0 && m.inner < m.r && m.delay >= 0);
      if (phase === 1) distinct.add(JSON.stringify(marks));
    }
  assert(distinct.size === 6);
});
test('Legacy format 1 migration and round trip', () => {
  let file = savedRecord();
  delete file.progress.extra;
  const s = Journey.create(readProgress(copy(file)));
  assert(s.extra.seal === -1 && s.extra.rivals[3].seen === 0);
  s.extra.seal = 3;
  s.extra.letters.push(2);
  s.extra.rivals[3].weights[0] = 0.48;
  s.clearPass(1, 'paths');
  s.decisions[0] = 1;
  file.progress = s.serialize(prefs, 1, [0, -6, 0, 0]);
  const t = Journey.create(readProgress(copy(file)));
  assert(
    t.extra.letters[0] === 2 &&
      t.extra.seal === 3 &&
      t.extra.rivals[3].weights[0] === 0.48 &&
      t.cleared.has(1) &&
      t.decisions[0] === 1
  );
});
test('Bad backups and malformed model values', () => {
  for (const [k, value] of [
    ['region', 6],
    ['end', 'snow'],
    ['pos', [0, 9, 0, 0]],
    ['state', { 1: { round: 2 } }],
    ['items', ['bad']],
  ]) {
    const file = savedRecord();
    file.progress[k] = value;
    rejects(() => readProgress(file));
  }
  const bad = savedRecord();
  bad.progress.extra = { seal: 40, letters: [0, 0, 80], rivals: [{ weights: [99, 'bad'], seen: -8 }] };
  const a = readProgress(bad).extra;
  assert(
    a.seal === -1 && a.letters.length === 1 && a.rivals[0].weights[0] === 0 && a.rivals[0].seen === 0
  );
});
test('A route can advance a gate only once', () => {
  let a = Journey.create();
  assert(a.clearPass(1, 'paths'));
  assert(!a.clearPass(1, 'boards'));
  assert(a.extra.paths.length === 1 && !a.extra.boards.length && !a.clearPass(60));
  a.clearPass(9);
  assert(!a.unlocked(1));
  a.decisions[0] = 0;
  assert(a.unlocked(1));
});
test('All endings and exact thresholds', () => {
  const a = Journey.create();
  assert(a.endings().join() === 'ash,ice');
  for (let i = 0; i < 18; i++) a.collected.add('cache' + i);
  a.extra.letters = [0, 1, 2, 3, 4, 5];
  assert(a.endings().length === 2);
  a.collected.add('cache18');
  assert(a.endings().includes('dawn'));
  a.reset();
  a.decisions[1] = a.decisions[2] = 0;
  assert(a.endings().length === 2);
  a.decisions[3] = 0;
  assert(a.endings().includes('dawn'));
});
test('Independent sessions, reset and isolation', () => {
  const a = Journey.create(),
    b = Journey.create();
  a.clearPass(0);
  a.extra.seal = 2;
  a.extra.rivals[1].weights[4] = 2;
  assert(!b.cleared.size && b.extra.seal === -1 && b.extra.rivals[1].weights[4] === 0);
  a.reset();
  assert(a.extra.seal === -1 && !a.cleared.size && a.extra.rivals[1].weights[4] === 0);
});
test('Sixfold oath · health and boons survive all five intermissions', () => {
  const run = Oath.create();
  for (const [i, choice] of [1, 4, 5, 3, 0].entries()) {
    assert(run.settle(true, 60, 10));
    assert(!run.settle(true, 100, 0));
    assert(run.view().wins === i + 1 && run.view().life === 60);
    assert(!run.choose(8) && run.choose(choice) && !run.choose(choice));
  }
  const stats = run.view();
  assert(
    stats.power === 1.15 &&
      stats.maxLife === 120 &&
      stats.life === 100 &&
      stats.heal === 8 &&
      stats.resolve === 40
  );
  assert(run.settle(true, 10, 20) && run.view().phase === 'won' && run.view().seconds === 70);
  assert(!run.settle(true, 10, 20) && !run.choose(1));
});
test('Sixfold oath · a loss ends a run, no free revive', () => {
  const run = Oath.create();
  run.settle(true, 100, 1);
  assert(!run.choose(0) && run.choose(3));
  run.settle(false, 0, 1);
  assert(run.view().phase === 'lost' && !run.choose(0) && !run.settle(true, 1, 5));
  assert(Oath.create().view().wins === 0);
});
test('Duel record explains the last adaptation and rejects invalid move names', () => {
  const bot = Opponent.create();
  for (let i = 0; i < 9; i++) {
    bot.choose('cut', true, 1, 'cut');
    bot.observe('parry');
    bot.resolve(true);
  }
  const event = Opponent.restore(copy(bot.model)).lastChange;
  assert(
    event.expected === 'parry' && event.mode === 'feint' && event.base === 'cut' && event.percent >= 48
  );
  event.mode = 'unknown';
  assert(!Opponent.restore({ lastChange: event }).lastChange);
});
test('Brush ignores sample rate and rejects oversized scribbles', () => {
  for (let j = 0; j < 6; j++) {
    const shape = BrushWeights.shapes[j],
      dense = [shape[0]];
    for (let i = 1; i < shape.length; i++)
      for (let s = 1; s <= 16; s++) {
        dense.push(shape[i].map((v, k) => shape[i - 1][k] + ((v - shape[i - 1][k]) * s) / 16));
      }
    assert(Rites.read(dense).id === j);
  }
  assert(Rites.read(Array.from({ length: 80 }, (_, i) => [i % 2, i % 3])).id === -1);
});
test('Letter tracking survives the same save format as side activities', () => {
  const f = savedRecord();
  f.progress.destination = { r: 0, j: 0, k: 'letter' };
  assert(readProgress(copy(f)).destination.k === 'letter');
  f.progress.destination.r = 2;
  assert(!readProgress(copy(f)).destination);
});
test('A practice session may update only its best score', () => {
  const data = new Map(),
    storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  let practice = false;
  const slots = StorageSlots.create(
    () => storage,
    () => practice
  );
  assert(!slots.campaign() && slots.options(prefs, 1, null) && slots.display().q === 1);
  const old = savedRecord().progress;
  delete old.extra;
  assert(slots.save(old) && slots.campaign().region === 0);
  const str = data.get(StorageSlots.key);
  practice = true;
  assert(!slots.save({}) && !slots.options(prefs, 2, old) && data.get(StorageSlots.key) === str);
  assert(slots.beat(3) && !slots.beat(1) && !slots.beat(7) && slots.record() === 3);
  assert(data.get(StorageSlots.key) === str);
});
test('Storage failures do not throw or fake success', () => {
  const slots = StorageSlots.create(() => {
    throw Error('Storage blocked');
  });
  assert(
    !slots.campaign() &&
      !slots.save({}) &&
      !slots.options({}, 1) &&
      slots.record() === 0 &&
      !slots.beat(1)
  );
  const broken = StorageSlots.create(() => ({ getItem: () => '{' }));
  assert(!broken.campaign() && !broken.display());
});
test('Invalid graphics and wardrobe preferences fall back to defaults', () => {
  const safe = StorageSlots.displayPrefs(
    { volume: 0.5, distance: 5, coat: 1, bloom: true, scale: 0.9 },
    { volume: 20, coat: 0.25, distance: 'x', evil: 2, bloom: false, scale: 0.75 }
  );
  assert(
    safe.volume === 0.5 &&
      safe.distance === 5 &&
      safe.coat === 1 &&
      !safe.bloom &&
      safe.scale === 0.75 &&
      !('evil' in safe)
  );
});
for (const via of ['paths', 'boards', 'mixed'])
  test('Campaign progression with reload at each gate · ' + via, () => {
    let state = Journey.create();
    const played = { boards: 0, paths: 0 };
    for (let id = 0; id < 60; id++) {
      const r = Math.floor(id / 10),
        j = id % 10;
      assert(state.unlocked(r));
      state.region = r;
      const type = routeTypes[r][j];
      const activity = Rites.grid(type)
        ? via === 'mixed'
          ? id % 2
            ? 'boards'
            : 'paths'
          : via
        : undefined;
      if (activity) played[activity]++;
      assert(state.clearPass(id, activity));
      if (j === 9 && r < 5) {
        assert(!state.unlocked(r + 1));
        state.decisions[r] = r % 2;
      }
      const backup = savedRecord();
      backup.progress = state.serialize(prefs, 1, [0, -160 * j - 126, 0, 0.13]);
      state = Journey.create(readProgress(copy(backup)));
      assert(
        state.cleared.size === id + 1 &&
          state.extra.paths.length === played.paths &&
          state.extra.boards.length === played.boards
      );
    }
    assert(
      played.paths + played.boards === 34 &&
        state.endings().length === 3 &&
        Object.keys(state.decisions).length === 5
    );
  });
// Open province and field activity regressions. These run without WebGL or timers.
for (let r = 0; r < 6; r++) {
  const w = Frontier.world(r),
    label = provinces[r] + ' · ';
  test(label + 'connected road network with loops', () => {
    const reached = new Set([w.spawn]);
    for (let i = 0; i < w.nodes.length; i++)
      for (const { a, b } of w.links) {
        if (reached.has(a) || reached.has(b)) {
          reached.add(a);
          reached.add(b);
        }
      }
    assert(w.seals.length === 10 && w.nodes.length === 39);
    assert(w.nodes.every((p) => reached.has(p) || ['cache', 'letter', 'myth'].includes(p.k)));
    assert(w.links.filter((l) => l.main).length > 12);
    assert(new Set(w.nodes.map((p) => p.key)).size === 39);
  });
  test(label + 'all landmarks accessible inside borders', () => {
    for (const p of w.nodes) {
      assert(Math.abs(p.x) < 282 && Math.abs(p.z) < 282 && Number.isFinite(w.height(p.x, p.z)));
      assert(w.near(p.x, p.z, w.nodes) === p);
      for (const q of w.nodes) if (q !== p) assert(Frontier.dist2(p.x, p.z, q) > 9 ** 2);
    }
    assert(Math.abs(w.height(w.lake.x, w.lake.z) - w.water) < 0.01);
  });
  test(label + 'slalom gates follow the terrain and end at the right seal', () => {
    for (const p of w.seals) {
      const lane = w.lanes[p.j];
      assert(Frontier.dist2(p.x, p.z, lane(126)) < 0.01);
      let prev = lane(14);
      for (let i = 27; i < 126; i += 16) {
        const q = lane(i);
        assert(Number.isFinite(w.height(q.x, q.z)) && Frontier.dist2(q.x, q.z, prev) > 20);
        prev = q;
      }
    }
  });
  test(label + 'keeper requires all nine memories, in any order', () => {
    const s = Journey.create();
    let n = 0;
    for (const i of [7, 4, 2, 5, 1, 8, 3, 6, 0]) {
      assert(s.clearPass(r * 10 + i));
      assert(!s.clearPass(r * 10 + i));
      assert(Frontier.beforeBoss(s.cleared, r) === ++n);
    }
    assert(Frontier.beforeBoss(s.cleared, (r + 1) % 6) === 0);
  });
  test(label + 'archery wind correction, one arrow at a time and misses', () => {
    for (const success of [true, false]) {
      const a = WildRules.range(r),
        s = a.s;
      let result = 0;
      for (let n = 0; n < 10 && !result; n++) {
        const [x, y] = a.target(s.age + 0.51);
        assert(a.release(success ? x - s.wind : 25, success ? y : 280));
        assert(!a.release(x, y));
        for (let k = 0; k < 32 && !result; k++) result = a.tick(1 / 60);
      }
      assert(result === (success ? 1 : -1));
    }
  });
  test(label + 'ice fishing requires active control at three frame rates', () => {
    for (const hz of [24, 60, 120]) {
      for (const active of [true, false]) {
        const a = WildRules.lake(r),
          s = a.s;
        let code = 0;
        for (let k = 0; k < 31 * hz && !code; k++)
          code = a.tick(1 / hz, active && s.line + s.v * 0.12 > s.fish);
        assert(code === (active ? 1 : -1));
      }
    }
  });
  test(label + 'rookery race rejects walking, skipped hoops and timeouts', () => {
    const a = WildRules.flight(w);
    const end = a.pts.at(-1),
      first = a.pts[0];
    assert(a.tick(end.x, end.z, 0.01, true) === 0 && a.next === 0);
    a.tick(first.x, first.z, 0.1, false);
    assert(!a.next);
    for (const [i, p] of a.pts.entries()) assert(a.tick(p.x, p.z, 1, true) === (i === 8 ? 1 : 0));
    assert(WildRules.flight(w).tick(first.x, first.z, 150, true) === -1);
  });
  test(label + 'adaptive responses explore and learn only from completed opportunities', () => {
    const ai = Opponent.create(),
      seen = new Set();
    assert(!ai.reward(1));
    for (let n = 0; n < 40; n++) {
      const chosen = ai.choose('cut', true, 2, 'cut', r);
      if (chosen.switched) {
        seen.add(chosen.mode);
        assert(ai.reward(chosen.mode === 'sweep' ? 1 : -1));
        assert(!ai.reward(1));
      }
      ai.observe('parry');
      ai.resolve(true);
    }
    assert(seen.size === 3 && ai.model.scores[2].n > ai.model.scores[0].n);
    const save = Opponent.restore(copy(ai.model));
    assert(save.scores[2].n === ai.model.scores[2].n);
  });
}
test('Travel style and world-space coordinates round trip through backups', () => {
  const t = savedRecord(),
    d = t.progress;
  d.pos = [-225, 232, 0.14, 0.13];
  rejects(() => readProgress(t));
  d.extra.front.open = true;
  d.extra.front.known = [1, 1, 2, 244];
  d.extra.front.pin = 3;
  d.extra.front.best[3] = 24;
  const f = readProgress(t).extra.front;
  assert(f.open && f.known.length === 2 && f.pin === 3 && f.best[3] === 24);
  d.pos[0] = 890;
  rejects(() => readProgress(t));
  delete d.extra.front;
  d.pos = [0, -130, 0.14, 0];
  assert(!readProgress(t).extra.front.open);
});
test('Amber can only be spent once on each item and only when affordable', () => {
  const f = Frontier.create();
  assert(!Frontier.craft(f, 1));
  for (let i = 0; i < 25; i++) {
    assert(Frontier.award(f, i));
    assert(!Frontier.award(f, i));
  }
  for (let i = 0; i < 6; i++) {
    assert(Frontier.craft(f, i));
    assert(!Frontier.craft(f, i));
  }
  assert(Frontier.balance(f) === 4);
  f.rescue.push(1);
  assert(Frontier.balance(Frontier.create(f)) === 6);
});
test('Invalid counters, example sizes, pins and feedback are discarded', () => {
  const f = Frontier.create({ samples: [[[], Array(64).fill(NaN)]], pin: 241 });
  assert(!f.samples[0].length && f.pin === null);
  const m = Opponent.restore({
    scores: [
      { n: -3, sum: 2 },
      { n: 3, sum: 300 },
    ],
  });
  assert(!m.scores[0].n && !m.scores[1].sum);
});
for (const [id, shape] of BrushWeights.shapes.entries()) {
  test('Ink · ' + Rites.classes[id][0] + ' custom examples survive scaling, reversal and save', () => {
    const f = Frontier.create();
    for (let i = 0; i < 8; i++) assert(Rites.learn(f.samples, id, shape));
    const bank = Frontier.create(f).samples;
    assert(
      bank[id].length === 4 &&
        !Rites.learn(bank, id, [
          [0, 1],
          [0, 2],
        ])
    );
    const p = Rites.read(shape.map(([x, y]) => [13 + x * 202, 52 + y * 153]).reverse(), bank);
    assert(p.personal && p.id === id);
  });
}

for (const [i, t] of Legends.tales.entries()) {
  test('Wild tale · ' + t[0] + ' · solvable from a sequence of inputs', () => {
    const a = Legends.create(i, 62),
      s = a.s;
    for (let n = 0; n < 4500 && !s.win; n++) {
      let x = 0,
        z = 0,
        yaw = 0;
      if (i === 0) {
        const p = s.objects.find((q) => !q.done),
          r = Math.hypot(p.x, p.z);
        x = p.x * (1 + 1.4 / r);
        z = p.z * (1 + 1.4 / r);
      } else if (i === 1) {
        if (Math.abs(s.objects[0].x) < 0.61 && s.objects[0].z < 0) a.strike(0, 0, false);
      } else if (i === 2) {
        z = s.lastZ - (s.phase === 0 ? 0.072 : 0);
      } else if (i === 3) {
        if (s.heat > 0.4) x = 4;
        else a.strike(x, z, [false, true, true, false, true][s.step]);
      } else if (i === 4) {
        if (s.t >= 5) {
          const q = s.objects.find(
            (q, k) => !q.done && k !== s.pick && (s.pick < 0 || q.tone === s.objects[s.pick].tone)
          );
          x = q.x;
          z = q.z;
        }
      } else {
        const p = s.objects[s.step];
        yaw = Math.atan2(p.x, -p.z);
      }
      a.tick(1 / 60, x, z, yaw);
    }
    assert(s.win === 1);
    const f = Frontier.create();
    assert(Frontier.award(f, 40 * i + 38));
    f.dye = i;
    assert(Frontier.create(f).dye === i && !Frontier.award(f, 40 * i + 38));
  });
  test(t[0] + ' · inactivity cannot complete the task', () => {
    const a = Legends.create(i, 6);
    for (let n = 0; n <= a.s.limit * 25 + 1 && !a.s.win; n++) a.tick(0.04, 0, 0, 0);
    assert(a.s.win === -1 && Frontier.create({ dye: i }).dye === -1);
  });
}

const failed = checks.filter((x) => !x.ok);
if (typeof document !== 'undefined') {
  const text = (tag, label, ok) => {
    const n = document.createElement(tag);
    n.textContent = label;
    n.className = ok ? 'pass' : 'fail';
    document.body.append(n);
  };
  text('h2', checks.length - failed.length + ' / ' + checks.length + ' passed', !failed.length);
  for (const row of [...failed, ...checks.filter((x) => x.ok)])
    text(
      'div',
      (row.ok ? 'PASS   ' : 'FAIL   ') + row.name + (row.detail ? '  •  ' + row.detail : ''),
      row.ok
    );
}
if (typeof console !== 'undefined') console.log(JSON.stringify({ total: checks.length, failed }));
if (failed.length) throw new Error(failed.length + ' checks failed');
