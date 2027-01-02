let tiles = new Map(),
  tile,
  cavern = 0,
  plum,
  home;
const bronze = 0xc89554,
  rock = 0x455064,
  dark = 0x222533,
  red = 0x981c28,
  white = 0xc8e2f0;
const stoneMat = new T.MeshStandardMaterial({
  map: slab,
  bumpMap: relief,
  bumpScale: 0.08,
  roughness: 0.7,
});
const ice = new T.MeshStandardMaterial({
  color: 0x75eaff,
  emissive: 0x146287,
  metalness: 0.46,
  roughness: 0.12,
  flatShading: true,
});
const prism = new T.LatheGeometry(
  [
    [0, 0],
    [0.7, 0.05],
    [1, 0.73],
    [0.88, 0.81],
    [0, 1],
  ].map(([x, y]) => new T.Vector2(x, y)),
  5
);
const ringG = new T.TorusGeometry(1, 0.026, 5, 40),
  candleG = new T.CylinderGeometry(0.82, 1, 1, 7),
  spire = new T.ConeGeometry(1, 1, 7);
const cold = flat(0xffffff);
cold.color.setRGB(3.2, 6, 9);
const hot = flat(0xffdb92);
hot.color.setRGB(6, 2.05, 0.28);
const clothTex = paint(256, (c, n) => {
  c.fillStyle = '#ba132d';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(n, 0);
  for (let i = n; i >= 0; i -= 5) c.lineTo(i, 237 + r(-9, 13) - (i % 45 === 0 ? r(17, 66) : 0));
  c.fill();
  c.globalCompositeOperation = 'source-atop';
  c.strokeStyle = '#f7bc6a';
  c.lineWidth = 5;
  c.strokeRect(11, 0, 234, 221);
  c.translate(128, 93);
  c.scale(1, 0.44);
  for (let j = 0; j < 8; j++) {
    c.rotate(0.7854);
    c.beginPath();
    c.ellipse(0, 38, 17, 48, 0, 0, TAU);
    c.stroke();
  }
});
const bannerG = new T.PlaneGeometry(1, 1, 9, 18).translate(0, -0.5, 0),
  flowerG = new T.PlaneGeometry(1, 1, 2, 5).translate(0, 0.5, 0);
const windPos = { value: new V() },
  gust = { value: 0 };
