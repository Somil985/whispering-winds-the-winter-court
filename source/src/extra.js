// Roadside silhouettes and a local side objective for each province.
const sail = new T.PlaneGeometry(1, 1, 10, 12).translate(0, -0.5, 0);
const paper = blowing(
  paint(128, (c, n) => {
    c.fillStyle = '#ded5b5';
    c.fillRect(0, 0, n, n);
    c.strokeStyle = '#601a21';
    c.lineWidth = 6;
    c.strokeRect(6, 6, 116, 116);
    c.beginPath();
    c.arc(64, 64, 27, 0, TAU);
    c.stroke();
  }),
  1.73,
  true
);
const tuftG = new T.PlaneGeometry(1, 1, 1, 3).translate(0, 0.5, 0),
  rushes = blowing(
    paint(128, (c, n) => {
      for (let j = 0; j < 98; j++) {
        let x = r(1, n),
          y = r(3, 105);
        c.strokeStyle = pick(['#a99b8c', '#7d6861', '#554f51', '#b8c8cf']);
        c.lineWidth = r(0.9, 2.7);
        c.beginPath();
        c.moveTo(x, 128);
        c.quadraticCurveTo(x, y + 26, x + r(-26, 26), y);
        c.stroke();
      }
    }),
    0.83,
    false
  );
