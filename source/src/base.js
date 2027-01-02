const { T, GLTFLoader } = WindsEngine;
const $ = (id) => document.getElementById(id),
  { sin, cos, abs, min, max, pow, hypot, sqrt, atan2, PI } = Math,
  TAU = PI * 2,
  V = T.Vector3,
  C = T.Color;
const touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('touch', touch);
let seed = 5783;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const r = (a, b) => a + (b - a) * rnd(),
  pick = (a) => a[Math.floor(a.length * rnd())],
  clamp = (x, a = 0, b = 1) => max(a, min(x, b)),
  smooth = (a, b, n) => {
    let x = clamp((n - a) / (b - a));
    return x * x * (3 - 2 * x);
  },
  dist = (x, z, p) => hypot(x - p.x, z - p.z);

const prefs = {
  map: true,
  beacon: false,
  cinema: true,
  grain: true,
  safe: false,
  contrast: false,
  shakeLevel: 1,
  adaptive: true,
  gain: 1,
  distance: 4.5,
  voice: true,
  volume: 0.75,
  armor: 1,
  coat: 0,
  hem: 1,
  scarf: true,
  scale: 1,
  wind: 1,
  revX: false,
  revY: false,
  shake: true,
  shadows: true,
  bloom: true,
};
let muted = false,
  paused = true,
  movie = null,
  fight = null,
  keys = {},
  stickX = 0,
  stickY = 0,
  yaw = 0,
  tilt = 0.125,
  air = 0,
  dy = 0,
  prev = 0,
  active = null,
  clock = 0;
const SAVE = StorageSlots.key,
  PI2 = PI / 2,
  upV = new V(0, 1, 0),
  mix = (x, y, t) => x + (y - x) * t,
  damp = (x, y, k, dt) => mix(x, y, 1 - Math.exp(-dt * k)),
  diff = (a, b) => atan2(sin(a - b), cos(a - b));
const slots = StorageSlots.create(
  () => localStorage,
  () => Exhibit.active
);
let saved = slots.campaign();
const displaySaved = saved || slots.display();
Object.assign(prefs, StorageSlots.displayPrefs(prefs, displaySaved?.prefs));
let journey = Journey.create(saved || {});
let openLand = false;
const province = () => Frontier.world(journey.region),
  expedition = () => journey.extra.front,
  gearOn = (i) => openLand && expedition().gear.includes(i),
  groundPoint = (p) => new V(p.x, floor(p.x, p.z), p.z);
const canvas = $('world'),
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
    alpha: false,
  }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(55, 1, 0.055, 250),
  time = { value: 0 },
  windClock = { value: 0 };
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const levels = ['Low', 'Medium', 'High', 'Ultra'];
let quality = Number.isInteger(displaySaved?.q) ? clamp(displaySaved.q, 0, 3) : touch ? 0 : 1,
  res = 1,
  frame = 0;
