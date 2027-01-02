const vel = new V(),
  axes = new V(),
  forward = new V(),
  bones = {},
  quat = T.Quaternion;
let lagX = 0,
  lagZ = 0,
  lv = 0,
  lz = 0,
  turn = 0,
  landTime = 0,
  footstep = 0,
  stepSide = 0,
  lock = false,
  shake = 0,
  focusDist = 4,
  hitStop = 0,
  stopTime = 0,
  hitStun = 0,
  desiredTip = new V(),
  dashDir = new V(),
  stepAngle = 0,
  serial = 0,
  lastSerial = 0,
  drawTime = 0;
let strikes = [],
  strikeTime = 0,
  dodgeTime = 0,
  evadeLock = 0,
  guard = 0,
  guardLock = 0,
  move = null,
  queued = '',
  chainTime = 0,
  sequence = '',
  stam = 100,
  resolve = 0;
const contacts = [0, 1].map(() => {
  let m = mesh(
    scene,
    newPlane,
    flat(0x030911, { map: dustMap, transparent: true, depthWrite: false }),
    0,
    0,
    0,
    false
  );
  m.rotation.x = -PI2;
  m.scale.set(0.46, 0.69, 1);
  return m;
});
function cloth(dt) {
  let force = clamp(turn, -0.9, 0.9) * 0.49 + (move ? move.sign * 0.14 : 0);
  lv += ((force - lagX) * 136 - lv * 14) * dt;
  lagX = clamp(lagX + lv * dt, -0.51, 0.51);
  lz +=
    (((dodgeTime > 0 ? 0.47 : 0) + dy * 0.035 + stopTime - 0.09 * abs(turn) - lagZ) * 107 - lz * 13) *
    dt;
  lagZ = clamp(lagZ + lz * dt, -0.27, 0.52);
}
function worldPos(o) {
  return o.getWorldPosition(new V());
}
function turnBone(o, child, goal) {
  let origin = worldPos(o),
    a = worldPos(child).sub(origin).normalize(),
    b = goal.clone().sub(origin).normalize(),
    rot = new quat().setFromUnitVectors(a, b);
  o.quaternion.copy(
    o.parent
      .getWorldQuaternion(new quat())
      .invert()
      .multiply(rot)
      .multiply(o.getWorldQuaternion(new quat()))
  );
  o.updateWorldMatrix(false, true);
}
// Solve the two circles in the limb plane. Stay just inside the extension limit.
function ik(a, b, c, target, pole) {
  let A = worldPos(a),
    B = worldPos(b),
    D = worldPos(c),
    L = A.distanceTo(B),
    R = B.distanceTo(D),
    u = target.clone().sub(A),
    d = clamp(u.length(), abs(L - R) + 0.0001, L + R - 0.0001);
  u.normalize();
  let f = (L * L - R * R + d * d) / (2 * d);
  let q = pole.addScaledVector(u, -pole.dot(u)).normalize();
  turnBone(a, b, A.addScaledVector(u, f).addScaledVector(q, sqrt(max(0, L * L - f * f))));
  turnBone(b, c, target);
}
const strokeMat = new T.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  side: T.DoubleSide,
  depthWrite: false,
  blending: T.AdditiveBlending,
  vertexColors: true,
});
const trailMesh = mesh(scene, new T.BufferGeometry(), strokeMat, 0, 0, 0, false);
trailMesh.frustumCulled = false;
let ribbons = [];
for (let key of ['position', 'color'])
  trailMesh.geometry.setAttribute(
    key,
    new T.BufferAttribute(new Float32Array(9 * 48), 3).setUsage(T.DynamicDrawUsage)
  );