function landmark(j, n) {
  let a = j % 2 ? 1 : -1,
    z = -j * 160 - (n % 2 ? 124 : 57),
    x = road(z),
    y = land(x, z);
  if (n % 2) {
    let type = (journey.region * 3 + j) % 5;
    for (let s of [-1, 1]) {
      let u = x + s * 14;
      if (type === 0 || type === 4) {
        for (let k = 0; k < 4; k++) {
          tower(u + s * k * 3.2, y, z - 4 * k, 9 + k * 2.8, true);
          beam(
            rock,
            [u + s * k * 3.2, y + 8 + k * 2.8, z - 4 * k],
            [x + s * 4, y + 8, z - 22],
            0.37,
            stoneMat,
            unitBox
          );
        }
      }
      if (type === 1 || type === 4) {
        for (let k = 0; k < 9; k++) {
          let t = k * 0.21,
            d = 1.7 * sin(t);
          put(
            prism,
            ice,
            0xc6ddff,
            u + s * cos(k * 0.8) * 3.5,
            y - 0.35,
            z + 12 - 3 * k,
            1.21,
            5 + 6 * d,
            1.5,
            0.05,
            0,
            s * (0.28 + 0.11 * sin(k))
          );
        }
      }
      if (type === 2) {
        for (let k = 0; k < 5; k++) {
          let p = [u + s * k, y, z - 3 * k],
            h = 9 + k * 1.25;
          beam(0x332b34, p, [p[0], y + h, p[2]], 0.18);
          beam(bronze, [p[0] - 2.55, y + h - 0.1, p[2]], [p[0] + 2.55, y + h - 0.1, p[2]], 0.081);
          put(bannerG, crimson, 0xffffff, p[0], y + h - 0.15, p[2], 4, 7.5, 2);
        }
      }
      if (type === 3) {
        for (let k = 0; k < 7; k++) {
          let t = (PI * k) / 12;
          put(ringG, brass, bronze, u, y + 5.6, z - 2 * k, 3.9, 3.9, 3.9, 0, t * 0.15, 0);
          stone(u, y, z - k * 2, 3, 2, 1.9, rock);
        }
      }
    }
    if (j === 9) {
      for (let k = 0; k < 5; k++)
        put(ringG, brass, bronze, x, y + 9.5, z - 21.2, 5 + k * 0.63, 5 + k * 0.63, 5, 0, 0, k * 0.15);
    }
    return;
  }
  let u = x + 15 * a,
    f = land(u, z),
    base = 0x302632;
  switch (journey.region) {
    case 0:
      for (let k = 0; k < 4; k++) {
        let v = z - 6 * k;
        for (let s of [-1, 1]) {
          let t = road(v) + 4.6 * s,
            h = land(t, v);
          post(0x772c29, t, h + 3, v, 0.207, 6);
          post(dark, t, h + 0.68, v, 0.33, 1.36);
          box(0x892f26, road(v), h + 5.7, v, 12, 0.33, 0.55);
          box(0x622526, road(v), h + 4.78, v, 10, 0.21, 0.28);
          box(dark, road(v), h + 6.05, v, 13, 0.41, 0.76);
        }
      }
      break;
    case 1:
      for (let k = -6; k <= 6; k++) {
        let w = (1 - (k * k) / 50) * 3;
        box(0x634737, u, f + 0.5, z + k * 1.35, w * 2, 1.61, 1.45);
        for (let s of [-1, 1])
          beam(
            base,
            [u + s * w, f + 0.4, z + k * 1.35],
            [u + s * (w + 1.2), f + 2.31, z + k * 1.35],
            0.17
          );
      }
      post(base, u, f + 7, z, 0.19, 15);
      box(base, u, f + 13.6, z, 11, 0.23, 0.24);
      put(sail, paper, 0xffffff, u, f + 13.47, z, 9, 9, 3);
      break;
    case 2:
      for (let k = 0; k < 18; k++) {
        let b = u + r(-5, 5),
          v = z + r(-8, 8),
          h = land(b, v);
        post(base, b, h + 1.5, v, 0.09, 3);
        box(base, b, h + 2.74, v, 2.2, 0.1, 0.1);
        put(sail, paper, 0xffffff, b, h + 2.68, v, 0.96, 1.3, 0.51, 0, r(-0.5, 0.5));
      }
      break;
    case 3:
      for (let k = 0; k < 5; k++) {
        let b = u + r(-3, 3),
          v = z + 5 - k * 3,
          h = r(8, 18);
        put(trunk, stoneMat, 0x64473b, b, f + h / 2, v, 2, h, 2);
        post(0x26222e, b, f + h, v, 1.65, 0.5);
        put(stick, hot, 0xffab45, b, f + h - 0.56, v, 1.34, 0.42, 1.34);
        emit(b, f + h + 0.37, v, 42, 0xff5612, 1.64);
      }
      break;
    case 4:
      for (let k = 0; k < 9; k++)
        for (let s of [-1, 1]) {
          let v = z + 9 - k * 3,
            d = road(v);
          beam(0x99969e, [d + s * 6, land(d, v), v], [d + s * 4.2, land(d, v) + 7, v], 0.36);
          beam(0xb5bdbe, [d + s * 4.2, land(d, v) + 7, v], [d + s * 1.2, land(d, v) + 9.1, v], 0.23);
          put(prism, ice, 0xc6e5ee, d + s * 2, land(d, v) + 9.1, v, 0.21, 3, 0.21, PI);
        }
      break;
    case 5:
      for (let k = 0; k < 8; k++) {
        let b = u + r(-4, 4),
          h = 10 + k,
          v = z - k * 2;
        tower(b, land(b, v), v, h, k % 2 === 0);
        let g = h + f + 1.8;
        beam(bronze, [b, g, v], [x - 16 * a, y + 12.7, z + 6], 0.051);
        put(bowl, brass, bronze, b, g - 2.41, v, 2, 3, 2, PI);
      }
  }
  for (let i = 0; i < 5; i++) {
    let s = -j * 160 - 25 - i * 16.3,
      xx = road(s),
      yy = land(xx, s);
    for (let b of [-1, 1]) {
      let d = xx + b * (3.5 + fork(s));
      if (d > 87 || d < -87) continue;
      let h = land(d, s);
      post(base, d, h + 2.35, s, 0.078, 4.7);
      if (i % 2 === 0) put(bannerG, crimson, 0xffffff, d, h + 4.48, s, 0.65, 2.1, 0.73);
    }
  }
}
function weeds(n) {
  let kind = kindAt(-n * 80 - 40);
  if (kind === 1 || kind === 2) return;
  for (let i = 0; i < 520; i++) {
    let z = -80 * n - r(0, 80),
      x = road(z) + pick([-1, 1]) * (r(2.2, 8) + (i % 3 === 0 ? fork(z) : 0));
    if (iceHere(x, z) || stoneAt(x, z) || paths(x, z) < 1.64) continue;
    let w = r(0.15, 0.76);
    put(
      tuftG,
      rushes,
      kind === 4 ? 0xeb7d4b : 0xdde5ff,
      x,
      land(x, z) - 0.034,
      z,
      w,
      w * 0.72,
      0.24,
      0,
      r(0, PI)
    );
  }
}
// Six masks use different silhouettes and phase accents on the same animated rig.
let regalia = [];
function forgeMasks() {
  for (let i = 0; i < 6; i++) {
    let g = group(foe);
    regalia.push(g);
    for (let s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        let a = 0.27 * k,
          shell = mesh(
            g,
            prism,
            i === 1 || i === 4 ? ice : alloy,
            s * (0.23 + 0.18 * k),
            2.1 - 0.12 * k,
            -0.21
          );
        shell.scale.set(
          0.09,
          i === 0 ? 0.72 : i === 1 ? 1.1 : i === 2 ? 1.9 : i === 3 ? 0.45 : i === 4 ? 1.56 : 1.17,
          0.118
        );
        shell.rotation.z = -s * (i === 3 ? 1.12 : i === 4 ? 0.13 + k * 0.22 : 0.12 + a);
        shell.rotation.x = -a * 0.28;
      }
      if (i === 3 || i === 5)
        for (let k = 0; k < 4; k++) {
          let e = mesh(g, ringG, gleam, s * (0.52 + 0.23 * k), 2.1 - k * 0.19, -0.35);
          e.scale.setScalar(0.42 - 0.05 * k);
        }
    }
  }
}
forgeMasks();
// A miniature river set for Aya's memories. Everything is rendered live.
const memorySet = group(scene),
  boat = group(memorySet),
  ripple = [];
