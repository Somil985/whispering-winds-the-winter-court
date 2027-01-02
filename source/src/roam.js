// Interactions resolve against a live province, never a pass number inferred from distance.
const Roam = (() => {
  const sky = ['Blue hour', 'Apricot dawn', 'Violet dusk'];
  function name(p) {
    if (p.name) return p.name;
    if (p.k === 'seal') return stageName(p.j);
    if (p.k === 'side') return p.j === 8 ? 'The unburied' : p.j % 2 ? tasks[p.j][0] : 'Stone garden';
    if (p.k === 'letter') return 'Lost letter';
    if (p.k === 'exit')
      return journey.region === 5 ? 'Winter Court' : 'Passage to ' + provinces[journey.region + 1];
    return p.k === 'cache' ? 'Offering' : 'Trailhead';
  }
  function done(p) {
    const j = p.j,
      id = gateID(j);
    switch (p.k) {
      case 'seal':
        return journey.cleared.has(id);
      case 'side':
        return j === 8
          ? journey.collected.has('vow' + journey.region)
          : j % 2
            ? journey.collected.has('branch' + id)
            : journey.tales.has(journey.region * 4 + j / 2);
      case 'letter':
        return journey.extra.letters.includes(journey.region);
      case 'cache':
        return journey.collected.has('cache' + id);
      case 'camp':
        return expedition().known.includes(p.key);
      default:
        return expedition().prizes.includes(p.key);
    }
  }
  function target() {
    const w = province(),
      f = expedition(),
      h = hero.position;
    let p = w.nodes.find((p) => p.key === f.pin);
    if (
      p &&
      !['exit', 'seal', 'letter', 'camp', 'roost', 'range', 'lake', 'side', 'cache', 'myth'].includes(
        p.k
      )
    )
      p = null;
    if (p && Frontier.dist2(h.x, h.z, p) < 10 && done(p)) {
      f.pin = null;
      p = null;
    }
    if (!p) p = w.seals.find((s) => !done(s)) || w.exit;
    return { j: p.j, k: p.k, name: name(p), p: groundPoint(p), node: p };
  }
  function focus(h) {
    if (fight || trial || movie || Wings.active || air > 0.8) return null;
    const w = province(),
      p = w.near(h.x, h.z, w.nodes),
      k = p.k,
      d = Frontier.dist2(h.x, h.z, p);
    if (k === 'start' || d >= (k === 'lake' ? 42 : 18)) return null;
    if ((k === 'cache' || k === 'letter') && done(p)) return null;
    if (k === 'exit' && !journey.cleared.has(gateID(9))) return null;
    const label =
      k === 'seal'
        ? done(p)
          ? 'Revisit seal'
          : p.j === 9 && Frontier.beforeBoss(journey.cleared, journey.region) < 9
            ? 'Read the ward'
            : Rites.grid(routeTypes[journey.region][p.j])
              ? 'Choose passage'
              : 'DHB'.includes(routeTypes[journey.region][p.j])
                ? 'Draw blade'
                : 'Touch seal'
        : k === 'myth'
          ? 'Wild tale'
          : k === 'camp'
            ? 'Rest at camp'
            : k === 'range'
              ? 'Spirit archery'
              : k === 'roost'
                ? 'Take wing'
                : k === 'lake'
                  ? 'Fish the ice'
                  : k === 'letter'
                    ? 'Unfold the letter'
                    : k === 'cache'
                      ? 'Take offering'
                      : k === 'exit'
                        ? 'Cross'
                        : name(p);
    return { node: p, j: p.j, key: k === 'seal' ? 'altar' : k, label };
  }
  function track(p) {
    expedition().pin = p.key;
    close();
    setBeacon(true, null);
  }
  function activate(row) {
    const p = row.node;
    if (!p) return false;
    if (p.k === 'myth') {
      Myths.open(p);
      return true;
    }
    if (p.k === 'camp') {
      camp(p);
      return true;
    }
    if (['roost', 'range', 'lake'].includes(p.k)) {
      Hunts.open(p);
      return true;
    }
    if (p.k === 'seal' && p.j === 9 && !done(p)) {
      const n = Frontier.beforeBoss(journey.cleared, journey.region);
      if (n < 9) {
        page(
          'The keeper’s ward',
          stageName(9),
          '<p>' +
            n +
            ' of 9 memories recovered. Break the remaining seals in any order to face ' +
            bosses[journey.region] +
            '.</p>',
          [
            ['Province map', openTrail],
            ['Leave', close],
          ]
        );
        return true;
      }
    }
    if (p.k === 'cache' && Frontier.award(expedition(), p.key)) row.amber = true;
    return false;
  }
  function chooseMode() {
    const changing = openLand ? 'Original roads' : 'Open provinces';
    page(
      'Travel style',
      changing,
      '<p>' +
        (openLand
          ? 'Walk the original northbound trails with their gates and bridges.'
          : 'Go off the path, explore ten sites in any order, fly between landmarks and find camps.') +
        ' Your current province, memories and progress carry over. You will arrive at the first unfinished crossing or the keeper.</p>',
      [
        [
          'Travel',
          () => {
            let j =
              Array.from({ length: 10 }, (_, i) => i).find((i) => !journey.cleared.has(gateID(i))) ?? 9;
            Wings.reset();
            openLand = !openLand;
            expedition().open = openLand;
            expedition().pin = null;
            relocate(journey.region, j);
            toast(changing);
          },
        ],
        ['Stay here', close],
      ]
    );
  }
  function discover(dt) {
    if (!openLand || fight || movie || trial || Wings.active || air > 0.8) return;
    const w = province(),
      h = hero.position,
      f = expedition();
    const p = w.near(h.x, h.z, w.nodes);
    if (Frontier.dist2(h.x, h.z, p) < 15 * 15 && !f.known.includes(p.key)) {
      f.known.push(p.key);
      if (p.k === 'camp' || p.k === 'roost' || p.k === 'range' || p.k === 'lake') {
        toast(name(p) + ' · Discovered');
        ringNote(2);
      }
      storeState();
    }
  }
  function fast(p) {
    if (!expedition().known.includes(p.key) && !done(p)) return;
    Wings.reset();
    close();
    travelVeil();
    clean();
    const q = groundPoint(p);
    q.z += p.k === 'camp' ? 2 : 5;
    hero.position.set(q.x, floor(q.x, q.z), q.z);
    ren.rotation.y = PI;
    yaw = 0;
    tilt = 0.26;
    eyeHeight = NaN;
    lastPass = -1;
    expedition().pin = null;
    stream(true);
    refresh();
    camera(0.2);
    storeState();
  }
  function craft(p) {
    const f = expedition();
    page(
      'Camp forge  /  ' + Frontier.balance(f) + ' amber',
      'Tempered gifts',
      '<p class="minor">Recover amber at offerings, seals and field challenges. Each piece is made once. All gifts work together in open provinces.</p><div id="craftGear"></div>',
      [['Back', () => camp(p)]]
    );
    const host = $('craftGear');
    Frontier.rewards.forEach((s, i) => {
      const b = document.createElement('button');
      const owned = f.gear.includes(i);
      b.innerHTML =
        '<b>' +
        s +
        '</b><span>' +
        Frontier.gifts[i] +
        '</span><small>' +
        (owned ? 'Forged' : Frontier.price[i] + ' amber') +
        '</small>';
      b.disabled = owned || Frontier.balance(f) < Frontier.price[i];
      b.onclick = () => {
        if (Frontier.craft(f, i)) {
          ring(2);
          storeState();
          craft(p);
        }
      };
      host.append(b);
    });
  }
  function camp(p) {
    const f = expedition();
    page(
      'Waystation  /  ' + sky[f.sun],
      name(p),
      '<p>' +
        Frontier.balance(f) +
        ' amber · ' +
        f.gear.length +
        ' of 6 gifts forged</p><p class="minor">Spend amber on permanent equipment. Rest to change the light, or listen to the ferryman’s account.</p>',
      [
        ['Forge gifts', () => craft(p)],
        ['Wing colors', () => Myths.dyes(p)],
        ['The ferryman', () => Ferryman.visit(p)],
        [
          'Rest until ' + sky[(f.sun + 1) % 3],
          () => {
            f.sun = (f.sun + 1) % 3;
            close();
            travelVeil();
            storeState();
            toast(sky[f.sun]);
          },
        ],
        ['Ink bonds', () => Routes.bind(() => camp(p))],
        ['Province map', openTrail],
        ['Leave', close],
      ]
    );
  }
  function progress() {
    const f = expedition(),
      w = province();
    return (
      '<p>' +
      Frontier.beforeBoss(journey.cleared, journey.region) +
      ' / 9 memories · ' +
      Frontier.balance(f) +
      ' amber · ' +
      f.gear.length +
      ' gifts</p>' +
      '<p class="minor">Press N or tap the compass to choose a destination. Glide with H or the wing button. Seals can be opened in any order. Memories play in story order.</p>'
    );
  }
  function chronological(i = journey.region) {
    return openLand || expedition().prizes.some((id) => Math.floor(id / 40) === i && id % 40 < 10);
  }
  function replay(j) {
    const q = gateID(j);
    if (!journey.seen.has(q) && chronological()) {
      toast('Memory still sealed · open more crossings');
      return;
    }
    sceneStart(stageName(j), script[journey.region][j], () => {}, false, j);
  }
  function release(j) {
    const w = province(),
      p = w.seals[j];
    Frontier.award(expedition(), p.key);
    if (expedition().pin === p.key) expedition().pin = null;
    if (!expedition().known.includes(p.key)) expedition().known.push(p.key);
    // A memory belongs to a chapter, not to the player's order of traversal.
    let slot = j === 9 ? 9 : (w.seals.find((s) => s.j !== 9 && !journey.seen.has(gateID(s.j)))?.j ?? j);
    journey.seen.add(gateID(slot));
    storeState();
    sceneStart(
      stageName(slot),
      script[journey.region][slot],
      () => {
        storeState();
        if (j === 9) court();
        else toast('Memory ' + (slot + 1) + ' / 9 · Amber received');
      },
      false,
      slot
    );
  }
  return {
    chronological,
    name,
    done,
    target,
    focus,
    activate,
    track,
    fast,
    chooseMode,
    discover,
    camp,
    progress,
    replay,
    release,
  };
})();

