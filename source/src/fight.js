// Each input starts a committed stroke. Buffer one more inside recovery.
const forms = {
  L: ['Reed cut', 'Regular_A', 0.39, 18, 8, 1, 'cut', 0.58],
  LL: ['Undertow', 'Regular_B', 0.41, 26, 8, -1, 'rise', 0.51],
  LLL: ['Heron wheel', 'Regular_C', 0.51, 41, 11, 1, 'cut', 0.7],
  LH: ['Needle in rain', 'Dash', 0.53, 51, 15, -1, 'thrust', 1.72],
  LLH: ['Falling star', 'Attack', 0.66, 74, 21, 1, 'drop', 0.91],
  H: ['Gate splitter', 'Attack', 0.7, 48, 18, 1, 'drop', 0.9],
  HL: ['Returning tide', 'Regular_C', 0.44, 39, 10, -1, 'rise', 0.94],
  LHL: ['Petal return', 'Regular_C', 0.48, 45, 12, -1, 'rise', 0.53],
  LHH: ['Thousand folds', 'Attack', 0.72, 83, 27, 1, 'drop', 1.31],
  HLH: ['Silent ferry', 'Dash', 0.52, 63, 18, 1, 'thrust', 2.16],
  HLL: ['Winter sun', 'Regular_B', 0.5, 59, 13, 1, 'cut', 0.86],
  HH: ['Pierce the veil', 'Dash', 0.56, 53, 17, 1, 'thrust', 1.82],
  X: ['Ten thousand reeds', 'Heavy_Combo', 1.12, 46, 0, 1, 'cut', 1.44],
};
function aimStroke() {
  let a = input(),
    angle = a.lengthSq() > 0.1 ? atan2(a.x, a.z) : PI - yaw;
  if (lock && fight) {
    let e = foe.position,
      h = hero.position;
    angle = atan2(e.x - h.x, e.z - h.z);
  }
  ren.rotation.y = angle;
  forward.set(sin(angle), 0, cos(angle));
}
function pay(n) {
  n *= prefs.armor === 0 ? 0.84 : 1;
  if (stam < n) return false;
  stam -= n;
  return true;
}
function attack(input, beat = null) {
  if (Wings.active) return;
  if (paused || movie || !modelReady || hitStun > 0) return;
  if (input === 'X' && resolve < 100) return;
  if (move || dodgeTime > 0 || guard > 0) {
    // Keep one deliberate follow-up, including fast double clicks.
    if (!queued && (!move || strikeTime < 0.31 || move.progress >= 0.15)) {
      queued = input;
      queuedBeat = move && move.progress < 0.59 ? 'early' : 'flow';
    }
    return;
  }
  beat = beat || (chainTime > 0 ? 'late' : 'open');
  let name = chainTime > 0 && forms[sequence + input] ? sequence + input : input;
  let [title, clip, duration, power, cost, sign, style, travel] = forms[name];
  if (!pay(cost)) return;
  Rival.observe('pressure');
  if (input === 'X') resolve = 0;
  aimStroke();
  serial++;
  chainTime = duration + 0.56;
  sequence = name;
  strikeTime = duration;
  drawTime = 5;
  let plane = selectCut(style, beat);
  if (plane === 'ascend') clip = 'Regular_B';
  if (plane === 'descend') clip = 'Attack';
  if (plane === 'sweep') clip = sign < 0 ? 'Regular_C' : 'Regular_A';
  if (plane === 'cross') clip = 'Regular_C';
  if (name === 'X') clip = 'Heavy_Combo';
  move = {
    title,
    clip: 'Sword_' + clip,
    duration,
    power,
    sign,
    style,
    plane,
    beat,
    travel,
    heavy: input !== 'L',
    progress: 0,
    hits: 0,
    ultimate: name === 'X',
    ink: strokeInk(hitChain.count + 1),
  };
  swish(0.14, style === 'drop' ? 420 : 1400);
  if (fight) $('art').textContent = title;
}
function dash() {
  if (Wings.active) return;
  if (
    paused ||
    movie ||
    air ||
    hitStun > 0 ||
    evadeLock > 0 ||
    (move && move.progress < 0.54) ||
    !pay(fight?.bond === 2 ? 12 : 19)
  )
    return;
  Rival.observe('dodge');
  dashDir.copy(input());
  if (dashDir.lengthSq() < 0.01) dashDir.set(sin(yaw), 0, -cos(yaw));
  dashDir.normalize();
  move = null;
  queued = '';
  strikeTime = guard = 0;
  dodgeTime = 0.34;
  evadeLock = journey.collected.has('vow3') ? 0.51 : 0.58;
  swish(0.31, 630);
  contact(true);
}
function parry() {
  if (Wings.active) return;
  if (
    paused ||
    movie ||
    air ||
    hitStun > 0 ||
    guardLock > 0 ||
    dodgeTime > 0 ||
    (move && move.progress < 0.56) ||
    !pay(7)
  )
    return;
  Rival.observe('parry');
  move = null;
  strikeTime = 0;
  queued = '';
  guard = 0.26;
  guardLock = 0.49;
  drawTime = 4;
  aimStroke();
  tone(729, 0.11, 0.042, 0.79);
}
function swish(t, f) {
  if (!ctx || muted) return;
  let n = ctx.createBufferSource(),
    g = ctx.createGain(),
    b = ctx.createBiquadFilter();
  n.buffer = noise;
  b.type = 'bandpass';
  b.frequency.setValueAtTime(f, ctx.currentTime);
  b.frequency.exponentialRampToValueAtTime(f * 0.33, ctx.currentTime + t);
  g.gain.value = 0.34;
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t);
  n.connect(b).connect(g).connect(volume);
  n.onended = () => {
    n.disconnect();
    g.disconnect();
    b.disconnect();
  };
  n.start(0, 0, t);
}
let enemySword,
  enemyGrip,
  foeMetal = [],
  horns = [];
