let started = false,
  lookId = null,
  stickId = null,
  lx,
  ly,
  cx,
  cy,
  tapStart = null,
  lastTap = null;
$('atlas').innerHTML = icon('map');
$('seal').innerHTML = icon('crest');
function clear() {
  keys = {};
  stickX = stickY = 0;
  stickId = lookId = tapStart = lastTap = null;
  $('stick').firstChild.style.transform = 'none';
}
function dismiss() {
  if (Exhibit.active && !fight && !trial) {
    if ($('keeperList')) Exhibit.exit();
    else Exhibit.hall();
    return;
  }
  close();
}
function close() {
  Ferryman.stop();
  Desk.clear();
  $('layer').hidden = true;
  $('page').replaceChildren();
  paused = !started;
  clear();
  prev = performance.now();
  if (started) {
    $('hud').hidden = !!movie;
    canvas.focus();
    if (fight && prefs.volume) {
      score.volume = prefs.volume * 0.41;
      score.play().catch(() => {});
    }
    refresh();
  }
}
function page(k, h, body, actions = []) {
  Ferryman.stop();
  Desk.clear();
  paused = true;
  document.exitPointerLock?.();
  score.pause();
  clear();
  $('layer').hidden = false;
  let e = $('page');
  e.dataset.kind = h;
  e.innerHTML = '<small>' + k + '</small><h2>' + h + '</h2>' + body + '<div class="actions"></div>';
  for (let [label, fun] of actions) {
    let b = document.createElement('button');
    b.innerHTML = label;
    b.onclick = fun;
    e.querySelector('.actions').append(b);
  }
  e.parentElement.scrollTop = 0;
  storeState();
}
// The opening reminder uses play time. Menus and cinematics don't consume it.
let reminderTime = 0;
function showBasics() {
  const guide = $('quickGuide');
  const pairs = touch
    ? [
        ['Left stick', 'Move'],
        ['Swipe', 'Look'],
        ['Tap prompt', 'Interact'],
        ['Compass', 'Map'],
      ]
    : [
        ['WASD', 'Move'],
        ['Mouse', 'Look'],
        ['Shift', 'Sprint'],
        ['E', 'Interact'],
        ['N', 'Map'],
        ['K', 'Controls'],
      ];
  if (openLand) pairs.splice(pairs.length - 1, 0, [touch ? 'Wings' : 'H', 'Glide']);
  guide.innerHTML = pairs
    .map(([key, action]) => '<span><kbd>' + key + '</kbd>' + action + '</span>')
    .join('');
  guide.hidden = false;
  reminderTime = 14;
}
function hideBasics() {
  reminderTime = 0;
  $('quickGuide').hidden = true;
}
function tickBasics(dt) {
  if (reminderTime <= 0) return;
  reminderTime -= dt;
  if (reminderTime <= 0 || fight || trial) hideBasics();
}
function controls() {
  hideBasics();
  const keyboard = [
    ['WASD / arrows', 'Move'],
    ['Mouse / V or B', 'Look around'],
    ['Shift / Z', 'Sprint / walk'],
    ['Space', 'Jump'],
    ['E', 'Interact'],
    ['H', 'Glide or land'],
    ['Left click / F', 'Light attack'],
    ['Right click / R', 'Heavy attack'],
    ['Q / C', 'Dash / parry'],
    ['X', 'Sword art'],
    ['Middle click / Tab', 'Duel focus'],
    ['Alt', 'Release mouse'],
    ['G / N', 'Marker / map'],
    ['J / M', 'Journal / atlas'],
    ['P / Esc', 'Pause / close'],
    ['K', 'Show or hide controls'],
  ];
  const phone = [
    ['Left stick', 'Move'],
    ['Push to the edge', 'Sprint'],
    ['Swipe the scene', 'Look around'],
    ['Tap a prompt', 'Interact'],
    ['Wings', 'Glide or land'],
    ['Jump', 'Leap'],
    ['Slash / Heavy', 'Light / heavy cut'],
    ['Dash / Parry', 'Dodge / deflect'],
    ['Art', 'Spend full resolve'],
    ['Double-tap scene', 'Duel focus'],
    ['Compass / Marker', 'Map / tracking'],
    ['Pause Ⅱ', 'Pause the game'],
  ];
  page(
    'Field guide',
    'Controls',
    '<div class="tabset" id="inputGuide" role="group" aria-label="Input method"><button>Keyboard &amp; mouse</button><button>Touch</button></div>' +
      '<div id="keyRows" class="keys"></div><p id="deviceHint"></p>' +
      '<details id="swordTips"><summary>Sword combos and counters</summary><p>Light → heavy → light performs Petal return. Finish with a heavy instead for Thousand folds. Dash just before a hit to unlock a brief reversal. Bind an Ink mark before a duel to change your fighting style.</p></details>',
    [['Close', close], ...(!Exhibit.active ? [['Settings', settings]] : [])]
  );
  const tabs = [...$('inputGuide').children];
  function show(onPhone) {
    tabs.forEach((button, i) => button.setAttribute('aria-pressed', String(i === Number(onPhone))));
    $('keyRows').innerHTML = (onPhone ? phone : keyboard)
      .map(([a, b]) => '<div><b>' + a + '</b><span>' + b + '</span></div>')
      .join('');
    $('deviceHint').textContent =
      (onPhone
        ? 'Play in landscape. Tap Controls beside Pause to return here.'
        : 'Click the scene to capture the mouse or drag to look. Press K for this guide, even while the mouse is captured.') +
      ' Gliding is available in open provinces.';
  }
  tabs.forEach((button, i) => (button.onclick = () => show(i === 1)));
  show(touch);
  $('page').querySelector('.actions button').focus({ preventScroll: true });
}
function atlas() {
  if (fight || trial || movie) return;
  page(
    'The six roads',
    'Atlas',
    '<p>Crossings opened · ' + journey.cleared.size + ' / 60</p><div class="menu" id="roads"></div>',
    [
      ['Journal', journal],
      ['Close', close],
    ]
  );
  provinces.forEach((name, i) => {
    let e = document.createElement('button');
    e.innerHTML =
      '<small>0' +
      (i + 1) +
      '</small>' +
      name +
      '<span class="ticks">' +
      Array.from(
        { length: 10 },
        (_, j) => '<i class="' + (journey.cleared.has(i * 10 + j) ? 'done' : '') + '"></i>'
      ).join('') +
      '</span>';
    e.dataset.here = i === journey.region;
    e.disabled = !journey.unlocked(i);
    e.onclick = () =>
      page('Known crossings', name, '<p>Travel to a place you have visited.</p>', [
        ...titles[i].flatMap((s, j) =>
          journey.cleared.has(i * 10 + j) ||
          !j ||
          (openLand ? expedition().known.includes(i * 40 + j) : journey.cleared.has(i * 10 + j - 1))
            ? [[s, () => relocate(i, j)]]
            : []
        ),
        ['Return', atlas],
      ]);
    $('roads').append(e);
  });
}
function journal() {
  if (fight || trial || movie) return;
  page(
    'Mei’s record',
    'Memories',
    '<p>' +
      journey.collected.size +
      ' discoveries &nbsp; · &nbsp; ' +
      journey.tales.size +
      ' gardens &nbsp; · &nbsp; ' +
      journey.deaths +
      ' falls</p><p class="minor">' +
      journey.extra.paths.length +
      ' / 34 passages · ' +
      journey.extra.letters.length +
      ' / 6 letters · ' +
      (Rites.classes[journey.extra.seal]?.[1] || 'No ink bond') +
      '</p>' +
      Object.keys(journey.decisions)
        .map((k) => '<p>' + vows[k][3 + journey.decisions[k]] + '</p>')
        .join(''),
    [
      ['Ink bonds', () => Routes.bind(journal)],
      ['Lost letters', Letters.book],
      ['Duel record', () => Rival.report(journal)],
      ['Inventory', inventory],
      ['Stone gardens', archives],
      [
        'Aya’s message',
        () => {
          close();
          sceneStart('Paper boats', '', () => {}, true);
        },
      ],
      ...provinces.flatMap((s, i) =>
        journey.seen.has(10 * i) || journey.cleared.has(10 * i) ? [[s, () => chapters(i)]] : []
      ),
      ['Close', close],
    ]
  );
}
function chapters(i) {
  page('Memories', provinces[i], '<p>' + margins[i] + '</p>', [
    ...titles[i].flatMap((s, j) =>
      (Roam.chronological(i) ? journey.seen : journey.cleared).has(i * 10 + j)
        ? [
            [
              s,
              () => {
                close();
                sceneStart(s, script[i][j], () => {}, false, j);
              },
            ],
          ]
        : []
    ),
    ['Return', journal],
  ]);
}
function pause() {
  if (movie || !started) return;
  if (paused) {
    dismiss();
    return;
  }
  if (Exhibit.active) {
    page('Echo trials', 'Paused', '<p>Campaign saves are untouched.</p>', [
      ['Resume', close],
      ['Controls', controls],
      ['Duel record', () => Rival.report(close)],
      [
        'Echo trials',
        () => {
          Rival.end();
          fight = null;
          setScore(false);
          Exhibit.hall();
        },
      ],
      ['Return to title', Exhibit.exit],
    ]);
    return;
  }
  page(
    'The winter court',
    'Paused',
    '<p>' +
      Math.floor(journey.elapsed / 60) +
      ' min &nbsp; / &nbsp; ' +
      (saveOK ? 'Local save' : 'Storage unavailable') +
      '</p>' +
      (openLand ? Roam.progress() : ''),
    [
      ['Resume', close],
      ['Settings', settings],
      ['Controls', controls],
      ['Attire', attire],
      ...(fight
        ? [
            ['Duel record', () => Rival.report(close)],
            [
              'Withdraw',
              () => {
                Rival.end();
                let p = fight.p;
                fight = null;
                lock = false;
                $('focusDot').hidden = true;
                clean();
                setScore(false);
                foe.visible = false;
                hero.position.copy(p);
                hero.position.z += 4;
                $('battle').hidden = true;
                close();
              },
            ],
          ]
        : trial
          ? [
              [
                'Leave trial',
                () => {
                  stopTrial();
                  close();
                },
              ],
            ]
          : [
              ['Ink bonds', () => Routes.bind(close)],
              [openLand ? 'Province map' : 'Trail map', openTrail],
              [openLand ? 'Original roads' : 'Open provinces', Roam.chooseMode],
              ['Atlas', atlas],
              ['Journal', journal],
            ]),
    ]
  );
}
function begin(fresh = false) {
  if (fresh) {
    saved = null;
    journey.reset();
  }
  let load = saved?.pos;
  openLand = load ? expedition().open : true;
  expedition().open = openLand;
  // Early road saves sometimes recorded a seal before the associated cutscene ended.
  if (!openLand)
    for (const id of journey.cleared) if (!Roam.chronological(Math.floor(id / 10))) journey.seen.add(id);
  started = true;
  sound();
  $('front').hidden = true;
  close();
  if (load) {
    let [x, z, a, t] = load;
    hero.position.set(x, floor(x, z), z);
    yaw = a;
    tilt = t;
    ren.rotation.y = PI - a;
    stream(true);
    refresh();
    camera(0.3);
    storeState();
    showBasics();
  } else {
    relocate(0);
    sceneStart(
      'Paper boats',
      '',
      () => {
        storeState();
        showBasics();
      },
      true
    );
  }
}
$('start').textContent = saved ? 'Continue' : 'Begin story';
$('fresh').hidden = !saved;
$('fresh').onclick = () =>
  page(
    'New journey',
    'Start over?',
    '<p>Starting a new journey replaces this edition’s local save.</p>',
    [
      ['Keep save', close],
      ['Start over', () => begin(true)],
    ]
  );