memorySet.visible = false;
let ricePaper = new T.MeshStandardMaterial({
  side: T.DoubleSide,
  color: 0xffdfb9,
  emissive: 0x633118,
  flatShading: true,
});
for (let sign of [-1, 1]) {
  let P = [
    -1,
    0.38,
    0,
    -0.52,
    0,
    0.28 * sign,
    0.52,
    0,
    0.28 * sign,
    1,
    0.38,
    0,
    0,
    0.24,
    0.28 * sign,
    0,
    0.84,
    0,
  ];
  mesh(boat, geo(P, null, [0, 1, 4, 1, 2, 4, 2, 3, 4, 1, 2, 5, 0, 3, 5]), ricePaper);
  let a = mesh(boat, ringG, alloy, 0.16, 0.355, sign * 0.18);
  a.scale.setScalar(0.1);
}
let waterG = new T.PlaneGeometry(16, 18, 104, 86);
waterG.rotateX(-PI2);
const pool = mesh(
  memorySet,
  waterG,
  new T.MeshStandardMaterial({ color: 0x13344e, metalness: 0.72, roughness: 0.18, side: T.DoubleSide }),
  0,
  0,
  0,
  false
);
for (let j = 0; j < 4; j++) {
  let o = mesh(
    memorySet,
    strikeRing,
    flat(0x99cee5, { transparent: true, depthWrite: false, side: T.DoubleSide }),
    0,
    0.037,
    0,
    false
  );
  o.rotation.x = -PI2;
  ripple.push(o);
}
for (let j = 0; j < 78; j++) {
  let side = j % 2 ? 1 : -1,
    d = r(2.74, 4.19),
    z = r(-7, 7);
  let o = mesh(memorySet, pebble, stoneMat, d * side, 0.077, z);
  o.scale.set(r(0.3, 0.94), r(0.35, 0.85), r(0.26, 1));
  o.rotation.set(r(0, 1), r(0, 6), r(0, 1));
  if (j % 3 === 0) {
    let x = 2.25 * side;
    mesh(memorySet, new T.CylinderGeometry(0.036, 0.044, 0.34, 8), ricePaper, x, 0.2, z);
    mesh(memorySet, new T.OctahedronGeometry(0.046), hot, x, 0.393, z).scale.y = 2.27;
  }
}
function memoryShot(h, b, i, t) {
  memorySet.visible = true;
  memorySet.position.set(h.x, h.y + 0.58, h.z - 8.9);
  boat.position.set(0.34 * cos(t), 0.065 + 0.019 * sin(t * 2.36), mix(-1.3, 1.3, b));
  boat.rotation.set(0.041 * cos(t), i === 2 ? 0.28 : -0.92 + 0.37 * sin(t * 0.41), 0.06 * sin(t * 1.7));
  let p = waterG.attributes.position;
  for (let k = 0; k < p.count; k++) {
    let u = p.getX(k),
      v = p.getZ(k);
    p.setY(
      k,
      0.018 * sin(6 * u + 3 * v + t * 2) +
        0.013 * cos(7 * v + t * 1.22) +
        0.008 * sin(13 * u + t + v * 9)
    );
  }
  p.needsUpdate = true;
  waterG.computeVertexNormals();
  for (let [k, o] of ripple.entries()) {
    let s = wrap(t * 0.38 + k * 0.25, 1);
    o.position.x = boat.position.x;
    o.position.z = boat.position.z - s * 0.56;
    o.scale.setScalar(0.42 + 1.42 * s);
    o.material.opacity = 0.18 * (1 - s);
  }
  let a = worldPos(boat);
  cam.position
    .copy(a)
    .add(
      i === 2
        ? new V(0.54, 3.28 - uClamp(b), 1.13)
        : i === 5
          ? new V(-1.56, 0.77, 1.98)
          : new V(0.67, 1.16, 3.47 - b)
    );
  cam.lookAt(a.add(new V(0, 0.24, 0)));
  cam.updateMatrixWorld();
}
function uClamp(v) {
  return 0.7 * clamp(v);
}
// Needle fringes break up the low polygon tree crowns at close range.
const firG = new T.PlaneGeometry(1, 1, 2, 4).translate(0, 0.5, 0);
const firTex = paint(512, (c, n) => {
  function tuft(x, y, theta, len, depth) {
    let ex = x + cos(theta) * len,
      ey = y + sin(theta) * len;
    c.strokeStyle =
      depth === 2
        ? '#38414a'
        : depth
          ? '#244047'
          : pick(['#42616c', '#182f40', '#375365', '#6a858b', '#243b52']);
    c.lineWidth = [1.5, 2.3, 3.5][depth];
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(ex, ey);
    c.stroke();
    if (!depth) return;
    let count = depth === 2 ? 12 : 9;
    for (let k = 0; k < count; k++) {
      let w = k / count;
      for (let s of [-1, 1])
        tuft(
          mix(x, ex, w),
          mix(y, ey, w),
          theta + s * r(0.34, 1.16),
          len * r(0.21, 0.38) * (1 - w * 0.64),
          depth - 1
        );
    }
  }
  for (let j = 0; j < 19; j++) {
    let h = 467 - 22 * j;
    for (let s of [-1, 1])
      tuft(256, h, (s === 1 ? 0 : PI) + s * r(0.01, 0.37), r(0.79, 1.16) * (168 - 7.9 * j), 2);
  }
});
const firM = lit(0xffffff, { map: firTex, alphaTest: 0.26, side: T.DoubleSide });
let trailing = [],
  scarfMesh;