function blowing(map, strength, top) {
  let mat = new T.MeshStandardMaterial({ map, side: T.DoubleSide, alphaTest: 0.46, roughness: 0.66 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { t: time, windPos, gust, airflow: worldWind });
    s.vertexShader =
      'uniform float t,gust,airflow;uniform vec3 windPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 vec3 w=instanceMatrix[3].xyz;float wind=airflow*1.62+t*2.7+w.x+w.z*.38+position.y*5.;
 float push=gust*(1.-smoothstep(0.,4.8,distance(w.xz,windPos.xz)));
 float u=abs(position.y);
 transformed.x+=u*(sin(wind)*.07+push*.37*sign(w.x-windPos.x));
 transformed.z+=u*(.16+.18*airflow+sin(wind+position.x*2.)*.15+push*.5)*${strength.toFixed(1)}+sin(wind*.3+position.x*11.)*.055;`
      );
  };
  mat.customProgramCacheKey = () => String(strength);
  return mat;
}
const crimson = blowing(clothTex, 2.7, true),
  flora = blowing(
    paint(256, (c) => {
      for (let i = 0; i < 15; i++) {
        let x = r(14, 242),
          y = r(25, 168);
        c.strokeStyle = '#50312a';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(125, 257);
        c.quadraticCurveTo(x * 0.8 + 13, 178, x, y);
        c.stroke();
        for (let j = 0; j < 7; j++) {
          let a = (j * TAU) / 7;
          c.fillStyle = pick(['#d41029', '#9d0e32', '#e93849']);
          c.beginPath();
          c.ellipse(x + 10 * sin(a), y + 10 * cos(a), 3.7, 12, -a, 0, TAU);
          c.fill();
        }
        c.fillStyle = '#ffc080';
        c.fillRect(x - 3, y - 3, 6, 6);
      }
    }),
    1,
    false
  );
const pineG = (() => {
  let P = [],
    I = [],
    col = [];
  for (let j = 0; j < 10; j++) {
    let start = P.length / 3;
    for (let i = 0; i < 20; i++) {
      let a = (i * TAU) / 20 + j * 1.4,
        w = (1 - j * 0.077) * (i % 2 ? 0.57 : 1) * r(0.81, 1.2),
        h = 0.13 + j * 0.071 + r(-0.038, 0.038);
      for (let [d, y, c] of [
        [w, h, 0x0a1925],
        [w * 0.62, h + 0.084, pick([0x28505a, 0x1d3e49, 0x568192])],
        [0.018, h + 0.237, 0x436371],
      ]) {
        P.push(d * sin(a), y, d * cos(a));
        col.push(...new C(c).toArray());
      }
      let a1 = start + 3 * i,
        a2 = start + 3 * ((i + 1) % 20);
      for (let k = 0; k < 2; k++) I.push(a1 + k, a2 + k, a2 + k + 1, a1 + k, a2 + k + 1, a1 + k + 1);
    }
  }
  return geo(P, col, I);
})();
const pineM = lit(0xffffff, { vertexColors: true, side: T.DoubleSide, flatShading: true });
const runeTex = paint(512, (c, n) => {
  c.translate(256, 256);
  c.lineWidth = 2;
  c.strokeStyle = 'white';
  function circle(y, w) {
    c.beginPath();
    c.arc(0, y, w, 0, TAU);
    c.stroke();
  }
  for (let w of [44, 57, 152, 158, 199, 223, 230, 242]) circle(0, w);
  for (let i = 0; i < 12; i++) {
    c.rotate(PI / 6);
    circle(96, 54);
    c.strokeRect(-47, 97, 94, 94);
    c.beginPath();
    c.moveTo(0, 204);
    c.lineTo(11, 214);
    c.lineTo(0, 220);
    c.lineTo(-11, 214);
    c.closePath();
    c.stroke();
    for (let j = 0; j < 8; j++) {
      c.rotate(PI / 48);
      c.fillStyle = '#fff';
      c.fillRect(-1, 229, 2, 8);
    }
    c.rotate(-PI / 6);
  }
});
const etch = flat(0xffffff, {
  map: runeTex,
  transparent: true,
  blending: T.AdditiveBlending,
  depthWrite: false,
  side: T.DoubleSide,
});
const phaseMat = flat(0xffffff, {
  map: paint(256, (c, n) => {
    let g = c.createLinearGradient(0, 0, n, 0);
    g.addColorStop(0, '#9cddff');
    g.addColorStop(0.5, '#438ebf');
    g.addColorStop(1, '#dfffff');
    c.fillStyle = g;
    c.fillRect(0, 0, n, n);
    for (let j = 0; j < 55; j++) {
      c.fillStyle = '#fff4';
      c.fillRect(r(0, n), 0, r(0.3, 2), n);
    }
  }),
  transparent: true,
  side: T.DoubleSide,
  depthWrite: false,
});
let archS = new T.Shape();
archS.moveTo(-2.45, 0);
archS.lineTo(-2.45, 4.2);
archS.quadraticCurveTo(-2.45, 6, 0, 7.56);
archS.quadraticCurveTo(2.45, 6, 2.45, 4.2);
archS.lineTo(2.45, 0);
const doorG = new T.ShapeGeometry(archS);
function emit(x, y, z, p = 24, color = 0xff741b, fire = 0) {
  tile.lights.push({ p, v: new V(x, y, z), color, fire, k: r(0, 6) });
}
function bloomBed(x, z) {
  for (let k = 0; k < 8; k++) {
    let a = x + r(-1, 1),
      b = z + r(-1, 1);
    put(
      flowerG,
      flora,
      0xffffff,
      a,
      floor(a, b) - 0.06,
      b,
      r(0.42, 0.88),
      r(0.34, 0.78),
      0.72,
      0,
      r(0, 6)
    );
  }
}
function candles(x, y, z, n = 14, radius = 1.66) {
  for (let i = 0; i < n; i++) {
    let a = (i * TAU) / n,
      d = radius + r(-0.22, 0.22),
      u = x + sin(a) * d,
      v = z + cos(a) * d,
      h = r(0.13, 0.53);
    put(candleG, basic, 0xffe1b5, u, y + h * 0.5, v, 0.045, h, 0.045);
    emit(u, y + h + 0.063, v, 0.001, 0xffae4c, 0.115);
  }
  emit(x, y + 0.59, z, 12, 0xff8030);
}
function ritual(x, z, w = 2.4) {
  let y = floor(x, z);
  put(newPlane, etch, 0xffffff, x, y + 0.054, z, w * 2, w * 2, 1, -PI / 2);
  candles(x, y, z, 24, w);
}
function sconce(x, z, hang = false, small = false) {
  let y = floor(x, z);
  groundShade(x, z, hang ? 1 : 2.1);
  if (hang) {
    post(dark, x, y + 1.67, z, 0.084, 3.5);
    box(dark, x + 0.3, y + 3.23, z, 1.21, 0.095, 0.11);
    x += 0.65;
    post(bronze, x, y + 2.91, z, 0.021, 0.66);
    for (let k of [2.02, 2.68]) post(dark, x, y + k, z, 0.31, 0.09);
    put(spire, basic, dark, x, y + 2.83, z, 0.48, 0.24, 0.48);
    put(stick, hot, 0xfff1db, x, y + 2.36, z, 0.21, 0.62, 0.21);
    for (let i = 0; i < 6; i++)
      post(dark, x + sin(i * 1.047) * 0.22, y + 2.36, z + 0.22 * cos(i * 1.047), 0.019, 0.64);
    emit(x, y + 2.16, z, 43);
    return;
  }
  post(rock, x, y + 0.43, z, 0.31, 0.9);
  post(dark, x, y + 0.14, z, 0.52, 0.26);
  put(trunk, basic, dark, x, y + 0.93, z, 0.57, 0.36, 0.57, PI);
  post(bronze, x, y + 1.11, z, 0.59, 0.063);
  fireBowl(x, y, z);
  emit(x, y + 1.45, z, 52, 0xff741f, 1.16);
  block(x, z, 0.39, 1.35);
}
function crystal(x, z, s = 1) {
  let y = land(x, z);
  groundShade(x, z, 2.81 * s);
  for (let i = 0; i < 7; i++) {
    let a = i * 2.4,
      h = (i ? r(0.86, 3.4) : 4.6) * s;
    put(
      prism,
      ice,
      pick([0x9be5ff, 0x6d95ff, 0xe4ffff]),
      x + sin(a) * s,
      y - 0.45,
      z + cos(a) * s,
      h * 0.14,
      h,
      h * 0.14,
      r(-0.45, 0.45),
      a,
      r(-0.46, 0.46)
    );
  }
  emit(x, y + 1.7, z, 23, 0x37deff);
  block(x, z, 0.84 * s, 3 * s);
}
function tower(x, y, z, H, flag = false) {
  groundShade(x, z, 3.32);
  columnTrim(x, y, z, H, flag);
  for (let [h, w, d] of [
    [0.22, 1.14, 0.47],
    [0.59, 0.91, 0.26],
    [0.91, 0.72, 0.58],
    [H - 0.54, 0.78, 0.34],
    [H - 0.22, 0.96, 0.38],
  ])
    put(unitBox, stoneMat, 0xa7afbc, x, y + h, z, 2 * w, d, 2 * w);
  put(stick, stoneMat, 0xbac1d0, x, y + H * 0.5, z, 0.64, H, 0.64);
  for (let k = 0; k < 6; k++)
    post(rock, x + sin(k * 1.047) * 0.64, y + H * 0.5, z + cos(k * 1.047) * 0.64, 0.114, H - 0.65);
  for (let a of [1.21, H - 0.77, H - 0.87]) post(bronze, x, y + a, z, 0.759, 0.066);
  put(spire, stoneMat, 0x9094a1, x, y + H + 1.8, z, 0.82, 3.66, 0.82);
  if (flag) {
    box(bronze, x, y + H - 0.72, z + 0.89, 2.3, 0.08, 0.09);
    put(bannerG, crimson, 0xffffff, x, y + H - 0.77, z + 0.89, 1.76, 5, 1);
  }
  block(x, z, 0.82, H + 2);
}
function arch(x, z, door = -1) {
  let y = land(x, z);
  for (let k of [-1, 1]) {
    tower(x + k * 3.23, y, z, 8.42, true);
    for (let j = 0; j < 10; j++) {
      let f = j / 10,
        t = (j + 1) / 10,
        loc = (u) => [x + k * (2.9 - 2.9 * u * u), y + 4 + 4.3 * u - 0.31 * u * u, z];
      let a = loc(f),
        b = loc(t);
      beam(0x858999, a, b, 0.98, stoneMat, unitBox);
      a[0] -= k * 0.46;
      b[0] -= k * 0.46;
      a[2] = b[2] = z + 0.46;
      beam(bronze, a, b, 0.061);
    }
    if (door >= 0) {
      for (let j = 0; j < 7; j++) {
        let u = x + k * (7 + 8 * j);
        put(unitBox, stoneMat, 0x747f92, u, y + 2, z, 8, 8 + r(0, 2), 2);
        tower(u, y, z, 6 + (j % 2) * 2);
      }
      sconce(x + k * 3, z + 2.76);
      bloomBed(x + k * 4, z + 2);
    }
  }
  if (door >= 0) {
    let gate = mesh(tile.root, doorG, gateMat, x, y, z, false);
    tile.gate = { gate, j: door };
    emit(x, y + 2.1, z + 0.61, 140, 0x77dcff);
    tile.lights.at(-1).gate = gate;
    ritual(x, z + 4, 2.33);
  }
}
const newPlane = new T.PlaneGeometry(),
  gemG = new T.OctahedronGeometry(0.36),
  bowl = new T.CylinderGeometry(0.58, 0.28, 0.54, 8);
function altar(x, z, kind, id) {
  let y = floor(x, z);
  ritual(x, z, 1.65);
  tile.emit.push(new V(x, y, z));
  if ('DHB'.includes(kind)) {
    for (let k of [-1, 1]) {
      sconce(x + 7 * k, z + 1.8);
      sconce(x + 6 * k, z - 6, true);
      bloomBed(x + 6 * k, z + 3);
    }
  } else {
    post(rock, x, y + 0.42, z, 0.38, 0.82);
    post(bronze, x, y + 0.84, z, 0.63, 0.07);
    put(gemG, kind === 'side' ? cold : hot, 0xffffff, x, y + 1.47, z, 0.74, 1.29, 0.74);
    put(ringG, brass, bronze, x, y + 1.51, z, 0.79, 0.79, 0.79);
  }
}
let propReady = 0;
asset('generate-66dcbdb1', 7.5, (o) => {
  plum = o;
  propReady++;
});
asset('generate-1a447618', 4.3, (o) => {
  home = o;
  propReady++;
});
function bake() {
  for (let { g, m, items } of batches.values()) {
    let o = new T.InstancedMesh(g, m, items.length);
    items.forEach(([M, c], i) => {
      o.setMatrixAt(i, M);
      o.setColorAt(i, c);
    });
    o.castShadow =
      !m.isMeshBasicMaterial &&
      !m.isShaderMaterial &&
      m !== flora &&
      m !== firM &&
      m !== rushes &&
      m !== pineM &&
      m !== snowBank;
    o.receiveShadow = !m.isMeshBasicMaterial;
    if (m === pineM) o.castShadow = true;
    if (m === basic && g === pebble) o.castShadow = false;
    if (
      m === flora ||
      m === rushes ||
      m === firM ||
      m === snowBank ||
      m === contactMat ||
      m === wood ||
      m === pineM ||
      m === stoneMat ||
      m === basic ||
      m === brass ||
      m === ice
    ) {
      o.userData.distance =
        m === contactMat
          ? 28
          : m === flora || m === rushes
            ? 36
            : m === firM
              ? 48
              : m === pineM
                ? 99
                : 76;
      o.userData.list = items;
      o.userData.prevX = 1e5;
      o.userData.prevZ = 1e5;
      o.instanceMatrix.setUsage(T.DynamicDrawUsage);
      o.instanceColor.setUsage(T.DynamicDrawUsage);
      o.computeBoundingSphere();
      tile.grouper.push(o);
    }
    tile.root.add(o);
  }
  batches.clear();
}
function build(n) {
  seed = 98711 + journey.region * 21781 + (n + 1) * 8191;
  tile = { root: group(scene), lights: [], blocks: [], mist: [], emit: [], grouper: [] };
  tiles.set(n, tile);
  terrain(tile.root, n);
  let j = clamp(Math.floor(n / 2), 0, 9),
    k = +worlds[journey.region][j],
    s = -n * 80,
    h = s - 40;
  function prop(obj, x, z, a) {
    if (!obj) return;
    let o = obj.clone();
    o.userData.landmark = true;
    groundShade(x, z, obj === home ? 7 : 4);
    o.rotation.y = a;
    add(tile.root, o, x, land(x, z) - 0.19, z);
    block(x, z, obj === plum ? 0.8 : 2.33, 5);
  }
  for (let i = 0; i < 138; i++) {
    let z = s - r(0, 80),
      x = road(z) + r(-66, 66),
      y = land(x, z),
      w = abs(x - road(z)),
      d = paths(x, z);
    if (river(j) && abs(z - bankLine(j, x)) < 6.6) continue;
    if (d < 4.4 || (w < 11 && (-z % 160 > 100 || -z < 27)) || (n < 0 && w < 7)) continue;
    if (k === 1 || w > 47 || k === 5) {
      if (w > 49) {
        let a = r(5, 11);
        block(x, z, a * 0.74, 12);
        stone(x, y + 1, z, a, r(8, 29), a, 0x394253);
      } else if (i % 8 === 0 && w > 9) {
        stone(x, y, z, 1.8, r(2, 5), 1.55, 0x465872);
        block(x, z, 1.2);
      }
    } else if (k !== 2 || w > 36) {
      let a = r(5, 18);
      groundShade(x, z, 2 + a * 0.23);
      post(0x242534, x, y + a * 0.36, z, a * 0.014, a * 0.76);
      if (w < 27) {
        for (let l = 0; l < 3; l++)
          put(
            firG,
            firM,
            k === 4 ? 0xff9977 : 0xffffff,
            x,
            y + 0.06 * a,
            z,
            0.57 * a,
            1.03 * a,
            0.5,
            0,
            (l * PI) / 3,
            0
          );
      }
      put(pineG, pineM, k === 4 ? 0xcf714d : 0xffffff, x, y, z, a * 0.121, a, a * 0.121, 0, r(0, 6));
      block(x, z, 0.15, a);
    }
  }
  for (let i = 0; i < 360; i++) {
    let z = s - r(0, 80),
      x = road(z) + r(-5, 5),
      w = r(0.017, 0.139);
    if (river(j) && abs(z - bankLine(j, x)) < 5.1) continue;
    if (!stoneAt(x, z) && paths(x, z) > 1.18)
      stone(x, floor(x, z), z, w, w * 0.56, w, pick([0x48505b, 0x645b53, 0x354053]));
  }
  for (let i = 0; i < 8; i++) {
    let z = s - i * 10 - 5,
      x = road(z),
      y = land(x, z),
      a = i % 2 ? 1 : -1,
      w = fork(z);
    if (w > 17 && (!river(j) || abs(z - bankLine(j, x)) > 7)) {
      for (let sign of [-1, 1]) {
        let u = x + sign * w;
        if (i % 3 === 0) sconce(u + 2.6, z, true);
        if (i % 2 === 0) bloomBed(u - 2, z);
      }
    }
    if (k === 1) {
      stone(x, y + 23, z, 57, 10, 22, 0x273447);
      for (let side of [-1, 1]) {
        let u = x + side * (w > 9 ? 16 : 21);
        if (abs(w - abs(u - x)) > 7) {
          stone(u, y + 6, z, 5, 15, 6, 0x2b3951);
          block(u, z, 4.4, 18);
        }
        put(spire, ice, 0x97dafa, x + side * r(2, 11), y + 13, z, 1.4, r(5, 12), 1.4, PI);
        crystal(x + side * (w > 3 ? 6 : 11), z, r(0.6, 1.53));
      }
    }
    if (k === 2 || k === 5) {
      for (let side of [-1, 1]) {
        let u = x + side * (w < 10 ? 13 : 8);
        tower(u, land(u, z), z, k === 2 ? 13 : 7, i % 3 !== 1);
        if (k === 2) {
          put(unitBox, stoneMat, 0x8d9ab8, u, y + 11, z, 1.8, 2, 10);
          if (i % 2) crystal(u + side * 1.8, z);
        }
        if (k === 5 && i % 3 === 1) crystal(x + side * 17, z, 2);
      }
    }
    if (k === 3 && (i === 0 || i === 2 || i === 6)) {
      let b = i === 2 ? 1 : -1;
      prop(home, x + b * 11, z, -b * 1.4);
      village(x + b * 11, z, b);
    }
    if ((k === 4 || k === 0) && i === 3) prop(plum, x + a * 9, z, 1);
    if (i % 2 === 1 && (!river(j) || abs(z - bankLine(j, x)) > 7) && !(n % 2 && i >= 3 && i <= 5))
      sconce(x + a * 3.75, z, true);
    if (i % 2 === 0 && (!river(j) || abs(z - bankLine(j, x)) > 7)) bloomBed(x - a * 3.38, z);
    if (i % 4 === 2 && k !== 1 && (!river(j) || abs(z - bankLine(j, x)) > 7)) {
      for (let b = 0; b < 8; b++) {
        let u = x - a * r(5, 10),
          v = z + r(-3, 3);
        stone(u, land(u, v), v, r(0.46, 1.5), r(0.47, 1.6), r(0.42, 1.4), rock);
      }
    }
  }
  if (n >= 0 && n < 20) {
    weeds(n);
    landmark(j, n);
    if (n % 2) {
      let a = place(j);
      altar(a.x, a.z, routeTypes[journey.region][j], j);
      arch(a.x, a.z - 20, j);
    } else {
      let a = sidePlace(j);
      altar(a.x, a.z, 'side', j);
      let b = cachePlace(j);
      candles(b.x, b.y, b.z, 12, 1);
      put(bowl, brass, bronze, b.x, b.y + 0.27, b.z, 1, 1, 1);
      emit(b.x, b.y + 0.7, b.z, 17, 0xffcf5a, 0.5);
      if (k === 0 || k === 4 || k === 2) arch(road(s - 32), s - 32);
      if (n === 0) {
        let cx = road(-13),
          by = land(cx, -13);
        for (let v of [-1, 1]) {
          tower(cx + 4.85 * v, by, -13, 8.8, true);
          sconce(cx + 3.27 * v, -11);
          bloomBed(cx + v * 3.1, -9);
          candles(cx + v * 2.91, by, -13.5, 12, 0.72);
          crystal(cx + v * 8, -22, 1.68);
        }
        ritual(cx, -17, 2.74);
      }
    }
  }
  enrich(n, j, k);
  let beforeDetail = seed;
  decoratePass(n, j, k);
  embellish(n, j, k);
  seed = beforeDetail;
  bake();
  tile.blocks = blocks.splice(0);
  tile.root.updateMatrixWorld(true);
}
function sidePlace(j) {
  if (openLand) return groundPoint(province().nodes[15 + j]);
  return place(j, 68, (j % 2 ? 1 : -1) * 35);
}
function cachePlace(j) {
  if (openLand) return groundPoint(province().nodes[25 + j]);
  return place(j, 70, (j % 2 ? -1 : 1) * 35);
}
function discard(n) {
  let t = tiles.get(n);
  scene.remove(t.root);
  t.root.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
    if (o.userData.dispose) o.geometry.dispose();
  });
  tiles.delete(n);
}
let solid = [],
  sources = [],
  oldIndex = null;
function stream(force = false) {
  if (openLand) return Highlands.stream(force);
  let n = clamp(Math.floor(-hero.position.z / 80), 0, 19);
  if (n === oldIndex && !force) return;
  oldIndex = n;
  if (force) for (let k of tiles.keys()) discard(k);
  for (let k of tiles.keys()) if (abs(k - n) > 1) discard(k);
  for (let k = n - 1; k <= n + 1; k++) if (!tiles.has(k)) build(k);
  let a = [...tiles.values()];
  solid = a.flatMap((t) => t.blocks);
  sources = a.flatMap((t) => t.lights);
}