function size() {
  const w = innerWidth,
    h = innerHeight;
  cam.aspect = w / h;
  cam.fov = cam.aspect < 0.88 ? 69 : cam.aspect > 2 ? 54 : 58;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(
    min(
      devicePixelRatio,
      [1, 1.35, 1.65, 2][quality],
      sqrt([430000, 1080000, 1860000, 3200000][quality] / (w * h))
    ) *
      res *
      clamp(prefs.scale, 0.55, 1.15)
  );
  renderer.setSize(w, h, false);
}
size();
addEventListener('resize', size);
const add = (parent, obj, x = 0, y = 0, z = 0) => {
    parent.add(obj);
    obj.position.set(x, y, z);
    return obj;
  },
  group = (parent, ...p) => add(parent, new T.Group(), ...p),
  flat = (color, other = {}) => new T.MeshBasicMaterial({ color, ...other }),
  lit = (color, other = {}) => new T.MeshLambertMaterial({ color, ...other }),
  mesh = (parent, g, m, x, y, z, cast = true) => {
    let o = add(parent, new T.Mesh(g, m), x, y, z);
    o.castShadow = cast;
    o.receiveShadow = true;
    return o;
  },
  geo = (pts, colors, idx, uv) => {
    let g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    if (colors) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    if (idx) g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
function paint(n, fn) {
  let c = document.createElement('canvas');
  c.width = c.height = n;
  fn(c.getContext('2d'), n);
  let tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
const url = (f) => window.FOREST_ASSETS?.[f] || f;
function tex(f) {
  let t = new T.TextureLoader().load(url('assets/' + f + '.jpg'), undefined, () => {
    t.image = paint(4, (x) => {
      x.fillStyle = '#82775d';
      x.fillRect(0, 0, 4, 4);
    }).image;
    t.needsUpdate = true;
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
let soil = tex('forest_ground_04'),
  dirt = tex('brown_mud_leaves_01'),
  bark = tex('bark_willow_02');
const unitBox = new T.BoxGeometry(),
  stick = new T.CylinderGeometry(1, 1, 1, 9),
  trunk = new T.CylinderGeometry(0.65, 1, 1, 9),
  pebble = new T.DodecahedronGeometry(1, 0),
  ball = new T.SphereGeometry(1, 10, 7),
  basic = lit(0xffffff),
  shine = flat(0xffffff),
  wood = lit(0xffffff, { map: bark }),
  two = lit(0xffffff, { side: T.DoubleSide }),
  batches = new Map(),
  dummy = new T.Object3D(),
  up = new V(0, 1, 0),
  blocks = [];
const brass = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.68, roughness: 0.22 });
function put(g, m, col, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, q = null) {
  if (m === basic && (col === 0xe5ac44 || col === 0x936432)) m = brass;
  let key = g.id + '_' + m.id;
  if (!batches.has(key)) batches.set(key, { g, m, items: [] });
  dummy.position.set(x, y, z);
  dummy.scale.set(w, h, d);
  if (q) dummy.quaternion.copy(q);
  else dummy.rotation.set(rx, ry, rz);
  dummy.updateMatrix();
  batches.get(key).items.push([dummy.matrix.clone(), new C(col)]);
}
const box = (col, ...a) => put(unitBox, basic, col, ...a),
  orb = (col, ...a) => put(ball, basic, col, ...a),
  post = (col, x, y, z, w, h) => put(stick, basic, col, x, y, z, w, h, w),
  stone = (x, y, z, w, h, d, c = 0x778376) =>
    put(pebble, basic, c, x, y, z, w, h, d, r(-0.34, 0.34), r(0, 6), r(-0.22, 0.22)),
  block = (x, z, b, h = 4) => blocks.push({ x, z, b, h: land(x, z) + h });
function beam(c, a, b, width, mat = basic, g = stick) {
  let v = new V(...b),
    p = new V(...a),
    dir = v.clone().sub(p),
    mid = p.lerp(v, 0.5);
  put(
    g,
    mat,
    c,
    ...mid.toArray(),
    width,
    dir.length(),
    width,
    0,
    0,
    0,
    new T.Quaternion().setFromUnitVectors(up, dir.normalize())
  );
}

// The First Chime
const curves = {
  crest:
    'M12 1Q11 7 5 8L2 12L6 17Q10 17 12 23Q13 18 19 16L22 12L18 8Q13 7 12 1ZM5 13Q7 8 10 12T16 12Q18 9 19 11M5 10Q8 6 11 10T17 10M7 15Q10 13 12 15T17 14',
  map: 'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
  journal: 'M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21M5 8Q7 8 9 9M5 12Q7 12 9 13',
  pause: 'M8 5V19M16 5V19',
  leap: 'M5 11L12 4L19 11M12 4V17M5 20H19',
  back: 'M5 5L19 19M19 5L5 19',
  chime: 'M3 8H16C22 8 20 1 16 3Q14 4 15 5M1 12H20M5 16H13C19 16 17 23 13 21Q11 20 12 19',
  River: 'M3 7Q6 4 9 7T15 7T21 7M3 12Q6 9 9 12T15 12T21 12M3 17Q6 14 9 17T15 17T21 17',
  Leaf: 'M6 18Q-1 4 21 3Q21 23 6 18M3 21L15 9M10 14V10M10 14H15',
  Sparrow: 'M2 7Q7 6 12 13Q16 5 22 6L14 14L10 19L11 14Z',
};
function icon(k) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (k == 'crest' ? 1.05 : k == 'pause' ? 3.2 : 1.65) +
    '" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    curves[k] +
    '"/></svg>'
  );
}
for (let n in curves) if ($(n)) $(n).innerHTML = icon(n);

// Environmental sound effects, synthesized locally after a gesture.
let ctx,
  volume,
  noise,
  brook,
  birdIn = 2;
function sound() {
  if (!ctx && window.AudioContext && navigator.userActivation?.hasBeenActive) {
    try {
      ctx = new AudioContext();
      volume = ctx.createGain();
      volume.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      let samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      for (let f of [370, 1650]) {
        let s = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          gain = ctx.createGain();
        s.buffer = noise;
        s.loop = true;
        filter.type = 'lowpass';
        filter.frequency.value = f;
        gain.gain.value = f < 400 ? 0.095 : 0.018;
        if (f > 400) brook = gain;
        s.connect(filter).connect(gain).connect(volume);
        s.start();
      }
    } catch {
      ctx = null;
      return;
    }
  }
  if (ctx) {
    volume.gain.value = muted || document.hidden ? 0 : prefs.volume;
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
  }
}
function tone(f, d, l, glide = 1, start = 0) {
  if (!ctx || muted) return;
  let t = ctx.currentTime + start,
    o = ctx.createOscillator(),
    g = ctx.createGain();
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * glide, t + d * 0.7);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(l, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(volume);
  o.onended = () => {
    o.disconnect();
    g.disconnect();
  };
  o.start(t);
  o.stop(t + d + 0.04);
}
function ring(i) {
  sound();
  let f = [618, 864, 1046][i];
  tone(f, 1.87, 0.16);
  tone(f * 2.73, 0.85, 0.036);
  tone(f * 3.94, 0.42, 0.011);
}
function foot(wet) {
  if (!ctx || muted) return;
  let s = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    g = ctx.createGain();
  s.buffer = noise;
  filter.frequency.value = wet ? 1510 : r(320, 460);
  g.gain.setValueAtTime(0.24, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.21);
  s.connect(filter).connect(g).connect(volume);
  s.onended = () => {
    s.disconnect();
    filter.disconnect();
    g.disconnect();
  };
  s.start(0, r(0, 2), 0.22);
}
let dustMap = paint(64, (c, n) => {
  let g = c.createRadialGradient(32, 32, 0, 32, 32, 31);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.19, '#fff9');
  g.addColorStop(1, '#fff0');
  c.fillStyle = g;
  c.fillRect(0, 0, n, n);
});
