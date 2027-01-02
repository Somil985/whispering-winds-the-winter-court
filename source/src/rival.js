// Presentation and gameplay adapter for the independent opponent model.
const Rival = (() => {
  const moves = {
    cut: 'Cut',
    charge: 'Lunge',
    flurry: 'Flurry',
    feint: 'False draw',
    sweep: 'Sweep',
    wash: 'Undertow',
    frost: 'Frost',
    fork: 'Split tide',
    fall: 'Sky hammer',
    cage: 'Hollow crown',
  };
  const cues = [
    'Watch the waterline.',
    'Do you hear the tide?',
    'Even the grass has teeth.',
    'The kiln is closing.',
    'Count the branches.',
    'One last toll.',
  ];
  function start(f) {
    f.reversal = 0;
    f.perfect = 0;
    f.turns = 0;
    f.taunt = 0;
    f.ripostes = 0;
    f.bond = journey.extra.seal;
    $('read').textContent = '';
    $('tell').hidden = true;
    $('taunt').hidden = true;
    if (!f.boss) return;
    f.policy = Opponent.create(journey.extra.rivals[journey.region]);
    journey.extra.rivals[journey.region] = f.policy.model;
    f.previous = f.policy.model.seen;
    f.before = f.policy.model.changes;
  }
  function settle(f) {
    if (!f?.credit) return;
    const { life, hp } = f.credit;
    f.policy.reward((life - f.life) / 24 - (hp - f.hp) / 45);
    f.credit = null;
  }
  function select(f, base, near) {
    if (!f.policy) return base;
    settle(f);
    const p = f.policy.choose(base, near, f.phase, f.mode, journey.region);
    if (p.switched) f.credit = { life: f.life, hp: f.hp };
    f.read = p.switched;
    if (p.switched && f.taunt <= 0) {
      speak(f, Opponent.calls[p.guess]);
    }
    return p.mode;
  }
  function speak(f, line) {
    $('taunt').hidden = false;
    $('taunt').textContent = line;
    f.taunt = 3;
    if (prefs.voice) say('K', line);
  }
  function end() {
    settle(fight);
    $('taunt').hidden = true;
    $('tell').hidden = true;
    if (spoken) {
      spoken = null;
      window.speechSynthesis?.cancel();
    }
  }
  function observe(event) {
    if (fight?.action === 'wind') fight.policy?.observe(event);
  }
  function resolveTurn(f, near) {
    f.policy?.resolve(near);
    f.read = false;
  }
  function adaptation(model) {
    const event = model.lastChange;
    if (!event) return '';
    return (
      '<p class="minor">Last change · ' +
      moves[event.base] +
      ' → ' +
      moves[event.mode] +
      '<br>Expected ' +
      event.expected +
      ' · ' +
      event.percent +
      '% model confidence</p><p class="minor">Counter trials · ' +
      Opponent.choices[Opponent.answers.indexOf(event.expected)]
        .map((m, i) => {
          const score = model.scores[3 * Opponent.answers.indexOf(event.expected) + i];
          return moves[m] + ' × ' + score.n;
        })
        .join(' · ') +
      '</p>'
    );
  }
  function report(back) {
    const panels = journey.extra.rivals
      .map((model, i) => {
        if (!model.seen) return '';
        const max = Math.max(1, ...model.counts);
        return (
          '<article class="report"><h3>' +
          bosses[i] +
          '</h3><span>' +
          model.seen +
          ' observations · ' +
          model.changes +
          ' changes of tactic</span>' +
          adaptation(model) +
          Opponent.answers
            .map(
              (name, j) =>
                '<div><label>' +
                name +
                '</label><i style="--pct:' +
                Math.round((model.counts[j] / max) * 100) +
                '%"></i><b>' +
                model.counts[j] +
                '</b></div>'
            )
            .join('') +
          '</article>'
        );
      })
      .join('');
    page(
      'The keepers  /  Sword memory',
      'Duel record',
      '<p>Each keeper learns from your responses. A keeper tests different counters, favoring those that dealt more damage than they cost. Keepers commit before the windup. The bars count your responses. Confidence is the model’s estimate at the time of its last change.</p>' +
        (panels || '<p>Face a keeper to begin a record.</p>'),
      [['Back', back]]
    );
  }
  function summary(f) {
    const model = f.policy?.model;
    const info = model
      ? '<p>' +
        (model.seen - f.previous) +
        ' new observations · ' +
        (model.changes - f.before) +
        ' changes of tactic</p>'
      : '';
    return (
      info +
      (model && model.changes > f.before ? adaptation(model) : '') +
      '<p>' +
      f.perfect +
      ' perfect evades · ' +
      f.ripostes +
      ' counters</p>'
    );
  }
  function signature(f, h) {
    f.hazard = 9 - f.phase * 0.75;
    f.action = 'cast';
    f.age = 1.5;
    f.chain = 0;
    const i = journey.region;
    for (const a of Opponent.signature(i, f.phase, f.turn)) {
      const p = h.clone();
      p.x += a.x;
      p.z += a.z;
      zoneAttack(p, a.r, 1.2, a.inner ? 23 : 17 + i, a.delay, a.inner);
    }
    if (f.taunt <= 0 && f.pattern++ === 0) speak(f, cues[i]);
    flashLight(foe.position, battleTint[i], 24);
  }
  function perfect(f) {
    if (dodgeTime < 0.18) return;
    f.reversal = 1.45;
    f.perfect++;
    f.life = Math.min(f.maxLife, f.life + (f.boons?.heal || 0) + (gearOn(4) ? 5 : 0));
    stam = Math.min(100, stam + 10);
    resolve = Math.min(100, resolve + 14 + (f.bond === 4 ? 16 : 0));
    $('art').textContent = 'Perfect evade';
    impact(hero.position.clone().add(new V(0, 1, 0)), 0.062, 0xa4eaff);
    tone(1210, 0.4, 0.055, 1.7);
  }
  function frame(f, dt) {
    f.reversal = Math.max(0, f.reversal - dt);
    f.taunt -= dt;
    if (f.taunt <= 0 && !$('taunt').hidden) $('taunt').hidden = true;
    const wind = f.action === 'wind',
      casting = f.action === 'cast';
    const text = wind
      ? (f.read ? 'Adapted · ' : '') + moves[f.mode]
      : casting
        ? Opponent.names[journey.region]
        : f.action === 'stun'
          ? 'Guard broken'
          : f.reversal > 0
            ? 'Reversal ready'
            : f.action === 'brace'
              ? 'Braced'
              : '';
    if (text !== $('read').textContent) $('read').textContent = text;
    if ($('tell').hidden === (wind || casting)) $('tell').hidden = !(wind || casting);
    if (wind || casting)
      $('tell').style.transform = 'scaleX(' + clamp(1 - f.age / (wind ? f.duration : 1.5)) + ')';
  }
  return { start, select, observe, resolveTurn, end, report, summary, signature, perfect, frame };
})();
