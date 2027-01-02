const intro = new Audio(url('assets/prologue.mp3')),
  score = new Audio(url('assets/duel.mp3'));
score.loop = true;
score.preload = 'none';
const speakers = { R: 'Ren', M: 'Mei', K: 'The keeper', A: 'Aya', U: 'Ume' };
function setScore(on) {
  if (on && prefs.volume) {
    score.currentTime = fight?.boss ? 0 : 17;
    score.volume = prefs.volume * 0.41;
    score.play().catch(() => {});
  } else score.pause();
}
let spoken = null,
  actTime = 0;
function say(who, line) {
  if (!prefs.voice || !window.speechSynthesis || !prefs.volume) return;
  let speech = window.speechSynthesis;
  spoken = null;
  speech.cancel();
  let u = new SpeechSynthesisUtterance(line.replaceAll('Mei', 'May').replaceAll('Ren', 'Wren'));
  let voices = speech.getVoices().filter((v) => /^en/i.test(v.lang));
  let pattern = {
    M: /Samantha|Zira|Karen|woman|female/i,
    A: /Serena|Victoria|Moira|female/i,
    R: /Alex|Daniel|David|Tom|male/i,
    K: /Fred|Rishi|Arthur|George/i,
    U: /Ava|Tessa|Fiona/i,
  }[who];
  u.voice =
    voices.find((v) => pattern?.test(v.name)) || voices['RMAKU'.indexOf(who) % voices.length] || null;
  u.lang = u.voice?.lang || 'en-US';
  u.volume = prefs.volume;
  u.pitch = { R: 0.89, M: 1.14, K: 0.71, A: 0.96, U: 1.02 }[who] || 1;
  u.rate = who === 'K' ? 0.89 : 0.97;
  spoken = u;
  u.onend = u.onerror = () => {
    if (spoken === u) spoken = null;
  };
  try {
    speech.speak(u);
  } catch {
    spoken = null;
  }
}
function sceneStart(title, text, after, opening = false, j = 0) {
  if (Wings.active) Wings.reset();
  cutReset();
  clearGait();
  air = dy = 0;
  resetExchange();
  dimCuts();
  move = null;
  strikeTime = 0;
  guard = dodgeTime = 0;
  ribbons = [];
  trailMesh.visible = false;
  clear();
  paused = false;
  document.exitPointerLock?.();
  $('layer').hidden = true;
  $('hud').hidden = true;
  $('film').hidden = false;
  movie = {
    title,
    lines: text.split('|'),
    i: -1,
    t: 0,
    age: 0,
    after,
    opening,
    j,
    base: hero.position.clone(),
    original: ren.rotation.y,
  };
  hero.position.y = floor(hero.position.x, hero.position.z);
  vel.setScalar(0);
  ren.rotation.y = PI;
  drawTime = 0;
  $('sceneTitle').textContent = title;
  $('caption').textContent = '';
  $('person').textContent = '';
  if (opening) {
    intro.currentTime = 0;
    intro.volume = prefs.voice ? prefs.volume : 0;
    intro.play().catch(() => {});
  } else nextLine();
  movieFrame(0);
}
function nextLine() {
  let m = movie;
  if (!m) return;
  if (m.opening) {
    endFilm();
    return;
  }
  let str = m.lines[++m.i];
  if (!str) {
    endFilm();
    return;
  }
  let who = str[0],
    line = str.slice(2);
  m.who = who;
  m.duration = max(3.4, line.split(' ').length * 0.427 + 0.95);
  m.age = 0;
  $('person').textContent = speakers[who] || '';
  $('caption').textContent = line;
  say(who, line);
}
function endFilm() {
  let m = movie;
  if (!m) return;
  if (Wings.active) Wings.reset();
  cutReset();
  clearCast();
  memorySet.visible = false;
  intro.pause();
  spoken = null;
  window.speechSynthesis?.cancel();
  if (m.hold) window.speechSynthesis?.resume();
  movie = null;
  foe.visible = false;
  gaze = 0;
  lookAcross = 0;
  $('film').hidden = true;
  $('hud').hidden = false;
  ren.rotation.y = m.original;
  clear();
  camera(0.1);
  m.after();
}
function movieFrame(dt) {
  let m = movie,
    h = m.base;
  if (m.hold) return;
  m.t += dt;
  m.age += dt;
  if (m.opening) {
    if (!intro.paused && intro.currentTime > 0.02) m.t = intro.currentTime;
    if (m.t > 58.73 || intro.ended) {
      endFilm();
      return;
    }
    let j = prologue.findIndex((x) => x.end + 0.42 >= m.t),
      l = prologue[j];
    if (l && j !== m.i) {
      m.i = j;
      m.age = 0;
      m.duration = l.end - l.start + 0.76;
      $('person').textContent = 'Aya';
      $('caption').textContent = l.text;
    }
  } else if (m.age > m.duration && (!spoken || m.age > m.duration + 3.5)) {
    nextLine();
    if (movie !== m) return;
  }
  let b = clamp(m.age / (m.duration || 6)),
    u = smooth(0, 1, b),
    a = m.opening
      ? [0, 4, 1, 5, 3, 0, 6, 2, 7][m.i]
      : [2, 4, 1, 6, 5, 3, 7, 0][(m.j * 3 + m.i + journey.region) % 8];
  let x = h.x,
    y = h.y,
    z = h.z,
    t = m.t,
    d = m.opening ? 1 : -1;
  let pos = cam.position,
    look = new V(x, y + 1.37, z);
  let show = !m.opening && (m.who === 'K' || m.j === 9);
  foe.visible = show;
  if (show) {
    foe.scale.setScalar(1.04);
    foe.position.set(x + 1.53, y, z - 3.8);
    foe.rotation.y = -0.38;
    wearBoss(journey.region, true);
    enemyPose('Idle_Talking_Loop', dt);
    look.lerp(foe.position.clone().add(new V(0, 1.66, 0)), 0.41);
  }
  switch (a) {
    case 0:
      pos.set(x + 2.2 - 4.7 * u, y + 5.95 - u * 2.9, z + 6.2 - u * 2);
      look.z -= 5;
      break;
    case 1:
      pos.set(x + 1.7 - u * 0.88, y + 1.76 + u * 0.17, z - 2.1);
      look.y = y + 1.68;
      break;
    case 2:
      pos.set(x - 1.57 + u * 0.61, y + 1.66, z + 1.82 + u * 0.6);
      look.z -= show ? 2 : 10;
      look.y += 0.73;
      break;
    case 3:
      pos.set(x - 2.7 + u * 4.8, y + 0.74 + u * 0.61, z + 3.33);
      look.y += 0.26;
      break;
    case 4:
      pos.set(x - 2.18, y + 2.82, z - 6.37 + u * 1.9);
      look.y -= 0.29;
      break;
    case 5:
      pos.set(x + 2.8 + 0.37 * u, y + 0.5 + u * 0.72, z - 3.3);
      look.set(x, y + 2.71, z - 11);
      break;
    case 6:
      pos.set(x - 1.15 + u * 0.68, y + 1.76, z - 1.84 - 0.45 * u);
      look.y = y + 1.65;
      break;
    default:
      pos.set(x + sin(t * 0.14) * 0.81, y + 1.84 + u * 0.6, z + 3.68 + u * 1.7);
      look.z -= 0.4;
  }
  clearCast();
  memorySet.visible = false;
  raisedPaper.visible = false;
  scriptLight.intensity = 0;
  filmCut(m, b);
  if (
    prefs.cinema &&
    ((m.opening && [1, 2, 5].includes(m.i)) ||
      (!m.opening &&
        /paper boat|the water|a boat|the bridge/i.test($('caption').textContent) &&
        m.i % 2 === 0))
  ) {
    memoryShot(h, u, m.i, t);
    frameRiver();
  } else {
    frameCast(m, h, look, pos, u, dt, show);
    frameDrama(m, h, look, pos, u, show);
    cam.lookAt(look);
    cam.updateMatrixWorld();
  }
  finishLens(m, u);
  animate(dt, 0, m.who === 'R' ? 'Idle_Talking_Loop' : 'Idle');
}
let saveOK = true,
  saveClock = 0,
  toastClock = 0;