const gleam = new T.MeshStandardMaterial({ metalness: 0.42, roughness: 0.25, emissive: 0xff4b17 });
function armFoe(o) {
  o.traverse((v) => {
    if (v.name.endsWith('RightHand')) enemyGrip = v;
    if (v.name.endsWith('Spine2')) enemyBack = v;
    if (v.name.endsWith('RightArm')) enemyArm = v;
    if (v.name.endsWith('Head')) enemyHead = v;
    if (v.isSkinnedMesh) foeMetal.push(v.material);
  });
  enemySword = swordRig();
  foe.add(enemySword);
  enemySword.scale.setScalar(1.27);
  for (let j = 0; j < 12; j++) {
    let a = (j * PI) / 6,
      o = mesh(foe, prism, gleam, 1.02 * sin(a), 2.16 + 1.02 * cos(a), -0.33);
    o.rotation.z = -a;
    horns.push(o);
  }
}
function wearBoss(i, boss) {
  let c = [0xf5a638, 0x24cdff, 0xffcc75, 0xff462a, 0x9ffffe, 0xd794ff][i];
  regalia.forEach((g, k) => (g.visible = boss && k === i));
  gleam.emissive.setHex(c);
  halo.visible = boss;
  halo.material = gleam;
  for (let m of foeMetal) m.color.setHex(c).lerp(new C(0xffffff), 0.38);
  horns.forEach((o, j) => {
    o.visible = boss && (j % ((i % 3) + 1) === 0 || j === 0);
    o.scale.set(0.119, (0.38 + 0.42 * cos(i + j) ** 2) * (i === 4 ? 1.42 : 1), 0.13);
  });
  Keepers.wear(i, boss && (!fight || fight.boss));
}
function enemyPose(action, dt) {
  if (Keepers.pose(action, dt)) return;
  if (foeMix) {
    if (enemyAnim !== action) {
      enemyClips[enemyAnim]?.fadeOut(0.09);
      enemyAnim = action;
      enemyClips[action]?.reset().fadeIn(0.08).play();
    }
    foeMix.update(dt);
    poised(action, dt);
    enemyGrip.getWorldPosition(enemySword.position);
    foe.worldToLocal(enemySword.position);
    enemySword.rotation.order = 'YXZ';
    let a = fight?.action;
    iron.emissiveIntensity = 1;
    if (a === 'wind' && fight.age < 0.19) {
      enemySword.children[0].material = hot;
    } else enemySword.children[0].material = iron;
  }
}
const strikeRing = new T.RingGeometry(0.945, 1, 88),
  hazards = [],
  pulse = mesh(
    scene,
    strikeRing,
    flat(0xff9040, { transparent: true, side: T.DoubleSide, depthWrite: false }),
    0,
    0,
    0,
    false
  );