$('start').onclick = () => begin();
$('settings').onclick = settings;
$('pause').onclick = pause;
$('helpKeys').onclick = controls;
$('back').onclick = dismiss;
$('atlas').onclick = atlas;
$('journal').onclick = journal;
$('skip').onclick = (e) => {
  e.stopPropagation();
  endFilm();
};
$('film').onclick = () => {
  if (movie?.hold) holdScene();
  else if (movie && !movie.opening) nextLine();
};
$('call').onclick = interact;
function jump() {
  if (!paused && !movie && !Wings.active && !air && !move && dodgeTime <= 0 && hitStun <= 0) {
    air = 0.01;
    dy = 5.41;
  }
}
function focus() {
  if (fight) {
    lock = !lock;
    $('focusDot').hidden = !lock;
  }
}
const commands = {
  KeyH: () => Wings.toggle(),
  KeyF: () => attack('L'),
  KeyR: () => attack('H'),
  KeyQ: dash,
  KeyC: parry,
  KeyE: interact,
  KeyX: () => attack('X'),
  Tab: focus,
  Space: jump,
  KeyG: toggleBeacon,
  KeyN: openTrail,
  KeyM: atlas,
  KeyJ: journal,
};
for (let [id, key] of Object.entries({
  hit: 'KeyF',
  strong: 'KeyR',
  roll: 'KeyQ',
  parry: 'KeyC',
  jump: 'Space',
  skill: 'KeyX',
}))
  $(id).onpointerdown = (e) => {
    e.preventDefault();
    commands[key]();
  };
