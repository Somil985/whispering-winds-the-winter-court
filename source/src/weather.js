function cloud(N, size, blend = false) {
  let g = new T.BufferGeometry();
  for (let k of ['position', 'color'])
    g.setAttribute(k, new T.BufferAttribute(new Float32Array(N * 3), 3));
  let o = add(
    scene,
    new T.Points(
      g,
      new T.PointsMaterial({
        map: dustMap,
        transparent: true,
        vertexColors: true,
        size,
        depthWrite: false,
        blending: blend ? T.AdditiveBlending : T.NormalBlending,
      })
    )
  );
  o.frustumCulled = false;
  return { ...g.attributes, g };
}
const embers = cloud(900, 0.068, true),
  spray = cloud(220, 0.147),
  flecks = [];
const wick = new T.InstancedMesh(spire, hot, 640);
scene.add(wick);
wick.frustumCulled = false;
const prints = [],
  smudge = paint(64, (c) => {
    c.fillStyle = '#acb1c9';
    c.beginPath();
    c.ellipse(32, 41, 20, 19, 0, 0, TAU);
    c.fill();
    c.fillRect(16, 4, 32, 13);
  });
function footprint(v, slide = false) {
  if (stoneAt(v.x, v.z) || (river(idxAt(v.z)) && abs(v.z - bankLine(idxAt(v.z), v.x)) < 5.5)) return;
  let p = prints.find((o) => !o.visible);
  if (!p) {
    if (prints.length >= 46) p = prints.shift();
    else {
      p = mesh(
        scene,
        newPlane,
        flat(0x304160, { map: smudge, transparent: true, depthWrite: false }),
        0,
        0,
        0,
        false
      );
      p.rotation.order = 'YXZ';
    }
    prints.push(p);
  }
  p.visible = true;
  p.position.set(v.x, floor(v.x, v.z) + 0.038, v.z);
  let a = ren.rotation.y;
  let slope =
    (floor(v.x + 0.16 * sin(a), v.z + 0.16 * cos(a)) - floor(v.x - 0.16 * sin(a), v.z - 0.16 * cos(a))) /
    0.32;
  p.rotation.set(-PI2 - Math.atan(slope), a, 0);
  p.scale.set(0.145, slide ? 0.79 : 0.296, 1);
  p.userData.born = clock;
}
function burst(v, n, c = 0xc6dcf4, p = 1) {
  for (let i = 0; i < n; i++)
    flecks.push({
      v: v.clone(),
      d: new V(r(-1, 1) * p, r(0.38, 2.33) * p, r(-1, 1) * p),
      c: new C(c),
      ttl: r(0.2, 0.53),
    });
  if (flecks.length > 220) flecks.splice(0, flecks.length - 220);
}
const wrap = (n, d) => n - d * Math.floor(n / d);
function effects(dt) {
  Letters.update();
  navigation();
  showPass();
  lifeOnRoad(dt);
  decay(dt);
  let h = hero.position,
    t = time.value,
    eye = cam.position;
  sky.position.copy(eye);
  peaks.position.copy(h);
  windPos.value.copy(h);
  gust.value = damp(gust.value, dodgeTime > 0 || strikeTime > 0 ? 2.6 : 0, 9, dt);
  cavern = damp(cavern, kindAt(h.z) === 1 ? 1 : 0, 2, dt);
  let all = atmosphere(dt, h, t, eye);
  Highlands.update(dt, h);
  let count = 0,
    k = 0;
  for (let f of all) {
    if (!f.fire) continue;
    let p = f.v,
      b = t * 8 + f.k,
      w = f.fire;
    if (w <= 0.25)
      for (let i = 0; i < 1; i++) {
        let a = b * 0.35 + i * 2.4,
          m = i ? 0.21 * w : 0;
        dummy.position.set(p.x + m * sin(a), p.y + w * 0.095, p.z + m * cos(a));
        dummy.scale.set(w * 0.16, w * (0.69 + 0.33 * sin(b + i * 3) + 0.19 * cos(b * 2.4)), w * 0.16);
        dummy.rotation.set(0.21 * sin(a), a, 0.28 * cos(b));
        dummy.updateMatrix();
        if (count < 640) wick.setMatrixAt(count++, dummy.matrix);
      }
    if (w > 0.2)
      for (let i = 0; i < 55 && k < 900; i++) {
        let f = wrap(i * 0.317 + t * 0.7, 1),
          a = i * 5.1 + 4 * f;
        embers.position.setXYZ(
          k,
          p.x + w * ((0.19 + 0.36 * f) * cos(a) + f * 0.35),
          p.y + w * (f * 1.77 - 0.18),
          p.z + w * (0.21 + 0.34 * f) * sin(a)
        );
        embers.color.setXYZ(k++, 8 * (1 - f), 2.4 * (1 - f), 0.18);
      }
  }
  wick.count = count;
  wick.instanceMatrix.needsUpdate = true;
  embers.g.setDrawRange(0, k);
  evolveWeather(dt, all, h, t, eye);
  for (let p of prints)
    if (p.visible) {
      p.material.opacity = 0.57 * clamp(1 - (clock - p.userData.born) / 14);
      if (!p.material.opacity) p.visible = false;
    }
  for (let i = flecks.length - 1; i >= 0; i--) {
    let f = flecks[i];
    f.ttl -= dt;
    if (f.ttl <= 0) {
      flecks.splice(i, 1);
      continue;
    }
    f.v.addScaledVector(f.d, dt);
    f.d.y -= dt * 5.3;
  }
  spray.g.setDrawRange(0, flecks.length);
  for (let i = 0; i < flecks.length; i++) {
    let f = flecks[i];
    spray.position.setXYZ(i, f.v.x, f.v.y, f.v.z);
    spray.color.setXYZ(i, f.c.r * f.ttl * 3, f.c.g * f.ttl * 3, f.c.b * f.ttl * 3);
  }
  for (let q of [embers, spray]) q.color.needsUpdate = q.position.needsUpdate = true;
}