pulse.rotation.x = -PI2;
pulse.visible = false;
function zoneAttack(v, rad, time, dmg, delay = 0, inner = 0) {
  let o = mesh(scene, teleDisk, warningMaterial(inner / rad), v.x, floor(v.x, v.z) + 0.102, v.z, false);
  o.rotation.x = -PI2;
  o.scale.setScalar(rad);
  o.visible = delay <= 0;
  hazards.push({ v: v.clone(), o, rad, time, remaining: time + delay, dmg, inner });
}
function clearZone() {
  for (let z of hazards) {
    scene.remove(z.o);
    z.o.material.dispose();
  }
  hazards.length = 0;
}
function clean() {
  clearGait();
  clearZone();
  dimCuts();
  resetExchange();
  hitStop = shake = drawTime = 0;
  move = null;
  guard = dodgeTime = strikeTime = evadeLock = hitStun = guardLock = chainTime = 0;
  queued = sequence = '';
  stam = 100;
  resolve = journey.collected.has('vow0') ? 20 : 0;
  ribbons = [];
  trailMesh.visible = false;
  vel.setScalar(0);
  air = dy = 0;
}
function beginFight(j, optional = false) {
  close();
  clean();
  lock = false;
  $('focusDot').hidden = true;
  let id = gateID(j),
    p = optional ? sidePlace(j) : place(j),
    b = optional ? 'H' : routeTypes[journey.region][j],
    boss = b === 'B',
    elite = b === 'H';
  let maxHp = boss
    ? 920 + journey.region * 158
    : elite
      ? 455 + journey.region * 64
      : 259 + journey.region * 37;
  if (optional) maxHp += 114;
  let maxLife =
    100 +
    (gearOn(0) ? 12 : 0) +
    min(15, [...journey.collected].filter((x) => x.startsWith('cache')).length) +
    (journey.collected.has('vow1') ? 10 : 0);
  fight = {
    p,
    j,
    id,
    boss,
    elite,
    optional,
    max: maxHp,
    hp: maxHp,
    life: maxLife,
    maxLife,
    phase: 1,
    action: 'ready',
    age: 0.63,
    turn: 0,
    poise: 0,
    riposte: 0,
    flash: 0,
    chain: 0,
    immune: 0,
    hazard: 3.6,
    angle: 0,
    pattern: 0,
    streak: 0,
  };
  Rival.start(fight);
  if (gearOn(2)) resolve = min(100, resolve + 25);
  fight.durationPlayed = 0;
  Exhibit.beginDuel(fight);
  foe.visible = true;
  foe.scale.setScalar(boss ? 1.28 : elite ? 1.1 : 0.94);
  wearBoss(journey.region, boss || elite);
  duelZoom = boss ? 1.65 : 0.46;
  combatMix = 0.83;
  eyeHeight = NaN;
  hero.position.copy(p);
  hero.position.z += 3;
  ren.rotation.y = PI;
  yaw = 0;
  tilt = 0.225;
  foe.position.copy(p);
  foe.position.z -= 3.1;
  $('enemy').textContent = optional
    ? 'The unburied'
    : boss
      ? bosses[journey.region]
      : elite
        ? [
            'Salt executioner',
            'Wreck diver',
            'Orchard widow',
            'Kiln master',
            'Frost bailiff',
            'Silent regent',
          ][journey.region]
        : 'The watch of ' + stageName(j);
  if (fight.boons) $('enemy').textContent = fight.boons.wins + 1 + '/6 · ' + $('enemy').textContent;
  $('bossKeys').hidden = !boss;
  $('battle').hidden = false;
  $('art').textContent = '';
  setScore(true);
  refresh();
}
function finishFight(win) {
  let f = fight;
  if (!f) return;
  Rival.end();
  setScore(false);
  fight = null;
  lock = false;
  $('focusDot').hidden = true;
  foe.visible = false;
  clean();
  $('battle').hidden = true;
  if (Exhibit.active) {
    Exhibit.settle(win, f);
    return;
  }
  if (!win) {
    journey.deaths++;
    storeState();
    page(
      provinces[journey.region],
      'The river takes you',
      '<p>' + stageName(f.j) + '</p>' + Rival.summary(f),
      [
        ['Retry', () => beginFight(f.j, f.optional)],
        [
          'Withdraw',
          () => {
            close();
            hero.position.copy(f.p);
            hero.position.z += 4;
          },
        ],
      ]
    );
    return;
  }
  ring(2);
  if (f.optional) {
    collectVow();
    return;
  }
  complete(f.j);
}
function impact(v, power, color) {
  flashLight(v, color, power * 344);
  shockwave = max(shockwave, power * 5);
  hitStop = power > 0.08 ? 0.064 : 0.037;
  shake = power;
  burst(v, 27, color, 2.3);
  tone(132, 0.15, 0.11, 0.32);
  tone(1794, 0.23, 0.062, 0.61);
  swish(0.17, 2130);
}
function wound(n) {
  let f = fight;
  if (!f || f.immune > 0 || dodgeTime > 0.075 || (move?.ultimate && move.progress < 0.84)) return;
  f.immune = 0.49;
  f.life -= n * (prefs.armor === 2 ? 0.87 : 1);
  f.streak = 0;
  resetExchange();
  hitStun = 0.2;
  guard = 0;
  move = null;
  queued = '';
  strikeTime = 0;
  impact(hero.position.clone().add(new V(0, 1, 0)), 0.155, 0xff531d);
  $('blood').animate([{ opacity: prefs.safe ? 0.18 : 0.78 }, { opacity: 0 }], 470);
  if (f.life <= 0) finishFight(false);
}
function harm(n, poise) {
  let f = fight;
  if (!f) return;
  if (f.action === 'stun') n *= 1.51;
  else if (f.action === 'brace') {
    n *= 0.22;
    poise *= 1.7;
    tone(1017, 0.16, 0.062);
  }
  f.poise += poise * (journey.collected.has('vow5') ? 1.18 : 1);
  f.hp -= n;
  f.flash = 0.14;
  if (f.hp <= 0) {
    finishFight(true);
    return;
  }
  if (f.poise >= 100) {
    if (f.action === 'wind') Rival.resolveTurn(f, true);
    f.poise = 0;
    f.action = 'stun';
    f.age = 1.58;
    f.chain = 0;
    f.streak = 0;
    clearZone();
    ring(0);
  }
}
function weapon(dt) {
  stepCounter(dt);
  dodgeTime -= dt;
  guard -= dt;
  strikeTime -= dt;
  drawTime -= dt;
  chainTime -= dt;
  evadeLock -= dt;
  guardLock -= dt;
  if (move) {
    move.progress = 1 - strikeTime / move.duration;
    if (move.ultimate) move.sign = move.progress > 0.39 && move.progress < 0.65 ? -1 : 1;
    if (strikeTime <= 0) move = null;
  }
  if (!move && dodgeTime <= 0 && guard <= 0 && queued) {
    let q = queued,
      b = queuedBeat;
    queued = queuedBeat = '';
    attack(q, b);
  }
  if (!move && guard <= 0 && dodgeTime <= 0)
    stam = min(
      100,
      stam +
        dt * (fight ? 30 + (fight.boons?.breath || 0) + (journey.collected.has('vow4') ? 4 : 0) : 66)
    );
}
function connect() {
  if (!move) return;
  let h = hero.position,
    f = fight,
    m = move;
  let beats = m.ultimate ? cutBeats : [m.style === 'drop' ? 0.51 : 0.39];
  if (m.hits >= beats.length || m.progress < beats[m.hits]) return;
  m.hits++;
  m.ink = strokeInk(hitChain.count + 1);
  slashFX(m);
  swish(0.12, m.style === 'thrust' ? 2345 : m.heavy ? 572 : 1259);
  if (m.ultimate) {
    flashLight(h, 0x76dfff, 37);
    shockwave = 0.82;
    burst(h, 25, 0x7bdcff, 2);
  }
  if (!f) {
    if (!trial) landedStroke();
    fieldCut(h, forward, m);
    return;
  }
  let e = foe.position,
    relative = e.clone().sub(h);
  relative.y = 0;
  let d = relative.length(),
    dot = relative.normalize().dot(forward),
    thrust = m.style === 'thrust';
  if (
    d > (thrust ? 2.92 : m.ultimate ? 3.86 : 2.55) ||
    dot < (thrust ? 0.78 : m.style === 'drop' ? 0.66 : m.ultimate ? -0.77 : 0.19)
  ) {
    clearChain();
    return;
  }
  landedStroke();
  let a = h.clone().lerp(e, 0.72);
  a.y += 1.31;
  if (m.heavy || m.ultimate) {
    burst(e, 19, 0xa2e2fb, 1.44);
    tone(84, 0.31, 0.156, 0.24);
  }
  if (f.action === 'stun') {
    $('art').textContent = 'Riposte   /   ' + m.title;
    tone(1478, 0.38, 0.071, 0.78);
  }
  impact(a, m.heavy ? 0.096 : 0.062, m.ink.getHex());
  resolve = min(100, resolve + (m.ultimate ? 0 : 9));
  f.streak++;
  let bonus = journey.collected.has('vow2') && m.heavy ? 1.09 : 1;
  if (!m.heavy && f.bond === 3) stam = min(100, stam + 4);
  if (f.reversal > 0) {
    f.ripostes++;
    f.reversal = 0;
    bonus *= 1.65;
    burst(a, 31, 0xffdd7d, 2);
    $('art').textContent = 'Reversal · ' + m.title;
  }
  if (m.ultimate && f.bond === 5) bonus *= 1.25;
  harm(
    m.power * bonus * (gearOn(1) ? 1.09 : 1) * (f.boons?.power || 1),
    m.heavy ? (f.bond === 0 ? 23.8 : 17) : 7
  );
}
const patterns = [
  ['cut', 'flurry', 'charge', 'sweep', 'feint'],
  ['wash', 'charge', 'flurry', 'wash', 'cut'],
  ['charge', 'feint', 'charge', 'flurry', 'sweep'],
  ['flurry', 'sweep', 'feint', 'charge', 'flurry'],
  ['frost', 'feint', 'wash', 'charge', 'frost'],
  ['feint', 'charge', 'frost', 'flurry', 'wash', 'sweep'],
];
function windup(f, mode, duration) {
  let e = foe.position,
    h = hero.position;
  f.action = 'wind';
  f.mode = mode;
  f.duration = f.age =
    duration ||
    {
      cut: 0.71,
      flurry: 0.57,
      feint: 1.04,
      charge: 0.78,
      sweep: 0.92,
      wash: 0.94,
      frost: 0.72,
      fall: 1.35,
      fork: 1.12,
      cage: 1.24,
    }[mode] *
      (1.15 - f.phase * 0.136);
  f.aim = h.clone().sub(e).setY(0).normalize();
  f.mark = h.clone();
  let v = f.mark,
    damage = 20 + journey.region * 1.25;
  if (mode === 'sweep' || mode === 'wash')
    zoneAttack(e, mode === 'wash' ? 5.84 : 4.31, f.duration, damage + 8, 0, mode === 'wash' ? 1.95 : 0);
  if (mode === 'frost' || mode === 'wash')
    for (let k = 0; k < 5; k++) {
      let a = (k * TAU) / 5 + f.turn;
      zoneAttack(v.clone().add(new V(sin(a) * 3.4, 0, cos(a) * 3.4)), 1.67, 0.94, damage, 0.11 * k);
    }
  if (mode === 'fall') {
    zoneAttack(v, 2.68, f.duration, damage + 8);
    zoneAttack(v, 5.1, 0.76, damage, f.duration, 2.75);
  }
  if (mode === 'fork') {
    const side = new V(f.aim.z, 0, -f.aim.x);
    for (const sign of [-1, 1])
      zoneAttack(v.clone().addScaledVector(side, sign * 2.85), 2.03, f.duration, damage);
    zoneAttack(v, 1.47, 1, damage, 0.49);
  }
  if (mode === 'cage') {
    zoneAttack(v, 5.9, f.duration, damage, 0, 2.3);
    zoneAttack(v, 2.4, 0.88, damage + 4, f.duration + 0.1);
  }
  if (mode === 'frost') zoneAttack(v, 2.25, 0.69, damage);
  if (mode === 'charge') zoneAttack(v, 1.47, f.duration + 0.52, damage);
  tone(mode === 'feint' ? 187 : 257, 0.24, 0.033, 1.67);
}
function combat(dt) {
  let f = fight;
  if (!f) return;
  let e = foe.position,
    h = hero.position,
    p = f.p;
  let diffV = h.clone().sub(e).setY(0),
    d = diffV.length(),
    dir = d < 0.001 ? new V(-sin(foe.rotation.y), 0, -cos(foe.rotation.y)) : diffV.normalize();
  f.durationPlayed += dt;
  Rival.frame(f, dt);
  f.age -= dt;
  f.flash -= dt;
  f.immune -= dt;
  f.hazard -= dt;
  if (d < 1.31 && dodgeTime <= 0) {
    h.addScaledVector(dir, 1.31 - d);
    collide(h);
  }
  let phase = f.boss
    ? f.hp < f.max * 0.28
      ? 3
      : f.hp < f.max * 0.64
        ? 2
        : 1
    : f.elite && f.hp < f.max * 0.55
      ? 2
      : 1;
  if (phase > f.phase) {
    clearZone();
    if (f.action === 'wind') Rival.resolveTurn(f, d < 3.5);
    flashLight(foe.position, battleTint[journey.region], 44);
    shockwave = 0.69;
    f.phase = phase;
    f.action = 'ready';
    f.age = 1.15;
    f.hazard = max(2.4, f.hazard);
    f.chain = 0;
    ring(0);
    zoneAttack(e, 5.3, 1.14, 26);
    shake = 0.11;
  }
  if (f.boss && f.hazard < 0 && f.action === 'ready') {
    Rival.signature(f, h);
  }
  for (let i = hazards.length - 1; i >= 0; i--) {
    let z = hazards[i];
    z.remaining -= dt;
    let a = 1 - z.remaining / z.time;
    z.o.visible = a >= 0;
    z.o.material.uniforms.age.value = clamp(a);
    if (a >= 1) {
      discharge(z);
      let distH = dist(h.x, h.z, z.v);
      burst(z.o.position, 17, 0x50ccff, 2.5);
      scene.remove(z.o);
      z.o.material.dispose();
      hazards.splice(i, 1);
      if (distH < z.rad && distH >= z.inner && air < 0.51) wound(z.dmg);
      if (!fight) return;
    }
  }
  let action = 'Sword_Idle';
  if (f.action === 'cast') {
    action = 'Sword_Block';
    foe.rotation.y = atan2(dir.x, dir.z);
    if (f.age <= 0) {
      f.action = 'ready';
      f.age = 0.32;
    }
  } else if (f.action === 'ready') {
    f.poise = max(0, f.poise - dt * 3.5);
    foe.rotation.y = atan2(dir.x, dir.z);
    if (d > 1.86) {
      let sp = (f.boss ? 3.91 : 3.1) + 0.19 * journey.region + 0.32 * f.phase;
      const style = f.boss ? journey.region : 0;
      sp *= [1, 1.11, 0.95, 0.84, 1.19, 1.05][style];
      e.addScaledVector(dir, dt * sp);
      e.addScaledVector(
        new V(dir.z, 0, -dir.x),
        dt * [1.64, 2.8, 3.08, 0.42, 0.94, 2.32][style] * sin(clock * (1.5 + style * 0.3))
      );
      action = d > 4 ? 'Run' : 'Walk';
    }
    if (f.age <= 0) {
      if ((f.boss || f.elite) && f.streak >= 3 && d < 3.2) {
        f.action = 'brace';
        f.age = 0.42;
        f.streak = 0;
      } else if (d < 3.22 || (d < 9 && f.boss) || (d < 7 && f.elite)) {
        let pat = patterns[journey.region],
          mode = f.boss
            ? pat[f.turn % pat.length]
            : f.elite
              ? pat[(f.turn + 2) % pat.length]
              : f.turn % 3 === 1
                ? 'flurry'
                : 'cut';
        f.turn++;
        if (d > 3.49 && ['cut', 'feint', 'flurry'].includes(mode)) mode = 'charge';
        mode = Rival.select(f, mode, d <= 3.49);
        f.chain = mode === 'flurry' ? f.phase + (f.boss ? 1 : 0) : 0;
        windup(f, mode);
      }
    }
  } else if (f.action === 'brace') {
    action = 'Sword_Block';
    if (f.age <= 0) windup(f, 'cut', 0.42);
  } else if (f.action === 'wind') {
    action =
      f.mode === 'charge'
        ? 'Crouch_Fwd_Loop'
        : f.mode === 'feint' && f.age > 0.46
          ? 'Sword_Attack'
          : 'Sword_Block';
    foe.rotation.y = atan2(f.aim.x, f.aim.z);
    gleam.emissiveIntensity = 1.2 + 5 * pow(1 - clamp(f.age / f.duration), 2);
    if (f.mode === 'charge' && f.age < 0.19)
      e.lerp(f.mark.clone().addScaledVector(f.aim, -1.12), min(1, dt * 19));
    if (f.age <= 0) {
      Rival.resolveTurn(f, d < 3.5);
      let mode = f.mode;
      f.action = 'rest';
      f.age = f.chain > 0 ? 0.115 : f.boss ? 0.6 - 0.069 * f.phase : 0.81;
      swish(0.18, 850);
      let landed = d < 3.28 && dir.dot(f.aim) > 0.04;
      if (mode === 'charge') {
        let offset = h.clone().sub(e).setY(0);
        landed = offset.length() < 2.4 && offset.normalize().dot(f.aim) > 0.18;
      }
      if (
        landed &&
        !['wash', 'sweep', 'frost', 'fork', 'cage', 'fall'].includes(mode) &&
        dodgeTime > 0.075
      )
        Rival.perfect(f);
      if (
        landed &&
        !['wash', 'sweep', 'frost', 'fork', 'cage', 'fall'].includes(mode) &&
        dodgeTime <= 0.075
      ) {
        if (guard > 0 && forward.dot(dir) < -0.18) {
          f.action = 'stun';
          f.age = 0.87;
          f.chain = 0;
          stam = min(100, stam + 26);
          resolve = min(100, resolve + 25);
          guardLock = 0;
          if (f.bond === 1) f.life = min(f.maxLife, f.life + 6);
          $('art').textContent = 'Deflection';
          tone(2360, 0.53, 0.069, 0.86);
          shockwave = 0.75;
          impact(
            h
              .clone()
              .lerp(e, 0.5)
              .add(new V(0, 1.2, 0)),
            0.074,
            0xafffff
          );
          harm(19, 36);
        } else wound((f.boss ? 24 : f.elite ? 20 : 16) + journey.region * 1.68 + f.phase * 1.8);
        if (!fight) return;
      }
    }
  } else {
    action = f.action === 'stun' ? 'Hit_Chest' : 'Sword_Regular_A';
    gleam.emissiveIntensity = 0.8;
    if (f.age <= 0) {
      if (f.chain > 0) {
        f.chain--;
        windup(f, 'cut', 0.35 + 0.06 * sin(f.turn + f.chain));
      } else {
        f.action = 'ready';
        f.age = f.boss ? 0.13 : 0.31;
      }
    }
  }
  e.y = floor(e.x, e.z);
  echo.rotation.x = f.flash > 0 ? -0.13 : 0;
  halo.rotation.z += dt * 0.7;
  enemyPose(action, dt);
  if (f.renderPhase !== f.phase || f.renderAction !== f.action || f.renderLife !== f.life) {
    f.renderPhase = f.phase;
    f.renderAction = f.action;
    f.renderLife = f.life;
    $('phase').textContent = '◆ '.repeat(f.phase);
    $('battle').style.setProperty(
      '--sigil',
      '#' + battleTint[journey.region].toString(16).padStart(6, '0')
    );
    $('battle').dataset.phase = f.phase;
    $('battle').dataset.stun = f.action === 'stun';
    $('battle').dataset.critical = f.life < f.maxLife * 0.29;
  }
  $('bossHp').style.width = (100 * f.hp) / f.max + '%';
  $('guardHp').style.width = f.poise + '%';
  $('health').style.width = (100 * f.life) / f.maxLife + '%';
  $('will').style.width = resolve + '%';
  $('breath').style.width = stam + '%';
}