addEventListener('keydown', (e) => {
  let k = e.code;
  if (!started) {
    if (k === 'Escape') close();
    return;
  }
  if (movie) {
    if (!e.repeat) {
      if (k === 'Escape') endFilm();
      else if (k === 'KeyP' || (k === 'Space' && (movie.opening || movie.hold))) {
        e.preventDefault();
        holdScene();
      } else if (!movie.hold && ['Enter', 'Space'].includes(k) && !movie.opening) nextLine();
    }
    return;
  }
  if (k === 'KeyK' && !e.altKey && !e.ctrlKey && !e.metaKey && (!paused || $('inputGuide'))) {
    e.preventDefault();
    if (!e.repeat) paused ? close() : controls();
    return;
  }
  if (k === 'KeyN' && paused && $('bigMap')) {
    if (!e.repeat) close();
    return;
  }
  if (k === 'AltLeft' || k === 'AltRight') {
    if (document.pointerLockElement === canvas) {
      e.preventDefault();
      document.exitPointerLock?.();
    }
    return;
  }
  if (k === 'Escape' || k === 'KeyP') {
    if (!e.repeat) pause();
    return;
  }
  if (paused) return;
  keys[k] = true;
  if (commands[k]) {
    e.preventDefault();
    if (!e.repeat) commands[k]();
  }
});
addEventListener('keyup', (e) => (keys[e.code] = false));
function look(dx, dy) {
  let k = prefs.gain * (touch ? 0.0055 : 0.0033);
  yaw += k * clamp(dx, -130, 130) * (prefs.revX ? -1 : 1);
  tilt = clamp(tilt + k * clamp(dy, -95, 95) * (prefs.revY ? -1 : 1), -0.39, 1.04);
}
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  if (paused || movie) return;
  e.preventDefault();
  sound();
  if (e.pointerType === 'mouse') {
    if (document.pointerLockElement !== canvas)
      try {
        canvas.requestPointerLock?.()?.catch(() => {});
      } catch {}
    if (e.button === 1) focus();
    else if (e.button === 0 || e.button === 2) attack(e.button === 2 ? 'H' : 'L');
  } else if (fight) {
    tapStart = { id: e.pointerId, t: e.timeStamp, x: e.clientX, y: e.clientY };
  }
  if (!document.pointerLockElement) {
    lookId = e.pointerId;
    lx = e.clientX;
    ly = e.clientY;
    try {
      canvas.setPointerCapture(lookId);
    } catch {}
  }
};
addEventListener('mousemove', (e) => {
  if (document.pointerLockElement === canvas && !paused && !movie) look(e.movementX, e.movementY);
});
$('stick').onpointerdown = (e) => {
  let v = $('stick').getBoundingClientRect();
  cx = v.x + v.width / 2;
  cy = v.y + v.height / 2;
  stickId = e.pointerId;
  $('stick').setPointerCapture(stickId);
  stickMotion(e);
};
function stickMotion(e) {
  let x = e.clientX - cx,
    y = e.clientY - cy,
    d = max(39, hypot(x, y));
  stickX = x / d;
  stickY = y / d;
  $('stick').firstChild.style.transform = 'translate(' + stickX * 31 + 'px,' + stickY * 31 + 'px)';
}
addEventListener('pointermove', (e) => {
  if (paused || movie) return;
  if (tapStart?.id === e.pointerId && hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) > 15)
    tapStart = lastTap = null;
  if (stickId === e.pointerId) stickMotion(e);
  if (lookId === e.pointerId && !document.pointerLockElement) {
    look(e.clientX - lx, e.clientY - ly);
    lx = e.clientX;
    ly = e.clientY;
  }
});
for (let n of ['pointerup', 'pointercancel'])
  addEventListener(n, (e) => {
    if (e.pointerId === stickId) {
      stickId = null;
      stickX = stickY = 0;
      $('stick').firstChild.style.transform = 'none';
    }
    if (e.pointerId === tapStart?.id) {
      let a = tapStart;
      tapStart = null;
      if (
        n === 'pointerup' &&
        fight &&
        !paused &&
        !movie &&
        e.timeStamp - a.t < 295 &&
        hypot(e.clientX - a.x, e.clientY - a.y) <= 15
      ) {
        if (lastTap && e.timeStamp - lastTap.t < 320 && hypot(a.x - lastTap.x, a.y - lastTap.y) < 58) {
          focus();
          lastTap = null;
        } else lastTap = { x: a.x, y: a.y, t: e.timeStamp };
      } else lastTap = null;
    }
    if (e.pointerId === lookId) lookId = null;
  });
addEventListener('blur', clear);
addEventListener('pagehide', storeState);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    storeState();
    if (started && !paused && !movie) pause();
    intro.pause();
    window.speechSynthesis?.pause();
  } else if (!movie?.hold) {
    if (movie?.opening) intro.play().catch(() => {});
    window.speechSynthesis?.resume();
  }
  sound();
});
function inventory() {
  let a = [...journey.collected]
    .filter((k) => k.startsWith('cache'))
    .map((k) => {
      let i = +k.slice(5);
      return trinkets[((i % 10) + Math.floor(i / 10)) % 10];
    });
  let charms = [
    'Flint · initial resolve',
    'Heart · vitality',
    'Steel · heavy damage',
    'Mist · dash recovery',
    'Wind · stamina recovery',
    'Court · posture damage',
  ];
  page(
    'Things carried',
    'Inventory',
    '<p>Maximum health from offerings &nbsp; +' +
      min(15, a.length) +
      '</p>' +
      bookItems(charms.filter((_, i) => journey.collected.has('vow' + i))) +
      bookItems([...new Set(a)].map((n) => n + ' × ' + a.filter((t) => t === n).length)),
    [
      ['Journal', journal],
      ['Close', close],
    ]
  );
}