function silkSpring(dt, speed) {
  if (!scarfMesh) {
    let pts = [],
      uv = [],
      faces = [];
    for (let i = 0; i <= 15; i++) {
      pts.push(0, 0, 0, 0, 0, 0);
      uv.push(0, 1 - i / 15, 1, 1 - i / 15);
      let a = i * 2;
      if (i) faces.push(a - 2, a - 1, a, a, a - 1, a + 1);
    }
    scarfMesh = mesh(
      scene,
      geo(pts, null, faces, uv),
      new T.MeshStandardMaterial({
        side: T.DoubleSide,
        color: uniformsByCoat[prefs.coat].scarf,
        roughness: 0.66,
      }),
      0,
      0,
      0,
      false
    );
    scarfMesh.frustumCulled = false;
  }
  scarfMesh.visible = prefs.scarf;
  if (!scarfMesh.visible) return;
  let anchor = worldPos(bones.Neck).add(new V(0.117, 0.044, -0.156).applyQuaternion(ren.quaternion));
  let right = new V(1, 0, 0).applyQuaternion(ren.quaternion);
  let back = new V(0, 0, -1).applyQuaternion(ren.quaternion);
  if (!trailing.length || anchor.distanceTo(trailing[0].v) > 1.36) {
    trailing = Array.from({ length: 16 }, (_, i) => {
      let a = anchor.clone().addScaledVector(back, i * 0.075);
      return { v: a, prev: a.clone() };
    });
  }
  trailing[0].v.copy(anchor);
  let t = time.value,
    force = back
      .clone()
      .multiplyScalar(4 + speed * 2.4)
      .add(new V(sin(t * 3) * 3 + worldWind.value * 2, -10, cos(t * 2) * 2));
  for (let i = 1; i <= 15; i++) {
    let p = trailing[i],
      q = p.v.clone(),
      v = p.v
        .clone()
        .sub(p.prev)
        .multiplyScalar(pow(0.86, dt * 60));
    p.prev.copy(q);
    p.v.add(v).addScaledVector(force, dt * dt);
  }
  for (let k = 0; k < 6; k++)
    for (let i = 1; i <= 15; i++) {
      let a = trailing[i - 1].v,
        b = trailing[i].v,
        delta = b.clone().sub(a),
        d = max(0.0001, delta.length());
      delta.multiplyScalar((d - 0.071) / d);
      b.addScaledVector(delta, i === 1 ? -1 : -0.54);
      if (i > 1) a.addScaledVector(delta, 0.46);
      let local = b.clone().sub(anchor).dot(back);
      if (local < min(i * 0.045, 0.26)) b.addScaledVector(back, min(i * 0.045, 0.26) - local);
    }
  let p = scarfMesh.geometry.attributes.position;
  for (let [i, v] of trailing.entries()) {
    let k = i / 15,
      w = right.clone().multiplyScalar(0.072 - 0.018 * k);
    w.y += sin(i * 0.62 + t * 4) * k * 0.036;
    for (let j = 0; j < 2; j++) {
      let q = v.v.clone().addScaledVector(w, j ? 1 : -1);
      p.setXYZ(2 * i + j, q.x, q.y, q.z);
    }
  }
  p.needsUpdate = true;
  scarfMesh.geometry.computeVertexNormals();
}
// Luminous cuts retain the path of the tip, including the wake of a thrust.
const cuts = [];