trailMesh.geometry.setIndex(
  new T.BufferAttribute(new Uint16Array(12 * 48), 1).setUsage(T.DynamicDrawUsage)
);
trailMesh.visible = false;
function ribbon(dt) {
  for (let q of ribbons) q.age += dt;
  ribbons = ribbons.filter((q) => q.age < 0.21);
  if (move && move.progress > 0.14 && move.progress < 0.86 && sword) {
    ribbons.push({
      age: 0,
      n: serial,
      a: sword.localToWorld(new V(0, 0.32, 0)),
      b: sword.localToWorld(new V(0, 1.32, 0)),
      ink: move.ink,
    });
  }
  if (ribbons.length > 48) ribbons.splice(0, ribbons.length - 48);
  let P = [],
    I = [],
    C0 = [];
  for (let [j, q] of ribbons.entries()) {
    let t = (1 - q.age / 0.21) * (prefs.safe ? 0.51 : 1),
      c = q.ink,
      i = j * 3;
    P.push(...q.a.toArray(), ...q.a.clone().lerp(q.b, 0.96).toArray(), ...q.b.toArray());
    C0.push(
      0,
      0,
      0,
      c.r * t * 0.61,
      c.g * t * 0.61,
      c.b * t * 0.61,
      c.r * t * 2.8,
      c.g * t * 2.8,
      c.b * t * 2.8
    );
    if (j && ribbons[j - 1].n === q.n)
      I.push(i - 3, i, i + 1, i - 3, i + 1, i - 2, i - 2, i + 1, i + 2, i - 2, i + 2, i - 1);
  }
  trailMesh.visible = !!I.length;
  if (I.length) {
    let g = trailMesh.geometry,
      a = g.attributes;
    a.position.array.set(P);
    a.color.array.set(C0);
    g.index.array.set(I);
    a.position.needsUpdate = a.color.needsUpdate = g.index.needsUpdate = true;
    g.setDrawRange(0, I.length);
  }
}
let tassels = [];
function equipBlade(dt, speed) {
  let moving = smooth(0.6, 2.35, speed),
    t = move?.progress || 0;
  sword.visible = !!fight || !!move || guard > 0 || drawTime > 0 || dodgeTime > 0;
  sheathed.visible = true;
  sheathed.position.set(0.304, 0.974, -0.026);
  sheathed.children.forEach((v, i) => (v.visible = !sword.visible || i < 5));
  if (!sword.visible) return;
  let dir = new V(-0.54 - 0.16 * sin(PI * moving), -0.41, mix(0.89, -0.93, moving)),
    target = new V(-0.42, 1.04, mix(0.28, -0.18, moving));
  if (guard > 0) {
    dir.set(0.84, 0.78, 0.14);
    target.set(-0.33, 1.07, 0.45);
  }
  if (move) poseCut(move, t, dir, target);
  if (lock && fight && !move && guard <= 0 && dodgeTime <= 0) {
    dir.set(-0.21, 0.44, 1).applyAxisAngle(upV, lookAcross);
    target.set(-0.3, 1, 0.33).applyAxisAngle(upV, lookAcross);
  }
  target.y -= max(0, 1.02 - ren.worldToLocal(worldPos(bones.Hips)).y) * 0.6;
  dir.normalize();
  let fixed = ren.localToWorld(target.clone());
  let pole = new V(-1, -1, -0.4).applyQuaternion(ren.quaternion);
  ik(bones.RightArm, bones.RightForeArm, handJoint, fixed, pole);
  handJoint.getWorldPosition(sword.position);
  ren.worldToLocal(sword.position);
  sword.position.addScaledVector(dir, 0.05);
  if (move?.heavy || move?.plane === 'descend' || guard > 0)
    ik(
      bones.LeftArm,
      bones.LeftForeArm,
      bones.LeftHand,
      ren.localToWorld(sword.position.clone().addScaledVector(dir, -0.133)),
      new V(1, -0.8, -0.27).applyQuaternion(ren.quaternion)
    );
  let q = new quat().setFromUnitVectors(upV, dir);
  sword.quaternion.slerp(q, 1 - Math.exp(-(move ? 58 : 21) * dt));
  if (move) iron.emissive.copy(move.ink).multiplyScalar(0.36 + 0.37 * sin(t * PI));
  else iron.emissive.setRGB(0.022, 0.042, 0.061);
  desiredTip = sword.localToWorld(new V(0, 1.2, 0));
}
function animate(dt, speed, action) {
  if (!mixer) return;
  if (!bones.Hips) {
    ren.traverse((n) => {
      if (n.isBone) bones[n.name.replace('mixamorig', '')] = n;
    });
    for (let k of [-1, 1]) {
      let a = group(ren, k * 0.29, 1, 0);
      mesh(a, new T.CylinderGeometry(0.03, 0.009, 0.23, 6), alloy, 0, -0.115, 0);
      tassels.push(a);
    }
  }
  if (!clips[action]) action = 'Idle';
  if (action !== playing || (move && lastSerial !== serial)) {
    let sync = gaits[playing] && gaits[action],
      old = clips[playing],
      ph = sync ? old.time / old.getClip().duration : 0;
    if (action !== playing) old?.fadeOut(move ? 0.064 : 0.137);
    let c = clips[action]
      .reset()
      .fadeIn(move ? 0.064 : 0.137)
      .play();
    if (sync) c.time = wrap(ph - gaits[playing][1] + gaits[action][1], 1) * c.getClip().duration;
    if (action === 'Interact' && pickup) c.time = 0.27;
    playing = action;
    lastSerial = serial;
  }
  let c = clips[action];
  c.timeScale = move
    ? c.getClip().duration / move.duration
    : action === 'Sword_Dash'
      ? 4.44
      : action === 'Interact'
        ? 2.31
        : gaitSpeed(action, speed);
  mixer.update(dt);
  ren.updateWorldMatrix(true, true);
  let sp = bones.Spine2;
  findGaze(dt);
  if (bones.Head) {
    let t = time.value;
    let speaking = movie?.who === 'R';
    bones.Head.rotation.y += gaze * 0.7;
    bones.Head.rotation.y += speaking
      ? 0.061 * sin(t * 2.1)
      : 0.083 * sin(t * 1.09) - clamp(turn * 0.09, -0.19, 0.19);
    bones.Head.rotation.x += 0.037 * sin(t * 2.04) + (speaking ? 0.046 * sin(t * 6.11) : 0);
  }
  sp.rotation.y += gaze * 0.29 + lookAcross;
  if (pickup) sp.rotation.x += 0.26 * sin(PI * clamp(pickup.t / 0.63));
  adjustCollar(dt);
  sp.rotation.y += move ? move.sign * (0.27 - 0.61 * move.progress) : sin(clock * 2.7) * 0.035;
  sp.rotation.x += 0.023 * sin(clock * 2.71);
  if (move && ['ascend', 'descend', 'drop'].includes(move.plane)) {
    let v = smooth(0.14, 0.73, move.progress);
    sp.rotation.x += (move.plane === 'ascend' ? 1 - v : v) * 0.36 - 0.145;
    sp.rotation.z += (move.plane === 'ascend' ? 0.09 : -0.09) * sin(PI * v);
  }
  ren.rotation.z = damp(ren.rotation.z, clamp(-turn * 0.19, -0.24, 0.24), 12, dt);
  ren.rotation.x = damp(ren.rotation.x, 0.011 * speed - 0.55 * stopTime + landTime * 0.4, 12, dt);
  ren.position.y = -0.035 - 0.08 * stopTime - 0.18 * landTime;
  for (let [i, k] of ['Left', 'Right'].entries()) {
    let a = bones[k + 'UpLeg'],
      b = bones[k + 'Leg'],
      f = bones[k + 'Foot'],
      v = worldPos(f),
      y = floor(v.x, v.z),
      planted = 1 - smooth(0.16, 0.34, v.y - hero.position.y),
      go = shoeTarget(i, v, action, c, speed, planted);
    go.y = mix(v.y, y + 0.148, planted);
    if (!air && dodgeTime <= 0 && planted > 0.12)
      ik(a, b, f, go, new V(0, 0, 1).applyQuaternion(ren.quaternion));
    let p = contacts[i];
    groundPlane(p, go.x, go.z, 0.052, ren.rotation.y);
    p.material.opacity = 0.79 * clamp(1 - (v.y - y - 0.12) * 3);
    let a1 = tassels[i];
    a1.rotation.z = lagX * 1.7 + sin(clock * 5 + i) * 0.127;
    a1.rotation.x = lagZ + speed * 0.069;
  }
  pickupHand();
  bladeLife(dt, speed);
  silkSpring(dt, speed);
  ribbon(dt);
}
function input() {
  let x = Number(!!(keys.KeyD || keys.ArrowRight)) - Number(!!(keys.KeyA || keys.ArrowLeft)) + stickX,
    z = Number(!!(keys.KeyW || keys.ArrowUp)) - Number(!!(keys.KeyS || keys.ArrowDown)) - stickY;
  axes.set(x * cos(yaw) + z * sin(yaw), 0, x * sin(yaw) - z * cos(yaw));
  if (axes.lengthSq() > 1) axes.normalize();
  return axes;
}
function contact(large = false, at = null) {
  let f = bones[(stepSide++ % 2 ? 'Left' : 'Right') + 'Foot'],
    v = at || (f ? worldPos(f) : hero.position.clone());
  v.y = floor(v.x, v.z) + 0.055;
  if (iceHere(v.x, v.z)) {
    burst(v, 12, 0x9af6ff, 1.06);
    tone(256, 0.13, 0.025, 0.43);
    tone(1125, 0.097, 0.016, 0.51);
    return;
  }
  if (river(idxAt(v.z)) && abs(v.z - bankLine(idxAt(v.z), v.x)) < 5.44) {
    tone(125, 0.089, 0.081, 0.59);
    foot(true);
    return;
  }
  let stone = stoneAt(v.x, v.z);
  burst(v, large ? 18 : 6, stone ? 0x8c8180 : 0xc7e3fb, large ? 1.32 : 0.68);
  foot(stone);
  footprint(v, large);
}
function collide(h, prior = h.z) {
  if (!openLand) {
    h.z = min(h.z, 3);
    for (let j = 0; j < 10; j++) {
      let g = -160 * j - 146;
      if (h.z > g + 1.39) break;
      let locked = !journey.cleared.has(gateID(j)) || j === 9;
      if (locked) {
        h.z = max(h.z, g + 1.25);
        break;
      }
      if (abs(h.z - g) < 1.38 && abs(h.x - road(g)) > 2.08) {
        h.z = g + (prior >= g ? 1.39 : -1.39);
      }
    }
    if (!fight && !trial && !movie) {
      let j = idxAt(h.z),
        u = -h.z - j * 160;
      if (abs(u - 68) < 2 || abs(u - 70) < 2 || abs(u - 126) < 2) {
        let hub =
          abs(u - 126) < 2
            ? 'DHB'.includes(routeTypes[journey.region][j])
              ? null
              : place(j)
            : u < 69
              ? sidePlace(j)
              : cachePlace(j);
        if (hub && h.y < hub.y + (u >= 69 && u < 72 ? 0.55 : 1.41)) {
          let dx = h.x - hub.x,
            dz = h.z - hub.z,
            d = hypot(dx, dz),
            radius = u >= 69 && u < 72 ? 0.74 : 0.83;
          if (d < radius) {
            h.x = hub.x + (d > 0.0001 ? (dx * radius) / d : 0);
            h.z = hub.z + (d > 0.0001 ? (dz * radius) / d : radius);
          }
        }
      }
    }
  }
  for (let o of solid) {
    let x = h.x - o.x,
      z = h.z - o.z,
      d = x * x + z * z,
      b = o.b + 0.29;
    if (d < b * b && h.y < o.h && !(Wings.active && air > 3 && o.b < 0.65)) {
      if (d < 0.000001) {
        h.z = o.z + b;
        continue;
      }
      let f = b / sqrt(d);
      h.x = o.x + x * f;
      h.z = o.z + z * f;
    }
  }
  if (openLand) {
    h.x = clamp(h.x, -282, 282);
    h.z = clamp(h.z, -282, 282);
  } else h.x = clamp(h.x, road(h.z) - 49, road(h.z) + 49);
  if (fight) {
    let p = fight.p,
      d = dist(h.x, h.z, p);
    if (d > 9.4) {
      h.x = p.x + ((h.x - p.x) * 9.4) / d;
      h.z = p.z + ((h.z - p.z) * 9.4) / d;
    }
  }
}
function motion(dt) {
  let h = hero.position,
    a = input(),
    running = keys.ShiftLeft || keys.ShiftRight || hypot(stickX, stickY) > 0.84;
  let hx = h.x,
    hz = h.z;
  if (pickup) {
    pickup.t += dt;
    if (move || guard > 0 || dodgeTime > 0 || air || fight || pickup.t > 0.63 || a.lengthSq() > 0.02)
      pickup = null;
  }
  let speed =
    hitStun > 0 ? 0 : keys.KeyZ ? 1.65 : running ? (gearOn(3) ? 8.85 : openLand ? 7.54 : 6.53) : 3.8;
  if (Wings.active) speed = (gearOn(5) ? 21 : 16.4) * (running ? 1.15 : 1);
  if (guard > 0) speed *= 0.37;
  if (move) speed *= 0.26;
  if (lock && fight) {
    let e = foe.position;
    yaw += diff(atan2(e.x - h.x, h.z - e.z), yaw) * (1 - Math.exp(-10 * dt));
  }
  if (keys.KeyV) yaw -= dt * 2.3;
  if (keys.KeyB) yaw += dt * 2.3;
  if (!air && dodgeTime <= 0 && !a.lengthSq() && vel.length() > 3.1 && stopTime <= 0) {
    stopTime = 0.245;
    contact(true);
  }
  vel.lerp(
    a.clone().multiplyScalar(speed),
    1 - Math.exp(-dt * (air ? (Wings.active ? 6.3 : 3) : !a.lengthSq() ? 12 : 16))
  );
  let v = vel.length(),
    heading = ren.rotation.y;
  if (!move && guard <= 0) {
    if (dodgeTime > 0) heading = atan2(dashDir.x, dashDir.z);
    else if (pickup && dist(h.x, h.z, pickup.p) > 0.27)
      heading = atan2(pickup.p.x - h.x, pickup.p.z - h.z);
    else if (a.lengthSq() > 0.008) {
      heading = atan2(a.x, a.z);
      if (lock && fight) {
        let rel = diff(heading, PI - yaw);
        retreat = abs(rel) > (retreat ? 1.51 : 1.69);
        if (retreat) heading += PI;
      } else retreat = false;
    } else if (lock && fight) heading = PI - yaw;
  }
  let nextSign = lock && fight && retreat ? -1 : 1;
  if (strideSign !== nextSign) plantedFeet.fill(null);
  strideSign = nextSign;
  let counter =
    lock && fight && !move && guard <= 0 && dodgeTime <= 0
      ? clamp(diff(PI - yaw, heading) * 0.53, -0.66, 0.66)
      : 0;
  lookAcross = damp(lookAcross, counter, 13, dt);
  let delta = diff(heading, ren.rotation.y);
  turn = damp(turn, delta, 12, dt);
  ren.rotation.y += delta * (1 - Math.exp(-19 * dt));
  if (dodgeTime > 0) {
    h.addScaledVector(dashDir, dt * (5.7 + (10 * dodgeTime) / 0.34));
    if (!air) {
      burst(h, 3);
      if (frame % 3 === 0) footprint(h, true);
    }
  } else h.addScaledVector(vel, dt);
  if (move) {
    let thrust = move.progress > 0.18 && move.progress < 0.52 ? move.travel / (move.duration * 0.34) : 0;
    h.addScaledVector(forward, thrust * dt);
  }
  collide(h, hz);
  let fall = air;
  if (Wings.active) Wings.fly(dt, h);
  else {
    dy -= 16 * dt;
    air = max(0, air + dy * dt);
    if (!air) dy = 0;
  }
  h.y = floor(h.x, h.z) + air;
  if (fall > 0 && !air) {
    landTime = 0.19;
    contact(true);
  }
  let pace = dt > 0 ? min(v, hypot(h.x - hx, h.z - hz) / dt) : 0;
  groundPace = damp(groundPace, pace, pace < groundPace ? 19 : 22, dt);
  // Do not cycle a sprint against a wall.
  if (v > 1 && pace < 0.13 && dodgeTime <= 0 && !move) vel.multiplyScalar(0.54);
  v = groundPace;
  landTime = max(0, landTime - dt);
  stopTime = max(0, stopTime - dt);
  hitStun -= dt;
  let action =
    hitStun > 0
      ? 'Hit_Chest'
      : dodgeTime > 0
        ? 'Sword_Dash'
        : move
          ? move.clip
          : guard > 0
            ? 'Sword_Block'
            : air
              ? 'Jump_Loop'
              : pickup
                ? 'Interact'
                : v > (playing === 'Sprint_Loop' ? 4.5 : 4.95)
                  ? 'Sprint_Loop'
                  : v > (playing === 'Run' ? 2.08 : 2.41)
                    ? 'Run'
                    : v > (playing === 'Walk' ? 0.28 : 0.47)
                      ? 'Walk'
                      : fight
                        ? 'Sword_Idle'
                        : 'Idle';
  animate(dt, v, action);
  groundPlane(shadow, h.x, h.z, 0.049);
  shadow.material.opacity = 0.84 * clamp(1 - air * 0.76);
}
function camera(dt) {
  let h = hero.position,
    focus = h.clone();
  if (!Number.isFinite(eyeHeight) || abs(h.y - eyeHeight) > 1.28) eyeHeight = h.y;
  eyeHeight = damp(eyeHeight, h.y, air ? 15 : 19, dt);
  combatMix = damp(combatMix, fight ? 1 : 0, 5, dt);
  duelZoom = max(0, duelZoom - dt);
  let intro = fight && prefs.cinema ? smooth(0, 1.7, duelZoom) : 0;
  focus.y = eyeHeight + 1.39 + 0.18 * combatMix + 0.25 * intro;
  let d =
    (trial?.myth ? [6.4, 6.6, 4.6, 5.7, 12.5, 5.32][trial.myth.s.i] : prefs.distance) +
    (Wings.active ? 3.48 : 0) +
    1.04 * combatMix +
    1.97 * intro;
  let off = new V(-sin(yaw) * cos(tilt), sin(tilt), cos(yaw) * cos(tilt));
  let side = (0.45 + 0.51 * combatMix) * clamp(cam.aspect / 0.95, 0.46, 1);
  focus.x += cos(yaw) * side;
  focus.z += sin(yaw) * side;
  for (let k = 0.6; k < d; k += 0.34) {
    let x = focus.x + k * off.x,
      z = focus.z + k * off.z;
    if (focus.y + k * off.y < floor(x, z) + 0.32) {
      d = max(1.11, k - 0.27);
      break;
    }
  }
  let wall = -idxAt(h.z) * 160 - 146;
  for (let z of openLand ? [] : [wall, wall + 160])
    if (z < 0 && abs(off.z) > 0.02) {
      let s = (z - focus.z) / off.z;
      if (
        s > 0.65 &&
        s < d + 1.1 &&
        (abs(focus.x + off.x * s - road(z)) > 2 || !journey.cleared.has(gateID(idxAt(z))))
      )
        d = min(d, max(1.07, s - 1.08));
    }
  for (let o of solid) {
    let x = o.x - focus.x,
      z = o.z - focus.z,
      s = x * off.x + z * off.z;
    if (
      s > 0.6 &&
      s < d + o.b &&
      o.h > focus.y + off.y * s &&
      hypot(x - off.x * s, z - off.z * s) < o.b + 0.16
    )
      d = min(d, max(1.04, s - o.b - 0.25));
  }
  if (intro > 0.95) focusDist = d;
  focusDist = d < focusDist ? d : damp(focusDist, d, 10, dt);
  cam.position.copy(focus).addScaledVector(off, focusDist);
  let cp = cam.position;
  cp.y = max(cp.y, floor(cp.x, cp.z) + 0.38);
  if (shake > 0 && prefs.shake) {
    let n = shake * prefs.shakeLevel;
    focus.x += r(-n, n);
    focus.y += r(-n, n);
  }
  shake = max(0, shake - dt * 0.71);
  cam.lookAt(focus);
  cam.updateMatrixWorld();
}
