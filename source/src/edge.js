// Input sequence decides power, timing and reach. Direction variations use a separate shuffle
// so changing the animation can never change a puzzle, a combat roll or target selection.
const hitChain = { count: 0, remaining: 0, window: 1.65, flash: 0 };
let previousCut = '',
  cutBag = [],
  queuedBeat = '',
  lastChainFrame = -1;
const slashWhite = new C(0xf7fcff),
  slashHoney = new C(0xffb32f);
const strokeInk = (n) => slashWhite.clone().lerp(slashHoney, clamp((n - 1) / 7));
function clearChain() {
  hitChain.count = hitChain.remaining = hitChain.flash = 0;
  $('counter').hidden = true;
  lastChainFrame = -1;
}
function landedStroke() {
  let n = ++hitChain.count;
  hitChain.remaining = hitChain.window;
  hitChain.flash = 0.16;
  $('counter').hidden = false;
  $('hits').textContent = n;
  $('chainType').textContent = fight ? (n === 1 ? 'Hit' : 'Hits') : 'Chain';
  $('counter').style.setProperty('--ink', '#' + strokeInk(n).getHexString());
  stepCounter(0);
}
function stepCounter(dt) {
  let a = hitChain;
  if (!a.count) return;
  a.remaining -= dt;
  if (a.remaining <= 0) {
    clearChain();
    return;
  }
  a.flash = max(0, a.flash - dt);
  if (dt > 0 && lastChainFrame === frame) return;
  lastChainFrame = frame;
  $('chainLife').style.transform = 'scaleX(' + clamp(a.remaining / a.window) + ')';
  $('counter').style.opacity = String(clamp(a.remaining * 4));
  $('hits').style.transform = 'scale(' + (1 + (prefs.safe ? 0 : 0.93 * a.flash)) + ')';
}
function selectCut(style, beat) {
  if (style === 'thrust' || style === 'drop') {
    previousCut = style;
    return style;
  }
  if (!cutBag.length) cutBag = ['ascend', 'descend', 'sweep', 'cross'];
  // Early taps favor lifting the blade, measured taps favor a descending stroke.
  let prefer =
    beat === 'early' ? 'ascend' : beat === 'late' ? 'descend' : style === 'rise' ? 'cross' : 'sweep';
  let valid = cutBag.filter((k) => k !== previousCut);
  if (!valid.length) valid = cutBag;
  let key =
    valid.includes(prefer) && Math.random() < 0.62
      ? prefer
      : valid[Math.floor(Math.random() * valid.length)];
  cutBag.splice(cutBag.indexOf(key), 1);
  previousCut = key;
  return key;
}
const cutBeats = [0.28, 0.51, 0.73];
function strikePlane(m, index) {
  return m.ultimate ? ['sweep', 'ascend', 'descend'][index] : m.plane;
}
function poseCut(m, t, dir, hand) {
  let i = m.ultimate ? (t < 0.395 ? 0 : t < 0.62 ? 1 : 2) : 0;
  let plane = strikePlane(m, i),
    mid = m.ultimate ? cutBeats[i] : m.style === 'drop' ? 0.51 : 0.39;
  let w = m.ultimate ? 0.112 : m.heavy ? 0.288 : 0.231;
  let p = smooth(mid - w, mid + w, t),
    u = m.sign * (p - 0.5) * 3.41;
  if (plane === 'thrust') {
    let e = smooth(0.145, 0.415, t) * (1 - 0.64 * smooth(0.58, 0.97, t));
    dir.set(-0.034, 0.077, 1);
    hand.set(-0.21, 1.18, -0.12 + 0.91 * e);
  } else if (['drop', 'descend', 'ascend'].includes(plane)) {
    let up = plane === 'ascend',
      heavy = plane === 'drop';
    let q = up ? p : 1 - p,
      a = mix(-1.03, heavy ? 1.52 : 1.36, q);
    dir.set((heavy ? -0.055 : 0.19 * m.sign) * sin(2.3 * a), sin(a), cos(a));
    hand.set(-0.09 + 0.099 * sin(u), 0.74 + q * 1.08, 0.25 + 0.38 * cos(a));
  } else {
    let y = plane === 'cross' ? (p - 0.5) * 1.41 : (0.38 - p) * 0.34;
    dir.set(sin(u), y, cos(u));
    hand.set(0.53 * sin(u), 1.15 + y * 0.49 + 0.085 * cos(u), 0.31 + 0.36 * cos(u));
  }
}
function resetExchange() {
  clearChain();
  sequence = queued = queuedBeat = '';
  chainTime = 0;
}
// Reusable tapered arcs. Their tips and filaments brighten gradually with the chain.
const arcPool = [];
function arcSlot() {
  let entry = arcPool.find((a) => !a.g.visible);
  if (entry) return entry;
  if (arcPool.length >= 5) return arcPool[0];
  let geo = new T.BufferGeometry(),
    ix = [];
  for (let k of ['position', 'color'])
    geo.setAttribute(
      k,
      new T.BufferAttribute(new Float32Array(41 * 5 * 3), 3).setUsage(T.DynamicDrawUsage)
    );
  for (let k = 0; k < 40; k++)
    for (let j = 0; j < 4; j++) {
      let a = k * 5 + j;
      ix.push(a, a + 1, a + 5, a + 1, a + 6, a + 5);
    }
  geo.setIndex(ix);
  let mat = flat(0xffffff, {
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    transparent: true,
    vertexColors: true,
    depthWrite: false,
  });
  let g = mesh(scene, geo, mat, 0, 0, 0, false);
  g.frustumCulled = false;
  g.visible = false;
  entry = { g, age: 0 };
  arcPool.push(entry);
  return entry;
}
function slashFX(m) {
  let slot = arcSlot(),
    g = slot.g,
    a = g.geometry.attributes;
  let kind = strikePlane(m, m.hits - 1),
    vert = ['ascend', 'descend', 'drop'].includes(kind);
  let col = m.ink,
    dir = m.sign,
    heavy = m.heavy;
  for (let k = 0; k <= 40; k++) {
    let s = k / 40,
      f = Math.pow(max(0, sin(s * PI)), 0.71),
      w = (heavy ? 0.34 : 0.228) * f;
    for (let j = 0; j < 5; j++) {
      let i = k * 5 + j,
        fade = [0, 0.27, 1.91, 2.95, 0][j] * f;
      let r0 = [-0.99, -0.38, -0.08, 0, 0.12][j] * w;
      let x, y, z;
      if (kind === 'thrust') {
        x = 0.044 * sin(6.28 * s) + r0 * 0.44;
        y = 0.09 * cos(PI * s) + r0 * 0.24;
        z = 0.32 + 2.73 * s;
      } else if (vert) {
        let t = kind === 'ascend' ? s : 1 - s,
          b = mix(-0.64, 1.29, t),
          r = 2.17 + r0;
        x = 0.157 * dir * sin(2 * b) - 0.09;
        y = 0.045 + (1.68 + r0) * sin(b);
        z = r * cos(b);
      } else {
        let theta = (s - 0.5) * 2.79 * dir,
          r = 2.33 + r0;
        x = r * sin(theta);
        z = r * cos(theta);
        y = kind === 'cross' ? (s - 0.5) * 1.87 : (0.5 - s) * 0.55 + 0.11 * sin(s * PI);
      }
      a.position.setXYZ(i, x, y, z);
      a.color.setXYZ(i, col.r * fade, col.g * fade, col.b * fade);
    }
  }
  a.position.needsUpdate = a.color.needsUpdate = true;
  g.position.copy(hero.position);
  g.position.y += 1.21;
  g.rotation.y = ren.rotation.y;
  g.visible = true;
  g.material.opacity = prefs.safe ? 0.44 : 0.87;
  g.scale.setScalar(0.89);
  slot.age = 0;
  if (!cuts.includes(slot)) cuts.push(slot);
}
function decay(dt) {
  for (let i = cuts.length - 1; i >= 0; i--) {
    let slot = cuts[i],
      u = (slot.age += dt) / 0.265;
    slot.g.scale.setScalar(0.89 + 0.22 * u);
    slot.g.material.opacity = pow(1 - clamp(u), 1.62) * (prefs.safe ? 0.46 : 1);
    if (u >= 1) {
      slot.g.visible = false;
      cuts.splice(i, 1);
    }
  }
}
function dimCuts() {
  for (let a of cuts) a.g.visible = false;
  cuts.length = 0;
}
