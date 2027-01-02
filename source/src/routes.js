// A practice run gets an independent journey. Browser and JSON saves remain campaign-only.
const Exhibit = (() => {
  let active = false,
    run = null,
    oath = null;
  let best = slots.record();
  const crumbs = [
    'The Weir',
    'High Water',
    'Court of Grass',
    'The Glaze',
    'White Tribunal',
    'The Winter Court',
  ];
  function enter() {
    if (!active) {
      active = true;
      journey = Journey.create();
      started = true;
      sound();
      $('front').hidden = true;
    }
    hall();
  }
  function exit() {
    // Reset streamed geometry, temporary boss learning and door state in one step.
    location.reload();
  }
  function launch(id, isBoss) {
    run = { id, isBoss };
    const j = id % 10,
      r = Math.floor(id / 10);
    for (let k = 0; k < id; k++) journey.cleared.add(k);
    journey.cleared.delete(id);
    stopTrial();
    clean();
    journey.region = r;
    hero.position.copy(place(j, 129));
    yaw = 0;
    tilt = 0.25;
    eyeHeight = NaN;
    stream(true);
    if (isBoss) {
      beginFight(9);
      return;
    }
    Routes.open(j);
  }
  function hall() {
    oath = null;
    stopTrial();
    clean();
    lock = false;
    $('focusDot').hidden = true;
    $('battle').hidden = true;
    foe.visible = false;
    page(
      'Practice  /  Separate from your journey',
      'Echo trials',
      '<p>Choose a keeper or a passage. Practice leaves your journey untouched.</p>' +
        (journey.extra.seal >= 0
          ? '<p class="minor">Bound · ' + Rites.classes[journey.extra.seal][1] + '</p>'
          : '') +
        '<div class="echoDeck"><div><small>Six keepers</small><div id="keeperList"></div></div><div><small>Six passages</small><div id="pathList"></div></div></div>',
      [
        ['Sixfold oath', offerOath],
        ['Ink bonds', () => Routes.bind(hall)],
        ['Duel record', () => Rival.report(hall)],
        ['Return to title', exit],
      ]
    );
    function item(target, label, subtitle, fn) {
      let b = document.createElement('button');
      const idx = $(target).childElementCount;
      if (target === 'keeperList') {
        const art = document.createElement('i');
        art.className = 'kingArt';
        art.style.backgroundImage = 'url(' + url('assets/provinces.webp') + ')';
        art.style.backgroundPosition = (idx % 3) * 50 + '% ' + Math.floor(idx / 3) * 100 + '%';
        b.append(art);
      } else b.innerHTML = Desk.mark(idx);
      b.insertAdjacentHTML(
        'beforeend',
        '<div><strong>' + label + '</strong><span>' + subtitle + '</span></div>'
      );
      b.onclick = fn;
      $(target).append(b);
    }
    for (let i = 0; i < 6; i++) {
      item('keeperList', bosses[i], crumbs[i], () => launch(i * 10 + 9, true));
      const id = Array.from({ length: 60 }, (_, n) => n).find((n) => Rites.pathFor(n, routeTypes) === i);
      item('pathList', Rites.names[i], titles[Math.floor(id / 10)][id % 10], () => launch(id, false));
    }
  }
  function offerOath() {
    const seal = journey.extra.seal;
    page(
      'Echo trials  /  Best ' + best + ' of 6',
      'Sixfold oath',
      '<div class="oathMarks">' +
        bosses.map((_, i) => Desk.mark(i)).join('') +
        '</div>' +
        '<p>Six keepers. One life. Carry your remaining health through the court. After each victory, choose a boon. Falling or leaving ends this run.</p>' +
        '<p><b>Ink bond</b> · ' +
        (seal < 0 ? 'Unbound' : Rites.classes[seal][1]) +
        '</p>',
      [
        [
          'Take the oath',
          () => {
            oath = Oath.create();
            launch(9, true);
          },
        ],
        ['Ink bonds', () => Routes.bind(offerOath)],
        ['Back', hall],
      ]
    );
  }
  function beginDuel(f) {
    if (!oath) return;
    const buffs = (f.boons = oath.view());
    f.life = buffs.life;
    f.maxLife = buffs.maxLife;
    resolve = buffs.resolve;
  }
  function settle(win, f) {
    if (!oath) {
      result(win, Rival.summary(f));
      return;
    }
    if (!oath.settle(win, f.life, f.durationPlayed)) return;
    const stats = oath.view();
    if (stats.wins > best) {
      best = stats.wins;
      slots.beat(best);
    }
    const meter =
      '<div class="oathMarks">' +
      bosses
        .map((_, i) => '<span class="' + (stats.wins > i ? 'lit' : '') + '">' + Desk.mark(i) + '</span>')
        .join('') +
      '</div>';
    const summary =
      '<p>' +
      Math.ceil(stats.life) +
      ' / ' +
      stats.maxLife +
      ' vitality · ' +
      Math.round(stats.seconds) +
      ' s of combat</p>';
    if (stats.phase !== 'offer') {
      page(
        'Sixfold oath  /  ' + stats.wins + ' of 6',
        stats.phase === 'won' ? 'The river is quiet' : 'The oath breaks',
        meter + summary + Rival.summary(f),
        [
          ['New run', offerOath],
          ['Echo trials', hall],
          ['Return to title', exit],
        ]
      );
      return;
    }
    page(
      'Sixfold oath  /  ' + stats.wins + ' of 6',
      'Choose a boon',
      meter + summary + '<p>Next keeper · ' + bosses[stats.wins] + '</p><div id="boons"></div>',
      [['End run', hall]]
    );
    for (const i of stats.options) {
      const btn = document.createElement('button'),
        [name, detail] = Oath.rewards[i];
      btn.innerHTML = '<b>' + name + '</b> ' + detail;
      btn.disabled = i === 0 && stats.life >= stats.maxLife;
      btn.onclick = () => {
        if (oath.choose(i)) launch(stats.wins * 10 + 9, true);
      };
      $('boons').append(btn);
    }
  }
  function result(win, body = '') {
    page(
      'Echo trials',
      win ? 'The river remembers' : 'Taken by the current',
      '<p>' + stageName(run.id % 10) + '</p>' + body,
      [
        ['Try again', () => launch(run.id, run.isBoss)],
        ['Echo trials', hall],
        ['Return to title', exit],
      ]
    );
  }
  return {
    get active() {
      return active;
    },
    enter,
    hall,
    result,
    exit,
    beginDuel,
    settle,
  };
})();
const Routes = (() => {
  function bind(back) {
    Desk.ink(0, back, back, true);
  }
  function leave() {
    if (Exhibit.active) Exhibit.hall();
    else close();
  }
  function win(j) {
    if (Exhibit.active) {
      Exhibit.result(true);
      return;
    }
    close();
    if (journey.cleared.has(gateID(j))) {
      if (!journey.extra.paths.includes(gateID(j))) journey.extra.paths.push(gateID(j));
      storeState();
      toast('Passage mastered');
      return;
    }
    complete(j, 'paths');
  }
  function failed(j) {
    if (Exhibit.active) {
      Exhibit.result(false);
      return;
    }
    page(
      stageName(j),
      'The current breaks',
      '<p>The seal holds. Change your approach or try again.</p>',
      [
        ['Retry', () => play(j)],
        ['Original puzzle', () => puzzle(j)],
        ['Leave', leave],
      ]
    );
  }
  function play(j) {
    const id = gateID(j),
      type = Rites.pathFor(id, routeTypes);
    if (type < 3) {
      [Desk.ink, Desk.river, Desk.thread][type](
        id,
        () => win(j),
        leave,
        ...(type === 1 ? [() => failed(j)] : [])
      );
    } else Field.start(j, type);
  }
  function open(j) {
    const id = gateID(j),
      type = Rites.pathFor(id, routeTypes);
    const actions = [
      [journey.extra.paths.includes(id) ? 'Replay passage' : 'Begin passage', () => play(j)],
    ];
    if (!Exhibit.active) {
      actions.push([
        journey.state[id]?.b || journey.state[id]?.round
          ? 'Resume puzzle'
          : journey.extra.boards.includes(id)
            ? 'Replay puzzle'
            : 'Original puzzle',
        () => puzzle(j),
      ]);
      if (journey.cleared.has(id))
        actions.push([
          'Remember',
          () => {
            close();
            Roam.replay(j);
          },
        ]);
    }
    actions.push([Exhibit.active ? 'Echo trials' : 'Leave', leave]);
    page(
      stageName(j),
      Rites.names[type],
      '<div class="glyphMedal">' +
        Desk.mark(type) +
        '</div><p>' +
        Rites.rules[type] +
        '</p>' +
        (!Exhibit.active
          ? '<p class="minor">Finish this passage or solve both original boards. Either opens the gate.</p>'
          : ''),
      actions
    );
  }
  return { open, bind, play, win, failed, leave };
})();
