const pointName = (i) => provinces[i],
  idxAt = (z) => (openLand ? province().near(hero.position.x, z).j : clamp(Math.floor(-z / 160), 0, 9)),
  kindAt = (z) => {
    if (!openLand) return +worlds[journey.region][idxAt(z)];
    const p = province().near(hero.position.x, z);
    return Frontier.dist2(hero.position.x, z, p) < 27 ** 2
      ? +worlds[journey.region][p.j]
      : [0, 0, 5, 4, 0, 5][journey.region];
  };
const gateID = (j) => journey.region * 10 + j,
  stageName = (j) => titles[journey.region][j];
function road(z) {
  let u = clamp(-z / 160, 0, 10),
    i = Math.floor(u),
    a = u - i,
    k = i + journey.region * 10;
  let g = smooth(0.08, 0.68, a);
  return 23 * mix(sin(k * 2.3), sin((k + 1) * 2.3), g) + sin(g * TAU) * 10 * cos(k * 5.2);
}
function fork(z) {
  let v = (-z % 160) / 160;
  return 35 * smooth(0.05, 0.38, v) * (1 - smooth(0.5, 0.74, v));
}
function paths(x, z) {
  let a = abs(x - road(z));
  return min(a, abs(a - fork(z)) + 0.64);
}
function stoneAt(x, z) {
  if (openLand) {
    const w = province(),
      p = w.near(x, z);
    return (
      Frontier.dist2(x, z, p) < (p.j === 9 ? 17 : 12) ** 2 &&
      [1, 2, 5].includes(+worlds[journey.region][p.j])
    );
  }
  let i = idxAt(z),
    u = -z - 160 * i,
    k = kindAt(z),
    w = abs(x - road(z));
  return k === 2 || k === 1
    ? w < 57
    : (u > 108 && u < 154 && w < 16) || (u < 23 && w < 7) || (k === 5 && w < 4);
}
function rawLand(x, z) {
  let i = idxAt(z),
    v = clamp((-z - i * 160) / 160),
    k = i + journey.region * 10,
    d = abs(x - road(z)),
    a = smooth(0.07, 0.67, v),
    b = sin(PI * a);
  let tilt = 7.6 * (a + i) + 4 * mix(sin(k * 3.4), sin((k + 1) * 3.4), a),
    hills = sin(x * 0.12 + z * 0.084) * 1.61 + sin(z * 0.27) * 0.37 + 0.7 * sin(x * 0.29 - z * 0.09);
  return (
    tilt +
    b * (hills * (0.26 + 0.74 * smooth(2, 13, paths(x, z))) + sin(x * 0.91 + z * 0.6) * 0.053) +
    smooth(44, 77, d) * (12 + sin(z * 0.084) * 6)
  );
}
function river(j) {
  if (openLand) {
    return false;
  }
  return (
    ('03'.includes(worlds[journey.region][j]) ||
      (journey.region === 1 && j % 3 === 0) ||
      (journey.region === 4 && j === 7)) &&
    j !== 9
  );
}
function bankLine(j, x) {
  return -160 * j - 43 + 2.1 * sin(0.121 * x + journey.region * 2 + j);
}
function bankY(j) {
  return rawLand(road(-160 * j - 43), -160 * j - 43);
}
function iceHere(x, z) {
  if (openLand) {
    return province().pond(x, z) < 1;
  }
  let j = idxAt(z);
  return river(j) && abs(z - bankLine(j, x)) < 4.4 && abs(x - road(z)) > 2.05;
}
function land(x, z) {
  if (openLand) {
    return province().height(x, z);
  }
  let y = rawLand(x, z),
    j = idxAt(z);
  if (!river(j) || abs(z + 160 * j + 43) > 15) return y;
  let d = abs(z - bankLine(j, x));
  return mix(bankY(j) - 0.31 + 0.42 * smooth(3.95, 5.95, d), y, smooth(6, 12, d));
}
function deckHeight(x, z) {
  let j = idxAt(z),
    a = abs(z - bankLine(j, x));
  if (!river(j) || a > 6.5) return -999;
  let b = bankY(j),
    w = abs(x - road(z));
  return w < 2.1 && abs(z + 160 * j + 43) < 6.5
    ? b + 0.14 + 0.125 * cos((z + 160 * j + 43) * 0.24)
    : a < 4.66
      ? b - 0.045
      : -999;
}
function floor(x, z) {
  if (openLand) {
    const w = province();
    return (
      w.height(x, z) +
      (w.pond(x, z) < 1 ? (abs(x - w.lake.x) < 2 ? 0.13 : 0.042) : stoneAt(x, z) ? 0.035 : 0)
    );
  }
  let b = land(x, z);
  return max(
    deckHeight(x, z),
    b + (stoneAt(x, z) ? 0.033 + 0.014 * sin(Math.floor(x / 1.5) * 7 + Math.floor(z / 1.1) * 4.7) : 0)
  );
}
function place(j, d = 126, offset = 0) {
  if (openLand) {
    const w = province(),
      s = w.seals[j];
    if (d === 6 && j === 0) return groundPoint(w.spawn);
    if (d === 146 && j === 9) return groundPoint(w.exit);
    return groundPoint({ x: s.x + offset, z: s.z + (d === 6 ? 7 : 126 - d) });
  }
  let z = -160 * j - d,
    x = road(z) + offset;
  return new V(x, floor(x, z), z);
}
// Packed height and roughness atlas, with chipped chamfers and recessed joins
function paving() {
  let N = 768,
    data = new Uint8Array(N * N * 4),
    clay = data.slice();
  function frac(a) {
    return a - Math.floor(a);
  }
  let hash = (x, y) => frac(sin(93.41 * x + 47.34 * y) * 43758.18);
  function noise(x, y, n) {
    let a = Math.floor(x * n),
      b = Math.floor(y * n),
      f = smooth(0, 1, frac(x * n)),
      g = smooth(0, 1, frac(y * n));
    return mix(
      mix(hash(a, b), hash((a + 1) % n, b), f),
      mix(hash(a, (b + 1) % n), hash((a + 1) % n, (b + 1) % n), f),
      g
    );
  }
  for (let i = 0; i < N * N; i++) {
    let x = (i % N) / N,
      y = Math.floor(i / N) / N,
      f = hash(i, 6),
      grain = noise(x, y, 88),
      m = noise(x, y, 6) * 0.6 + noise(x, y, 24) * 0.27 + 0.13 * grain;
    let row = Math.floor(y * 6),
      a = x * 5 + (row % 2) * 0.5,
      rock = hash(Math.floor(a) % 5, row),
      u = abs(frac(a) - 0.5),
      v = abs(frac(y * 6) - 0.5);
    let gap = min(0.5 - u, 0.5 - v, 0.956 - u - v) + 0.033 * (grain - 0.5) + 0.008 * (f - 0.5),
      edge = smooth(0.008, 0.047, gap),
      top = smooth(0.016, 0.08, gap),
      mud = smooth(0.44, 0.68, m),
      value = (0.46 + 0.34 * rock + 0.15 * grain + 0.14 * f - 0.4 * mud) * (0.25 + 0.75 * edge);
    let height = clamp(0.29 * edge + 0.29 * top + 0.13 * m + 0.08 * grain + 0.04 * f + 0.12 * rock);
    data.set([value * 189, value * 201, value * 211, 255], i * 4);
    clay.set([255 * height, 255 * clamp(0.19 + 0.5 * mud + 0.18 * grain + 0.068 * f), 0, 255], i * 4);
  }
  function texel(a, s) {
    let t = new T.DataTexture(a, N, N);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    if (s) t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }
  return [texel(data, true), texel(clay)];
}
const [slab, relief] = paving();
const groundMat = new T.MeshStandardMaterial({
  color: 0xffffff,
  vertexColors: true,
  map: slab,
  roughnessMap: relief,
  bumpMap: relief,
  roughness: 0.95,
  bumpScale: 0.22,
  metalness: 0.075,
});
groundMat.onBeforeCompile = (s) => {
  s.uniforms.frostLevel = frostLevel;
  s.uniforms.earth = { value: dirt };
  s.uniforms.frost = { value: soil };
  s.fragmentShader =
    'uniform float frostLevel; uniform sampler2D earth,frost;\n' +
    s.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
 vec3 crumbs=texture2D(earth,vMapUv*2.9).rgb;
 float soil=texture2D(frost,vMapUv*1.36).r;
 float grain=texture2D(frost,vMapUv*8.35).g;
 float pool=texture2D(earth,vMapUv*.53).r;
 float path=clamp(vColor.g*1.4+(soil-.3)*.61+crumbs.g*1.2-.18,0.,1.);
 float frostDust=smoothstep(.23,.72,soil*.51+grain*.25+pool*.64+frostLevel*.44);
 vec3 snowColor=vec3(.69,.82,.93)*(.82+grain*.47+soil*.28);
 vec3 base=mix(snowColor,vec3(.041,.034,.032)+crumbs*.78+vec3(.05)*grain,path);
 vec3 stoneTint=texture2D(map,vMapUv).rgb*(.68+.42*pool+.34*grain);
 stoneTint=mix(stoneTint,snowColor,.36*frostDust);
 diffuseColor.rgb*=mix(base,stoneTint,vColor.r)*vColor.b;`
      )
      .replace('#include <color_fragment>', '')
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor=mix(.83-.39*path-.08*grain,clamp(texture2D(roughnessMap,vMapUv).g+grain*.06-pool*.44,.19,.83),vColor.r);`
      )
      .replace(
        '#include <normal_fragment_maps>',
        T.ShaderChunk.normal_fragment_maps.replace(
          'dHdxy_fwd(),',
          'mix(vec2(dFdx(soil+grain*.29),dFdy(soil+grain*.29))*.024,dHdxy_fwd(),vColor.r),'
        )
      );
};
function terrain(root, n) {
  let P = [],
    I = [],
    U = [],
    clr = [],
    w = 160,
    N = 80,
    sub = n * 80;
  for (let j = 0; j <= N; j++)
    for (let i = 0; i <= w; i++) {
      let z = -sub - j,
        x = i - 80,
        y = land(x, z),
        a = P.length / 3;
      let d = paths(x, z),
        st = stoneAt(x, z),
        b = 0.9 + 0.12 * sin(x * 1.2 + sin(z) * 0.4) + 0.09 * cos(x + z * 0.5);
      P.push(x, y + (st ? 0.029 : 0), z);
      U.push(x / 7.5, z / 6.6);
      clr.push(
        st ? 1 : 0,
        1 - smooth(0.45, 2.58, d + r(-0.52, 0.56)),
        b * (0.93 - 0.38 * smooth(35, 60, abs(x - road(z))))
      );
      if (i * j) I.push(a - w - 2, a - w - 1, a, a, a - 1, a - w - 2);
    }
  let m = mesh(root, geo(P, clr, I, U), groundMat, 0, 0, 0, false);
  m.userData.dispose = true;
}
