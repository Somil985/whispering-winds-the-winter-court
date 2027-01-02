// Six original articulated builds. Joint nodes stay outside the scene graph.
// One instanced draw per surface type carries the local pose to the foe transform.
const Keepers = (() => {
  const stage = group(foe),
    metallic = new T.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.56,
      roughness: 0.31,
      flatShading: true,
    }),
    lacquer = new T.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.54,
      metalness: 0.14,
      flatShading: true,
    }),
    light = flat(0xffffff),
    shell = new T.IcosahedronGeometry(1, 0),
    tip = new T.ConeGeometry(1, 1, 6);
  const specs = [
    [shell, lacquer],
    [shell, metallic],
    [tip, metallic],
    [unitBox, metallic],
    [stick, metallic],
    [shell, light],
    [ringG, light],
  ];
  const pools = specs.map(([geo, mat], i) => {
    const o = new T.InstancedMesh(geo, mat, 160);
    o.frustumCulled = false;
    o.castShadow = i < 5;
    o.receiveShadow = true;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    o.count = 0;
    stage.add(o);
    return o;
  });
  const gold = 0xe8ae4e,
    coal = 0x161929,
    bone = 0xf3e4c6,
    scarlet = 0x9e1d23;
  function build(i) {
    const root = new T.Group(),
      parts = [],
      joints = [];
    const accent = [0xffb24a, 0x50deff, 0xffd26d, 0xff4a1e, 0x78faff, 0xcc9aff][i];
    const mantle = [0x2a3544, 0x185679, 0x7a3022, 0x421b26, 0x9cc8e8, 0x372f65][i];
    const at = (parent, x = 0, y = 0, z = 0) => group(parent, x, y, z);
    function piece(j, type, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
      const t = at(j, x, y, z);
      t.rotation.set(rx, ry, rz);
      t.scale.set(w, h, d);
      t.updateMatrix();
      t.matrixAutoUpdate = false;
      parts.push({ node: t, type, color: new C(c) });
      return t;
    }
    function bar(j, col, a, b, size, t = 4) {
      const v = new V(...a),
        e = new V(...b),
        d = e.clone().sub(v);
      v.lerp(e, 0.5);
      const o = piece(j, t, col, v.x, v.y, v.z, size, d.length(), size);
      o.quaternion.setFromUnitVectors(up, d.normalize());
      o.updateMatrix();
      return o;
    }
    const core = at(root, 0, i === 4 ? 1.25 : i === 3 ? 1.05 : 1.43, 0);
    const mask = at(core, 0, i === 1 ? 0.88 : i === 4 ? 0.73 : 0.74, i === 4 ? 0.89 : 0.19);
    const sides = [-1, 1];
    function face(width, height) {
      piece(mask, 1, coal, 0, 0, 0, width, height, width * 0.91);
      piece(mask, 1, bone, 0, -0.015, width * 0.56, width * 0.81, height * 0.91, width * 0.51);
      piece(mask, 0, coal, 0, 0.016, width * 0.91, width * 0.78, height * 0.21, width * 0.23);
      for (let s of sides) {
        piece(
          mask,
          5,
          accent,
          s * width * 0.39,
          0.014,
          width * 1.14,
          width * 0.25,
          0.028,
          0.032,
          0,
          0,
          s * 0.29
        );
        piece(
          mask,
          2,
          gold,
          s * width * 0.58,
          height * 0.55,
          0.018,
          0.055,
          height * 1.31,
          0.059,
          0,
          0,
          -s * 0.58
        );
      }
      piece(mask, 1, gold, 0, -0.072, width * 1.06, 0.039, 0.153, 0.085);
    }
    function antler(x, s, n) {
      let start = [x, 0.06, 0.04];
      for (let k = 0; k < n; k++) {
        let end = [s * (0.37 + k * 0.2), 0.32 + k * 0.183, -0.036 * k];
        bar(mask, k % 2 ? gold : bone, start, end, 0.054 - 0.004 * k);
        bar(mask, accent, end, [end[0] + 0.05 * s, end[1] + 0.36, end[2] + 0.16], 0.052, 2);
        if (k > 0) bar(mask, bone, end, [end[0] + s * 0.22, end[1] + 0.28, end[2] - 0.14], 0.03, 2);
        start = end;
      }
    }
    const phase = at(root, 0, 1.51, -0.44);
    const pose = [];
    function legs(x, y, z, length, sign, key, quadruped = false) {
      const hip = at(quadruped ? core : root, x, y, z),
        knee = at(hip, 0, -length * 0.5, 0.09);
      piece(hip, 0, mantle, 0, -0.29 * length, 0.027, 0.152 * length, 0.367 * length, 0.165 * length);
      piece(knee, 1, gold, 0, 0, 0.065, 0.147, 0.14, 0.162);
      piece(knee, 4, coal, 0, -0.218 * length, -0.023, 0.094, length * 0.47, 0.089);
      piece(
        knee,
        1,
        quadruped ? gold : coal,
        0,
        -0.45 * length,
        0.089,
        0.12,
        0.092,
        quadruped ? 0.145 : 0.204
      );
      pose.push((o) => {
        const step = o.stride * sign * sin(o.t * 8 + key);
        hip.rotation.x = step * 0.59 + 0.17 * o.wind;
        knee.rotation.x = -Math.max(0, step) * 0.75 - 0.1 * o.wind;
      });
    }
    if (i === 0 || i === 5) {
      // Aoi wears layered lamellar armor. The last keeper has a floating orbit of six arms.
      const final = i === 5;
      face(0.23, 0.31);
      piece(core, 0, mantle, 0, 0.088, 0, 0.52, 0.576, 0.31);
      for (let k = 0; k < 6; k++) {
        let w = 0.84 - k * 0.056;
        piece(core, 3, k === 4 ? gold : coal, 0, 0.34 - 0.12 * k, 0.154, w, 0.125, 0.32, 0.12);
        piece(core, 3, k % 2 ? gold : accent, 0, 0.3 - 0.12 * k, 0.328, w, 0.022, 0.035);
      }
      for (let s of sides) {
        if (!final) legs(s * 0.19, 1, 0, 1, s, 0);
        for (let k = 0; k < 4; k++)
          piece(
            core,
            3,
            k === 1 ? gold : mantle,
            s * (0.294 + 0.042 * k),
            -0.31 - k * 0.116,
            0,
            0.34,
            0.141,
            0.58,
            0,
            0,
            s * 0.24
          );
        for (let k = 0; k < (final ? 3 : 1); k++) {
          const arm = at(core, s * 0.44, 0.35 - k * 0.24, -0.13 * k),
            wrist = at(arm, s * 0.12, -0.61, 0.08);
          piece(arm, 0, coal, 0, -0.25, 0, 0.168, 0.43, 0.176);
          for (let q = 0; q < 3; q++)
            piece(
              arm,
              3,
              q === 2 ? gold : mantle,
              s * 0.06,
              -0.126 * q,
              0,
              0.404,
              0.131,
              0.5,
              0,
              0,
              s * 0.2
            );
          bar(arm, gold, [0, -0.2, 0], [s * 0.12, -0.62, 0.08], 0.087);
          piece(wrist, 1, coal, 0, 0, 0, 0.155, 0.17, 0.15);
          if (final || s < 0) {
            bar(wrist, gold, [0, -0.23, 0], [0, 0.31, 0], 0.041);
            piece(wrist, 4, gold, 0, 0.248, 0, 0.14, 0.043, 0.14);
            piece(wrist, 3, bone, 0, 0.94, 0, 0.1, 1.38, 0.052);
            piece(wrist, 2, bone, 0, 1.74, 0, 0.059, 0.25, 0.042);
            piece(wrist, 5, accent, 0.047, 0.98, 0, 0.019, 0.75, 0.045);
          } else {
            piece(wrist, 1, scarlet, 0, -0.29, 0, 0.159, 0.454, 0.181);
            piece(wrist, 5, accent, 0, -0.32, 0.112, 0.114, 0.33, 0.12);
          }
          pose.push((o) => {
            arm.rotation.z =
              s *
              ((final ? 2.18 - 0.64 * k : 0.6) +
                0.38 * o.wind +
                0.32 * o.cast +
                0.11 * sin(o.t * 3 + k) -
                0.45 * o.release);
            arm.rotation.x = -0.58 - 0.73 * o.wind + 0.19 * k;
            wrist.rotation.x = 1.02 - 1.41 * o.wind + 1.28 * o.release;
            wrist.rotation.z = s * (0.5 + 0.18 * k);
          });
        }
      }
      if (!final) {
        piece(mask, 2, coal, 0, 0.278, 0, 0.62, 0.42, 0.62);
        piece(mask, 4, gold, 0, 0.079, 0, 0.62, 0.032, 0.62);
        piece(mask, 5, accent, 0, 0.39, 0.23, 0.065, 0.145, 0.071);
      } else {
        for (let k = 0; k < 11; k++)
          piece(
            core,
            2,
            k % 3 ? mantle : gold,
            sin(k * 2.4) * 0.23,
            -0.657,
            cos(k * 2.4) * 0.23,
            0.136,
            1.35,
            0.14,
            0,
            0,
            sin(k) * 0.27
          );
        piece(core, 6, accent, 0, 0.52, -0.45, 1.24, 1.24, 1.24);
        for (let k = 0; k < 12; k++)
          piece(
            phase,
            2,
            gold,
            1.42 * sin((k * PI) / 6),
            1.42 * cos((k * PI) / 6),
            0,
            0.091,
            0.58,
            0.096,
            0,
            0,
            (-k * PI) / 6
          );
      }
    } else if (i === 1) {
      // The tide reader winds and unwinds a spine of overlapping lacquer scales.
      face(0.32, 0.358);
      for (let i = 0; i < 16; i++) {
        const q = i / 15,
          sp = at(root);
        piece(
          sp,
          0,
          i % 2 ? mantle : 0x254161,
          0,
          0,
          0,
          0.42 - q * 0.26,
          0.33 - q * 0.13,
          0.415 - q * 0.24
        );
        piece(
          sp,
          1,
          i % 3 ? gold : bone,
          0,
          0,
          0.21 - q * 0.114,
          0.305 - q * 0.17,
          0.112,
          0.22 - q * 0.1
        );
        piece(sp, 2, accent, 0, 0.21, -0.19, 0.104, 0.46, 0.13, -0.87);
        pose.push((o) => {
          const k = o.t * 1.9 - q * 6;
          sp.position.set(
            (0.42 + q * 0.6) * sin(k),
            0.25 + 1.79 * (1 - q) ** 2 + 0.24 * cos(k) * (1 - q) + 0.28 * o.wind * (1 - q),
            -q * 2 + 0.19 * cos(k) + 0.42 * o.release * (1 - q)
          );
          sp.rotation.y = cos(k) * 0.46;
          if (!i) {
            core.position.copy(sp.position);
            mask.position.set(0, 0.244, 0.19);
          }
        });
      }
      for (let s of sides) {
        antler(0.15 * s, s, 3);
        for (let k = 0; k < 6; k++)
          piece(
            mask,
            2,
            k % 2 ? mantle : accent,
            s * (0.33 + 0.093 * k),
            -0.084,
            -0.14,
            0.075,
            0.79,
            0.15,
            -0.56,
            0,
            -s * (0.6 + k * 0.23)
          );
      }
    } else if (i === 2) {
      face(0.196, 0.23);
      piece(core, 0, 0xa62421, 0, 0, 0, 0.36, 0.655, 0.42);
      piece(mask, 2, gold, 0, -0.033, 0.39, 0.084, 0.55, 0.085, 1.65);
      for (let s of sides) {
        legs(0.13 * s, 1, 0, 1, s, 0);
        const wing = at(core, s * 0.18, 0.34, 0);
        for (let k = 0; k < 13; k++) {
          const a = 0.09 * k,
            dy = 0.17 - a * 0.44,
            x = 0.36 + 0.13 * k;
          piece(wing, 1, k % 3 ? 0xd48336 : gold, s * x, dy, 0, 0.21, 0.21, 0.158);
          piece(
            wing,
            0,
            k % 3 ? bone : scarlet,
            s * (x + 0.27),
            dy - 0.244,
            -0.21,
            0.166,
            0.829 - 0.023 * k,
            0.125,
            0.44,
            0,
            s * (0.46 + a * 0.64)
          );
          piece(
            wing,
            5,
            accent,
            s * (x + 0.58),
            dy - 0.69 + 0.023 * k,
            -0.327,
            0.057,
            0.138,
            0.057,
            0.38,
            0,
            s * 0.74
          );
        }
        pose.push((o) => {
          wing.rotation.z = s * (0.22 + 0.29 * sin(o.t * 3.2) + o.wind * 0.78 - 0.71 * o.release);
          wing.rotation.y = s * (0.27 - o.cast * 0.38 - o.release * 0.69);
        });
      }
      for (let j = 0; j < 9; j++)
        piece(
          core,
          2,
          j % 3 ? scarlet : gold,
          (j - 4) * 0.108,
          -0.55,
          -0.218,
          0.12,
          1.52,
          0.155,
          0.59,
          0,
          (j - 4) * 0.078
        );
    } else if (i === 3) {
      // Low, wide kiln walker with independently hinged legs and crushing claws.
      piece(core, 1, coal, 0, 0, 0, 0.94, 0.684, 0.91);
      piece(core, 5, accent, 0, 0, 0.67, 0.58, 0.45, 0.315);
      for (let k = -2; k <= 2; k++) piece(core, 3, 0x582c22, 0.169 * k, 0, 0.945, 0.069, 0.713, 0.086);
      for (let s of sides) {
        for (let k = 0; k < 3; k++) {
          let limb = at(core, 0.59 * s, 0, (k - 1) * 0.55);
          bar(limb, gold, [0, 0, 0], [s * 0.51, 0.31, 0], 0.12);
          bar(limb, coal, [s * 0.51, 0.31, 0], [s * 0.86, -0.91, 0.21], 0.18, 2);
          piece(limb, 1, 0xad4331, s * 0.51, 0.31, 0, 0.246, 0.246, 0.236);
          pose.push((o) => {
            limb.rotation.x = 0.31 * o.stride * sin(o.t * 9 + k * 2 + s);
            limb.rotation.z = s * (0.18 * o.wind + 0.12 * sin(k * 2 + o.t * 3));
          });
        }
        const claw = at(core, 0.78 * s, 0.22, 0.44);
        piece(claw, 1, 0x98241e, 0.22 * s, 0, 0.55, 0.49, 0.336, 0.481);
        for (let k of sides)
          piece(claw, 2, gold, 0.22 * s, 0.15 * k, 0.94, 0.179, 0.88, 0.25, 1.57 + 0.32 * k);
        pose.push((o) => {
          claw.rotation.x = -o.wind + 0.37 * o.release;
          claw.rotation.y = s * (0.2 + 0.59 * o.wind - 0.79 * o.release);
        });
        piece(core, 4, coal, 0.39 * s, 0.71, -0.29, 0.19, 1.14, 0.19);
        piece(core, 5, accent, 0.39 * s, 1.28, -0.29, 0.16, 0.078, 0.16);
      }
      piece(mask, 1, gold, 0, -0.115, 0.41, 0.38, 0.22, 0.31);
      piece(mask, 5, accent, 0, -0.16, 0.69, 0.25, 0.067, 0.067);
    } else {
      piece(core, 0, bone, 0, 0, 0, 0.442, 0.54, 1.01);
      piece(core, 0, mantle, 0, 0.41, 0.65, 0.31, 0.58, 0.341, 0.49);
      face(0.224, 0.335);
      piece(mask, 0, bone, 0, -0.103, 0.24, 0.168, 0.195, 0.331, -0.32);
      for (let s of sides) {
        antler(s * 0.16, s, 5);
        for (let b of sides) legs(s * 0.227, -0.035, b * 0.54, 1.24, s, b > 0 ? 0 : PI, true);
        piece(mask, 1, gold, s * 0.23, 0.006, -0.06, 0.11, 0.25, 0.064, 0, 0, -s * 0.92);
        for (let j = 0; j < 6; j++)
          piece(
            core,
            2,
            j % 2 ? 0x549abe : gold,
            0.3 * s,
            0.28 - j * 0.051,
            0.49 - 0.22 * j,
            0.093,
            0.69,
            0.117,
            -0.61,
            0,
            -s * 0.59
          );
      }
      pose.push((o) => {
        mask.rotation.x = 0.24 + 0.85 * o.wind - 0.53 * o.release;
      });
    }
    if (i !== 5)
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4;
        piece(phase, 1, gold, 1.19 * cos(a), 1.19 * sin(a), 0, 0.058, 0.247, 0.071, 0, 0, a + PI2);
        piece(phase, 5, accent, 1.4 * cos(a), 1.4 * sin(a), 0, 0.068, 0.111, 0.068);
      }
    return { root, parts, core, mask, phase, pose, initial: core.position.clone(), i };
  }
  const forms = new Map();
  let model = null,
    beat = 0,
    release = 0,
    stride = 0,
    last = null;
  function wear(n, on) {
    if (on && !forms.has(n)) forms.set(n, build(n));
    model = on ? forms.get(n) : null;
    stage.visible = on;
    echo.visible = !on;
    if (enemySword) enemySword.visible = !on;
    if (!on) return;
    halo.visible = false;
    for (const part of horns) part.visible = false;
    for (const part of regalia) part.visible = false;
    if (last !== model) {
      last = model;
      beat = release = stride = 0;
      pose('Idle', 0);
    }
  }
  function pose(action, dt) {
    if (!model) return false;
    const { root, core, mask, parts, phase, i } = model,
      f = fight,
      t = time.value;
    const hit = f?.flash > 0,
      stun = f?.action === 'stun',
      wind = f?.action === 'wind' ? clamp(1 - f.age / f.duration) : 0;
    stride = damp(stride, action === 'Run' || action === 'Walk' ? 1 : 0, 11, dt);
    release = damp(release, f?.action === 'rest' ? 1 : 0, 18, dt);
    beat = damp(beat, wind, 24, dt);
    const state = { t, wind: beat, release, stride, cast: f?.action === 'cast' ? 1 : 0 };
    core.position.copy(model.initial);
    core.position.y +=
      0.035 * cos(t * 3) +
      0.058 * stride * abs(sin(t * 8)) +
      0.12 * beat +
      (i === 5 ? 0.16 * sin(t * 2.31) : 0);
    core.rotation.set(
      (hit ? -0.22 : stun ? 0.48 : 0) - beat * 0.19 + 0.26 * release,
      (i % 3 === 0 ? 0.59 : 0.27) * (beat - release),
      0.038 * cos(t * 2)
    );
    mask.rotation.x = 0.05 * sin(t * 3);
    mask.rotation.y = 0.14 * sin(1.43 * t);
    for (const animate of model.pose) animate(state);
    phase.rotation.z = t * 0.37;
    phase.scale.setScalar((0.89 + 0.14 * (f?.phase || 1)) * (1 + 0.05 * sin(t * 2)));
    root.updateMatrixWorld(true);
    for (const p of pools) p.count = 0;
    const glow = hit ? 4 : prefs.safe ? 1.42 : 1.54 + beat * 1.2 + (f?.phase || 1) * 0.21;
    light.color.setScalar(glow);
    lacquer.emissive.setHex(hit ? 0x7a302b : 0x04060c);
    for (const o of parts) {
      if (o.node.parent === phase && i !== 5 && (f?.phase || 1) < 2) continue;
      const pool = pools[o.type],
        n = pool.count++;
      pool.setMatrixAt(n, o.node.matrixWorld);
      pool.setColorAt(n, o.color);
    }
    for (const p of pools) {
      p.visible = p.count > 0;
      if (!p.visible) continue;
      p.instanceMatrix.needsUpdate = true;
      p.instanceColor.needsUpdate = true;
    }
    return true;
  }
  return {
    wear,
    pose,
    get current() {
      return model?.i;
    },
    get counts() {
      return pools.map((o) => o.count);
    },
  };
})();