// Flight is opt-in. The same direction inputs, camera and collision map remain in use.
const Wings = (() => {
  let active = false,
    lift = 0;
  const frame = group(hero),
    blades = [];
  const cloth = new T.MeshStandardMaterial({
    color: 0x7db8d6,
    side: T.DoubleSide,
    roughness: 0.35,
    metalness: 0.4,
    emissive: 0x103461,
    flatShading: true,
  });
  const gilt = new T.MeshStandardMaterial({
    color: 0xffdd91,
    metalness: 0.6,
    roughness: 0.26,
    emissive: 0x653614,
    side: T.DoubleSide,
  });
  frame.visible = false;
  for (let sign of [-1, 1]) {
    let wing = group(frame);
    blades.push(wing);
    for (let k = 0; k < 6; k++) {
      const r = 3.12 - 0.22 * k,
        v = 1.16 - 0.45 * k;
      const pos = [
        0.02,
        0,
        0.16,
        sign * (r - 0.64),
        0.14,
        v - 0.22,
        sign * r,
        0.33,
        v,
        sign * (r - 0.27),
        0.2,
        v + 0.37,
      ];
      let segment = mesh(wing, geo(pos, null, [0, 1, 2, 0, 2, 3]), k % 3 === 2 ? gilt : cloth);
      segment.position.y = k * 0.018;
      let spine = mesh(wing, unitBox, gilt);
      const delta = new V(sign * r, 0.33, v);
      spine.position.copy(delta).multiplyScalar(0.5);
      spine.quaternion.setFromUnitVectors(up, delta.clone().normalize());
      spine.scale.set(0.023, delta.length(), 0.03);
    }
  }
  function reset() {
    active = false;
    lift = 0;
    frame.visible = false;
    air = dy = 0;
    $('soar').setAttribute('aria-pressed', 'false');
  }
  function toggle() {
    if (!openLand || paused || movie || fight || (trial && !trial.flight)) return;
    active = !active;
    move = null;
    guard = dodgeTime = 0;
    queued = '';
    dy = 0;
    if (active) {
      const dye = expedition().dye;
      cloth.color.setHex(dye < 0 ? 0x7db8d6 : Legends.tales[dye][5]);
      cloth.emissive.copy(cloth.color).multiplyScalar(0.37);
      tilt = max(tilt, 0.32);
      lift = Math.max(air, 0.16);
      swish(0.34, 720);
    } else {
      air = lift;
      lift = 0;
      frame.visible = false;
      swish(0.29, 332);
    }
    $('soar').setAttribute('aria-pressed', String(active));
  }
  function fly(dt, h) {
    lift = damp(lift, 5.9 + 0.55 * sin(clock * 1.5), 2.5, dt);
    dy = 0;
    air = lift;
    frame.visible = true;
    frame.position.y = 2.05;
    frame.rotation.y = ren.rotation.y;
    frame.rotation.z = damp(frame.rotation.z, clamp(turn * 0.112, -0.46, 0.46), 8, dt);
    blades[0].rotation.z = 0.15 * cos(clock * 4);
    blades[1].rotation.z = -blades[0].rotation.z;
    if (frameCount !== frameTime()) {
      frameCount = frameTime();
      if (frameCount % 2 === 0)
        burst(h, 1, expedition().dye < 0 ? 0x9de6ff : Legends.tales[expedition().dye][5], 0.68);
    }
  }
  let frameCount = -1;
  const frameTime = () => Math.floor(clock * 40);
  $('soar').onclick = toggle;
  return {
    toggle,
    reset,
    fly,
    get active() {
      return active;
    },
  };
})();