function snapshot() {
  const h = hero.position;
  return journey.serialize(prefs, quality, [h.x, h.z, yaw, tilt]);
}
function storeState() {
  if (!started || Exhibit.active) return;
  saveOK = slots.save(snapshot());
  saveClock = 6;
}
function toast(text) {
  $('toast').textContent = text;
  $('toast').hidden = false;
  toastClock = 3.2;
}
function complete(j, via) {
  const id = gateID(j);
  if (!journey.clearPass(id, via)) return;
  refresh();
  ring(2);
  if (Roam.chronological()) return Roam.release(j);
  storeState();
  sceneStart(
    stageName(j),
    script[journey.region][j],
    () => {
      journey.seen.add(id);
      storeState();
      if (j === 9) court();
    },
    false,
    j
  );
}
function court() {
  if (journey.region === 5) {
    let actions = [
      ['Ring the bell', () => endStory('ash')],
      ['Cut the rope', () => endStory('ice')],
    ];
    if (journey.endings().includes('dawn'))
      actions.push(['Deliver the letters', () => endStory('dawn')]);
    page(
      'The winter court',
      'One more trip',
      '<p>Mei opens her hand. There is a paper boat inside it.</p>',
      actions
    );
    return;
  }
  if (journey.decisions[journey.region] !== undefined) return;
  let v = vows[journey.region];
  page(
    v[0],
    'A name on the page',
    '<p>Ume holds out her brush.</p>',
    [0, 1].map((k) => [
      v[1 + k],
      () => {
        journey.decisions[journey.region] = k;
        storeState();
        close();
        toast(v[3 + k]);
      },
    ])
  );
}
function endStory(k) {
  close();
  journey.finale = k;
  storeState();
  sceneStart(
    'Whispering Winds',
    outcomes[k],
    () =>
      page(
        'The winter court',
        ['The far bank', 'The ice road', 'Room for one more'][['ash', 'ice', 'dawn'].indexOf(k)],
        '<p>Ren’s journey took ' +
          Math.floor(journey.elapsed / 60) +
          ' minutes. The river took him ' +
          journey.deaths +
          ' times.</p>',
        [
          ['Walk the roads', atlas],
          ['Stay here', close],
        ]
      ),
    false,
    9
  );
}
function relocate(q, j = 0) {
  Wings.reset();
  if (openLand) expedition().pin = null;
  close();
  travelVeil();
  eyeHeight = NaN;
  stopTrial();
  clean();
  journey.destination = null;
  journey.region = q;
  let v = place(j, 6);
  hero.position.copy(v);
  tilt = 0.13;
  yaw = 0;
  ren.rotation.y = PI;
  prints.forEach((o) => (o.visible = false));
  flecks.length = 0;
  stream(true);
  refresh();
  storeState();
}
function collectVow() {
  journey.collected.add('vow' + journey.region);
  toast(
    ['Flint charm', 'Heart charm', 'Steel charm', 'Mist charm', 'Wind charm', 'Court charm'][
      journey.region
    ]
  );
  storeState();
}
const trinkets = [
  'A burned ticket',
  'A copper thimble',
  'A rope fiber',
  'An ivory comb',
  'A chipped cup',
  'A sparrow seal',
  'A rusted key',
  'A ferry token',
  'A salt-stained ribbon',
  'A shard of amber',
];
const sideText = [
  [
    'A fisherman is mending a net with strands of his own hair. Every knot holds one name.',
    'He knots a strand around your thumb. On the water, a lantern goes out.',
  ],
  [
    'There is a shell in the ice. When you put it to your ear you hear a woman calling for her little boy.',
    'You give his name to the sea. A wave breaks in the empty shell.',
  ],
  [
    'An old woman trades you a jar of wind for an afternoon you have forgotten.',
    'The wind slips out of the jar. Three paper birds fly south.',
  ],
  [
    'A single coal is still alive inside a cold stove. A tiny handprint marks the door.',
    'You open the door. The handprint moves from the clay to your skin.',
  ],
  [
    'A letter to the keeper, withdrawn before delivery. The paper has been folded so often it has become soft as silk.',
    'You finish the letter. There is room for just one word. Enough.',
  ],
  [
    'A man in a traveling coat asks how long it has been since the last ferry. He is carrying a cake with a single candle.',
    'You light the wick. He blows it out and heads home through the snow.',
  ],
];
function side(j, won = false) {
  let id = gateID(j),
    key = 'branch' + id;
  if (j === 8) {
    if (!journey.collected.has('vow' + journey.region)) beginFight(j, true);
    else toast('The unburied have gone.');
    return;
  }
  if (j % 2 === 0) {
    let n = journey.region * 4 + j / 2;
    journey.collected.add('garden' + n);
    storeState();
    stoneBoard(n);
    return;
  }
  if (!won && !journey.collected.has(key)) {
    offerTrial(j);
    return;
  }
  let line =
    j === 1
      ? margins[journey.region]
      : j === 3
        ? sideText[journey.region][0]
        : j === 5
          ? fragments[journey.region][(journey.region + j) % 4]
          : j === 7
            ? sideText[journey.region][1]
            : margins[(journey.region + 1) % 6];
  if (won) {
    journey.collected.add(key);
    storeState();
  }
  page('Off the road', archiveTitles[journey.region], '<blockquote>' + line + '</blockquote>', [
    [
      journey.collected.has(key) ? 'Close' : 'Keep the memory',
      () => {
        journey.collected.add(key);
        storeState();
        close();
        ring(0);
      },
    ],
  ]);
}
function interact() {
  if (paused || movie || fight || trial || !active) return;
  let { j, key } = active,
    id = gateID(j),
    kind = routeTypes[journey.region][j];
  if (openLand && Roam.activate(active)) return;
  if (key === 'letter') {
    Letters.open();
    return;
  }
  if (key === 'head' || (key === 'altar' && Rites.grid(kind))) {
    Routes.open(j);
    return;
  }
  if (key === 'side') {
    side(j);
    return;
  }
  if (key === 'cache') {
    let k = 'cache' + id;
    if (journey.collected.has(k)) {
      toast('An empty offering bowl');
      return;
    }
    journey.collected.add(k);
    reachOffering(cachePlace(j));
    storeState();
    ring(1);
    toast(trinkets[(j + journey.region) % 10] + (active?.amber ? ' · Amber received' : ''));
    refresh();
    return;
  }
  if (journey.cleared.has(id)) {
    if (key === 'exit' && j === 9) {
      if (!journey.finale && (journey.region === 5 || journey.decisions[journey.region] === undefined)) {
        court();
        return;
      }
      if (journey.region < 5) relocate(journey.region + 1);
      else atlas();
    } else Roam.replay(j);
  } else if ('DHB'.includes(kind)) beginFight(j);
  else if ('IF'.includes(kind)) startTrial(j);
  else puzzle(j);
}
function refresh() {
  let h = hero.position,
    j = idxAt(h.z),
    label = '',
    key = null;
  if ($('skill').dataset.charged !== String(resolve >= 100)) $('skill').dataset.charged = resolve >= 100;
  if ($('place').textContent !== stageName(j)) $('place').textContent = stageName(j);
  if ($('province').textContent !== pointName(journey.region))
    $('province').textContent = pointName(journey.region);
  $('soar').hidden = !openLand || !!fight || !!movie || !!(trial && !trial.flight);
  if (openLand) {
    active = Roam.focus(h);
    $('call').hidden = !active;
    const text = active?.label || '';
    if ($('action').textContent !== text) $('action').textContent = text;
    return;
  }
  if (!fight && !trial && !movie) {
    let progress = -h.z - 160 * j;
    if (Letters.near(h, j)) {
      key = 'letter';
      label = 'Unfold the letter';
    }
    if (
      abs(progress - 19) < 5 &&
      dist(h.x, h.z, place(j, 19)) < 5 &&
      !journey.cleared.has(gateID(j)) &&
      Rites.pathFor(gateID(j), routeTypes) === 5
    ) {
      key = 'head';
      label = 'Wind gates';
    }
    if (abs(progress - 126) < 4.15 && dist(h.x, h.z, place(j)) < 4.15) {
      key = 'altar';
      label = journey.cleared.has(gateID(j))
        ? Rites.grid(routeTypes[journey.region][j])
          ? 'Revisit seal'
          : 'Remember'
        : 'DHB'.includes(routeTypes[journey.region][j])
          ? 'Draw blade'
          : Rites.grid(routeTypes[journey.region][j])
            ? 'Choose passage'
            : 'Touch seal';
    }
    if (
      abs(progress - 68) < 3.2 &&
      !(j === 8 && journey.collected.has('vow' + journey.region)) &&
      dist(h.x, h.z, sidePlace(j)) < 3.2
    ) {
      key = 'side';
      label =
        j === 8
          ? 'Draw blade'
          : j % 2 === 0
            ? 'Stone garden'
            : journey.collected.has('branch' + gateID(j))
              ? 'Listen'
              : 'Begin trial';
    }
    if (
      abs(progress - 70) < 2.3 &&
      !journey.collected.has('cache' + gateID(j)) &&
      dist(h.x, h.z, cachePlace(j)) < 2.3
    ) {
      key = 'cache';
      label = 'Take offering';
    }
    if (j === 9 && journey.cleared.has(gateID(j)) && dist(h.x, h.z, place(j, 146)) < 4.2) {
      key = 'exit';
      label = 'Cross';
    }
  }
  active = key ? { key, j } : null;
  if ($('call').hidden !== !active) $('call').hidden = !active;
  if ($('action').textContent !== label) $('action').textContent = label;
}
