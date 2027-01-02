let board = null;
function puzzle(j, reset = false) {
  let id = gateID(j),
    type = routeTypes[journey.region][j],
    data = (journey.state[id] ??= { round: 0 }),
    s = (board = makeBoard(type, id, data.round));
  if (reset) {
    delete data.b;
    delete data.log;
  }
  if (data.b) {
    s.b.splice(0, s.b.length, ...data.b);
    if (s.log) s.log = data.log || [];
  }
  let n = s.n;
  page(
    stageName(j) + '  /  ' + (data.round + 1) + ' of 2',
    s.title,
    '<p class="rules">' + s.rules + '</p><div id="matrix"></div><div id="attempts"></div>',
    [
      ...(s.submit
        ? [
            [
              'Test seal',
              () => {
                s.submit();
                turnBoard(true);
              },
            ],
          ]
        : []),
      ['Reset board', () => puzzle(j, true)],
      ['Leave', close],
    ]
  );
  function turnBoard(check) {
    data.b = s.b.slice();
    if (s.log) {
      if (s.log.length > 40) s.log.shift();
      data.log = s.log;
    }
    storeState();
    if (check && s.win()) {
      ring(1);
      delete data.b;
      delete data.log;
      data.round++;
      if (data.round === 2) {
        delete journey.state[id];
        close();
        if (journey.cleared.has(id)) {
          if (!journey.extra.boards.includes(id)) journey.extra.boards.push(id);
          storeState();
          toast('Both boards cleared');
        } else complete(j, 'boards');
      } else puzzle(j);
      return;
    }
    let m = $('matrix');
    m.replaceChildren();
    m.style.setProperty('--n', n);
    m.style.gridTemplateColumns =
      (s.left ? 'auto ' : '') + 'repeat(' + n + ',1fr)' + (s.right ? ' auto' : '');
    function edge(v, vertical = false) {
      let t = document.createElement('span');
      t.innerText = vertical ? String(v).replaceAll(' ', '\n') : v;
      m.append(t);
    }
    if (s.top) {
      edge('');
      s.top.forEach((v) => edge(v, true));
      if (s.right) edge('');
    }
    s.b.forEach((v, i) => {
      let r = Math.floor(i / n);
      if (!(i % n) && s.left) edge(s.left[r]);
      let a = document.createElement('button');
      a.innerHTML = s.html(i);
      a.className = s.fixed?.includes(i)
        ? 'fixed'
        : type === 'N' && v === 1
          ? 'ink'
          : type === 'O'
            ? 'pipe'
            : '';
      a.onclick = () => {
        s.tap(i);
        tone(375 + i * 8, 0.095, 0.032);
        turnBoard(!s.submit);
      };
      m.append(a);
      if (i % n === n - 1 && s.right) edge(s.right[r]);
    });
    if (s.bottom) {
      edge('');
      s.bottom.forEach((v) => edge(v));
    }
    if (s.log)
      $('attempts').innerHTML = s.log
        .slice()
        .reverse()
        .map(([a, b, c]) => '<div>' + a + ' &nbsp; <b>◆ ' + b + '</b> &nbsp; ◇ ' + c + '</div>')
        .join('');
  }
  turnBoard(false);
}
// Physical trials use the same attack volumes and aim as live duels.
let trial = null;
const targets = Array.from({ length: 7 }, () => {
  let g = group(scene),
    v = mesh(g, prism, ice, 0, 1.01, 0);
  v.scale.set(0.27, 1.41, 0.27);
  let m = mesh(g, ringG, hot, 0, 1.3, 0);
  m.scale.setScalar(0.65);
  g.visible = false;
  return g;
});
function stopTrial() {
  Myths.reset();
  Hunts.reset();
  Field.reset();
  trial = null;
  for (let v of targets) {
    v.children[0].material = ice;
    v.children[1].material = hot;
    v.rotation.set(0, 0, 0);
    v.scale.setScalar(1);
  }
  targets.forEach((t) => (t.visible = false));
  $('trial').hidden = true;
}
function startTrial(j) {
  let t = routeTypes[journey.region][j],
    memory = t === 'I';
  page(
    stageName(j),
    memory ? 'The bell choir' : 'Reed harvest',
    '<p>' +
      (memory
        ? 'Watch the chimes. Cut them in the same order. Three phrases.'
        : 'Cut every moving crystal before the last bell. Three rounds.') +
      '</p>',
    [
      [
        'Begin',
        () => {
          close();
          clean();
          trial = { j, memory, round: 0 };
          startRound();
        },
      ],
      ['Leave', close],
    ]
  );
}
function startRound() {
  let a = trial,
    p = place(a.j);
  a.p = p;
  a.age = 0;
  a.note = -1;
  a.seq = [];
  a.step = 0;
  a.count = a.memory ? 5 : 5 + a.round;
  for (let i = 0; i < 4 + a.round + Math.floor(journey.region / 2); i++) a.seq.push(Math.floor(r(0, 5)));
  targets.forEach((g, i) => {
    g.visible = i < a.count;
    g.children[1].material = hot;
  });
  $('trial').hidden = false;
  hero.position.copy(p);
  hero.position.z += a.memory ? 6.2 : 1;
  yaw = 0;
  tilt = 0.31;
  // Aim and render at this round's targets even before the next physics step.
  trialTick(0);
}
function trialTick(dt) {
  if (trial.myth) return Myths.tick(dt);
  if (trial.flight) return Hunts.tick(dt);
  if (trial.field) {
    Field.tick(dt);
    return;
  }
  if (trial.side) {
    sideTick(dt);
    return;
  }
  let a = trial;
  a.age += dt;
  if (hero.position.distanceTo(a.p) > 21) {
    stopTrial();
    return;
  }
  let i = Math.floor((a.age - 0.7) / 0.83),
    showing = a.memory && i < a.seq.length;
  $('trial').textContent =
    a.round +
    1 +
    ' / 3     ' +
    (a.memory ? (showing ? '♪' : '◆ '.repeat(a.step)) : Math.ceil(16 - a.age) + ' s');
  for (let [k, v] of targets.entries()) {
    if (!v.visible) continue;
    let angle = (k * TAU) / a.count + a.age * 0.29,
      rad = 4 + 0.83 * cos(2 * angle + a.age);
    let x = a.p.x + (a.memory ? (k - 2) * 2.16 : sin(angle) * rad),
      z = a.p.z + (a.memory ? -1.4 + abs(k - 2) * 0.41 : cos(angle) * rad);
    v.position.set(x, floor(x, z), z);
    let lit = showing && k === a.seq[i] && wrap(a.age - 0.7, 0.83) < 0.54;
    v.children[1].material = lit ? cold : hot;
    v.scale.setScalar(lit ? 1.4 : 1);
    if (lit && a.note !== i) {
      ringNote(k);
      a.note = i;
    }
  }
  if (!a.memory && a.age > 16) trialFail();
}
function ringNote(i) {
  tone(340 * pow(1.18, i), 0.81, 0.12);
}
function trialFail() {
  let j = trial.j;
  stopTrial();
  startTrial(j);
}
function fieldCut(h, dir, m) {
  if (trial?.myth) return Myths.strike(m);
  if (trial?.flight) return;
  if (!trial) return;
  let a = trial;
  if (a.field) {
    Field.strike(m);
    return;
  }
  if (a.side) {
    sideStrike(m);
    return;
  }
  if (a.memory && a.age < 0.7 + 0.83 * a.seq.length) return;
  let k = targets
    .map((v, i) => [v, i, v.position.clone().sub(h).setY(0)])
    .filter(([v, i, d]) => v.visible && d.length() < 2.72 && d.clone().normalize().dot(dir) > 0.27)
    .sort((x, y) => x[2].length() - y[2].length())[0]?.[1];
  if (k === undefined) return;
  let v = targets[k];
  ringNote(k);
  burst(v.position, 18, 0x81dfff, 2);
  if (a.memory && k !== a.seq[a.step]) {
    trialFail();
    return;
  }
  if (!a.memory) v.visible = false;
  if (++a.step === (a.memory ? a.seq.length : a.count)) {
    if (++a.round === 3) {
      stopTrial();
      complete(a.j);
    } else {
      a.note = -1;
      startRound();
    }
  }
}
const tasks = {
  1: ['Catch the embers', 'Run through all seven moving embers before they vanish.'],
  3: ['The bell guard', 'Deflect five falling bells before they reach the ground.'],
  5: ['The trial of air', 'Touch five suspended shards while airborne.'],
  7: ['A quiet blade', 'Stand in the circle. Make a single cut when the seal turns blue. Three draws.'],
  9: [
    'Broken constellations',
    'Cut the blue shards with light attacks and the gold shards with heavy attacks.',
  ],
};
function offerTrial(j) {
  let [name, text] = tasks[j];
  page(stageName(j), name, '<p>' + text + '</p>', [
    [
      'Accept',
      () => {
        close();
        clean();
        let p = sidePlace(j);
        trial = { j, side: true, p, age: 0, score: 0, cycle: r(1.4, 3.4), last: 0, seen: -1 };
        hero.position.copy(p);
        yaw = 0;
        tilt = 0.34;
        targets.forEach((v, k) => {
          v.visible = j === 3 || j === 7 ? !k : true;
          v.children[1].material = k % 2 ? hot : cold;
        });
        $('trial').hidden = false;
      },
    ],
    ['Leave', close],
  ]);
}
function trialEnd(win) {
  let j = trial.j;
  stopTrial();
  if (win) {
    ring(2);
    side(j, true);
  } else offerTrial(j);
}
function countTrial(i, n) {
  if (i >= 0) {
    let v = targets[i];
    v.visible = false;
    burst(v.position, 19, 0xffc77e, 1.68);
  }
  ringNote(trial.score++);
  if (trial.score === n) trialEnd(true);
}
function sideTick(dt) {
  let a = trial,
    h = hero.position,
    j = a.j;
  a.age += dt;
  if (dist(h.x, h.z, a.p) > 16) {
    stopTrial();
    return;
  }
  let t = a.age;
  $('trial').textContent =
    tasks[j][0] + '   ·   ' + a.score + (j !== 7 && j !== 3 ? '   /   ' + Math.ceil(35 - t) + ' s' : '');
  if (j !== 7 && j !== 3 && t > 35) {
    trialEnd(false);
    return;
  }
  for (let [i, v] of targets.entries()) {
    if (!v.visible) continue;
    let angle = (i * TAU) / 7 + (j === 1 ? t * 0.53 : 0),
      d = j === 7 ? 1.9 : j === 3 ? 1.3 : 4 + 1.41 * sin(t * 1.6 + i);
    if (j === 5 || j === 9) d = 4.64;
    let x = a.p.x + sin(angle) * d,
      z = a.p.z - cos(angle) * d;
    v.position.set(x, floor(x, z), z);
    if (j === 1 || j === 5) {
      v.scale.setScalar(0.4);
      v.position.y += j === 5 ? 1.32 : 0.32;
      if (dist(h.x, h.z, v) < 1.1 && (j === 1 || air > 0.46)) {
        countTrial(i, j === 5 ? 5 : 7);
        if (!trial) return;
      }
    } else if (j === 3) {
      let cycle = 1.6 - 0.067 * journey.region,
        k = Math.floor(t / cycle),
        s = t / cycle - k;
      v.position.y += 6.4 - 7 * s;
      v.children[1].material = s > 0.78 ? cold : hot;
      if (s > 0.886 && k !== a.seen) {
        a.seen = k;
        if (guard <= 0 || dist(h.x, h.z, v) > 2.5) {
          trialEnd(false);
          return;
        }
        countTrial(-1, 5);
        if (!trial) return;
      }
    } else if (j === 7) {
      v.children[1].material = t > a.cycle ? cold : hot;
      if (t > a.cycle + 0.63 - journey.region * 0.028) {
        trialEnd(false);
        return;
      }
    }
  }
}
function sideStrike(m) {
  let a = trial,
    h = hero.position;
  if (a.j === 7) {
    if (a.age < a.cycle || dist(h.x, h.z, targets[0].position) > 2.6) {
      trialEnd(false);
      return;
    }
    countTrial(-1, 3);
    a.cycle = a.age + r(1.27, 3.51);
  } else if (a.j === 9) {
    for (let [i, v] of targets.entries())
      if (
        v.visible &&
        dist(h.x, h.z, v.position) < 2.51 &&
        v.position.clone().sub(h).normalize().dot(forward) > 0.24
      ) {
        if (m.heavy !== !!(i % 2)) {
          trialEnd(false);
          return;
        }
        countTrial(i, 7);
        return;
      }
  }
}
