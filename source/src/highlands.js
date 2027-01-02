// An 80 m square streaming grid replaces the strip streamer in open provinces.
// Each square owns its terrain buffers and instance lists. Materials are shared.
const Highlands = (() => {
  const size = 80;
  let resident = '',
    prevR = -1;
  const roof = new T.CylinderGeometry(0.24, 1, 1, 4),
    redRoof = lit(0xffffff, { flatShading: true });
  const colors = [0x992c24, 0x234e64, 0x8b4932, 0x512c3a, 0x344b75, 0x614871];
  function gate(x, z, h, shade) {
    let y = land(x, z);
    for (let sign of [-1, 1]) {
      const v = x + sign * h * 0.49;
      post(shade, v, y + h * 0.46, z, (0.15 * h) / 4, h * 1.12);
      post(dark, v, y + 0.46, z, 0.32, 1.12);
      box(bronze, v, y + h * 0.91, z, 0.62, 0.26, 0.6);
      groundShade(v, z, 1.7);
      block(v, z, 0.32, h);
    }
    box(shade, x, y + h * 0.81, z, h * 1.47, 0.21, 0.27);
    box(shade, x, y + h, z, h * 1.63, 0.41, 0.63);
    box(dark, x, y + h + 0.33, z, h * 1.78, 0.23, 0.85);
    put(unitBox, snowBank, white, x, y + h + 0.47, z, h * 1.75, 0.12, 0.8);
    for (let s of [-1, 1]) box(dark, x + s * h * 0.91, y + h + 0.42, z, 0.8, 0.19, 0.86, 0, 0, s * 0.24);
    box(dark, x, y + h * 0.9, z + 0.24, 0.73, h * 0.25, 0.2);
    box(bronze, x, y + h * 0.9, z + 0.36, 0.39, h * 0.18, 0.07);
    lanternRun(x, y + h * 0.63, z, h * 0.48, 0);
  }
  function pagoda(x, z, levels, w, c) {
    let y = land(x, z);
    block(x, z, w * 0.72, levels * 3.1 + 4);
    groundShade(x, z, w * 2.3);
    put(unitBox, stoneMat, 0x778398, x, y - 0.26, z, w * 1.71, 1.89, w * 1.71);
    for (let i = 0; i < levels; i++) {
      let u = y + 1.71 + i * 2.55,
        v = w * (1 - i * 0.096);
      box(c, x, u, z, v * 1.35, 2.63, v * 1.35);
      for (let s of [-1, 1]) {
        for (let k = -1; k <= 1; k++) {
          box(0x20171f, x + k * v * 0.39, u, z + s * v * 0.69, v * 0.29, 1.8, 0.16);
          put(
            unitBox,
            silkGlow,
            0xffedbd,
            x + k * v * 0.39,
            u + 0.16,
            z + s * v * 0.719,
            v * 0.23,
            1.04,
            0.1
          );
          box(0x4b2823, x + k * v * 0.39, u + 0.12, z + s * (v * 0.72 + 0.07), 0.063, 1.18, 0.08);
        }
        box(0x20171f, x + s * v * 0.68, u, z, 0.16, 1.95, v * 1.01);
        for (let k of [-1, 1]) post(0x481b1e, x + k * v * 0.64, u, z + s * v * 0.64, 0.156, 2.68);
      }
      box(bronze, x, u + 1.01, z, v * 1.9, 0.12, v * 1.9);
      put(roof, redRoof, 0x182337, x, u + 1.77, z, v * 1.55, 1.43, v * 1.55, 0, PI * 0.25);
      put(roof, snowBank, 0xbecbdf, x, u + 1.96, z, v * 1.53, 1.24, v * 1.53, 0, PI * 0.25);
      for (let s of [-1, 1])
        for (let k of [-1, 1]) {
          beam(
            0x1e1925,
            [x + k * 0.75 * v, u + 1.16, z + s * 0.75 * v],
            [x + k * v * 1.22, u + 1.48, z + s * v * 1.22],
            0.13,
            wood,
            unitBox
          );
          post(bronze, x + k * v * 1.19, u + 1.41, z + s * v * 1.19, 0.09, 0.63);
        }
    }
    let top = y + 2 + levels * 2.55;
    put(spire, brass, bronze, x, top + 1, z, 0.42, 3, 0.42);
    for (let l = 0; l < 5; l++) post(bronze, x, top + 0.42 * l, z, 0.66 - 0.1 * l, 0.14);
    emit(x, y + 2, z + w * 0.89, 38, 0xff7830);
  }
  function cottage(x, z, s) {
    if (home) {
      const o = home.clone();
      o.userData.landmark = true;
      add(tile.root, o, x, land(x, z) - 0.15, z);
      o.rotation.y = s * 1.41;
      block(x, z, 2.36, 5);
      groundShade(x, z, 7);
      village(x, z, s);
    }
  }
  function garden(x, z) {
    if (plum) {
      let o = plum.clone();
      o.userData.landmark = true;
      add(tile.root, o, x, land(x, z) - 0.12, z);
      block(x, z, 0.92, 6);
      groundShade(x, z, 5);
    }
    for (let j = 0; j < 6; j++) bloomBed(x + sin(j) * 2.2, z + cos(j) * 2.2);
  }
  function settlement(p) {
    let { x, z, k, j } = p,
      y = floor(x, z),
      id = p.key;
    const region = journey.region,
      hue = colors[region];
    if (k === 'myth') {
      ritual(x, z, 2.1);
      gate(x, z + 19.8, 5.3, hue);
      const shade = Legends.tales[region][5];
      for (let i = 0; i < 16; i++) {
        const a = (TAU * i) / 16,
          u = x + 17 * sin(a),
          v = z + 17 * cos(a);
        if (i % 4 === 0) continue;
        switch (region) {
          case 0:
            lanternRun(u, y + 4, v, 3, 0);
            sconce(u, v, true);
            break;
          case 1:
            crystal(u, v, 1.41);
            put(ringG, brass, bronze, u, y + 3, v, 2.75, 2.75, 2, 0, -a);
            break;
          case 2:
            garden(u, v);
            break;
          case 3:
            tower(u, land(u, v), v, 8 + (i % 5), true);
            sconce(u, v, true);
            break;
          case 4:
            crystal(u, v, r(1.45, 4.6));
            break;
          case 5:
            post(bronze, u, y + 4, v, 0.23, 9);
            put(ringG, brass, bronze, u, y + 9, v, 2.4, 2.4, 1, 0, -a);
            break;
        }
        put(gemG, silkGlow, shade, u, y + 4, v, 1.36, 2.94, 1.36);
        if (i % 4 === 1) emit(u, y + 2, v, 29, shade);
      }
      return;
    }
    if (k === 'start') {
      gate(x, z - 6, 5.36, 0xb13422);
      ritual(x, z - 9, 1.8);
      for (let s of [-1, 1]) {
        sconce(x + 3.4 * s, z - 4);
        bloomBed(x + 3 * s, z - 2.6);
        sconce(x + s * 4.6, z - 12, true);
      }
      return;
    }
    if (k === 'exit') {
      arch(x, z);
      crown(x, y, z, 9);
      let gate = mesh(tile.root, doorG, gateMat, x, y, z, false);
      tile.gate = { gate, j: 9 };
      emit(x, y + 2.3, z + 1, 132, 0x7cdcff);
      tile.lights.at(-1).gate = gate;
      return;
    }
    if (k === 'cache') {
      candles(x, y, z, 8, 1.05);
      put(bowl, brass, bronze, x, y + 0.28, z, 1, 1, 1);
      const gem = mesh(tile.root, gemG, hot, x, y + 1.1, z, false);
      gem.scale.set(0.48, 0.87, 0.48);
      tile.tokens.push({ id: gateID(j), gem, base: y + 1.1 });
      emit(x, y + 0.6, z, 14, 0xffae48);
      return;
    }
    if (k === 'letter') {
      bloomBed(x + 1, z);
      return;
    }
    if (k === 'side') {
      altar(x, z, 'side', j);
      sconce(x + 4, z + 3, true);
      if (j % 2 === 0)
        for (let i = 0; i < 4; i++)
          stone(x + sin(i * 1.57) * 3, y - 0.32, z + cos(i * 1.57) * 3, 0.95, 0.84, 0.78);
      return;
    }
    if (k === 'camp') {
      cottage(x - 6, z - 3, 1);
      pagoda(x + 6, z - 7, 2, 3, hue);
      sconce(x, z);
      lanternRun(x, y + 4, z - 4, 6, 0);
      const v = x - 2.18;
      for (let i = -1; i <= 1; i++)
        put(stick, wood, 0x855944, v, y + 0.27, z + i * 0.26, 0.16, 1.91, 0.16, 0, 0, PI2);
      for (let s of [-1, 1]) sconce(x + s * 4, z + 3, true);
      tile.mist.push({ v: new V(x, y + 1.7, z), size: 2.1, smoke: true });
      garden(x + 5, z + 5);
      return;
    }
    if (k === 'lake') {
      const rx = 30 + 2 * region,
        geometry = new T.CircleGeometry(1, 64);
      const o = mesh(tile.root, geometry, iceMat, x, y + 0.04, z, false);
      o.rotation.x = -PI2;
      o.scale.set(rx, 25, 1);
      o.userData.dispose = true;
      o.renderOrder = 1;
      for (let i = 0; i < 52; i++) {
        const u = x + rx * sin(i * 2.4),
          v = z + 25 * cos(i * 2.4);
        if (abs(u - x) < 4) continue;
        stone(u, y - 0.12, v, 1.57, r(0.32, 1.2), 1.62, rock);
        if (i % 8 === 0) tile.mist.push({ v: new V(u, y + 0.15, v), size: 4, smoke: false });
      }
      for (let i = -42; i <= 42; i++) {
        let u = z + i * 0.61;
        put(unitBox, wood, 0x925f42, x, floor(x, u) + 0.053, u, 4.1, 0.13, 0.6);
        if (i % 5 === 0) for (let s of [-1, 1]) post(dark, x + s * 2, y + 0.47, u, 0.145, 1.5);
      }
      for (let s of [-1, 1]) sconce(x + s * 2, z, true);
      return;
    }
    if (k === 'range' || k === 'roost') {
      ritual(x, z, 1.7);
      if (k === 'range')
        for (let l = -1; l <= 1; l++) {
          const xx = x + l * 4;
          post(dark, xx, y + 1, z - 8, 0.12, 2.32);
          for (let i = 0; i < 3; i++)
            put(
              stick,
              basic,
              i % 2 ? 0xffefd0 : 0xad2523,
              xx,
              y + 1.76,
              z - 8 + i * 0.121,
              0.9 - 0.28 * i,
              0.14,
              0.9 - 0.28 * i,
              PI2
            );
        }
      else {
        gate(x, z - 4, 5.4, 0x662724);
        for (let s of [-1, 1]) crystal(x + s * 4, z, 1.2);
      }
      return;
    }
    const type = routeTypes[region][j],
      kind = +worlds[region][j],
      form = (id + region * 3) % 7;
    altar(x, z, type, j);
    if (j === 9) {
      for (let i = 0; i < 12; i++) {
        let a = (TAU * i) / 12,
          u = x + 15 * sin(a),
          v = z + 15 * cos(a);
        if (abs(u - x) < 4) continue;
        if (region === 4 || region === 1) crystal(u, v, r(2, 3.7));
        else tower(u, land(u, v), v, 6 + 2 * (i % 4) + region * 0.82, true);
        if (i % 2 === 0) sconce(u * 0.9 + x * 0.1, v * 0.9 + z * 0.1);
      }
      for (let k = 0; k < 4; k++)
        put(ringG, brass, bronze, x, y + 9.5, z - 19, 4 + k * 0.72, 4 + k * 0.72, 4, 0, 0, k * 0.24);
      pagoda(x + 24, z - 24, 5, 4.7, hue);
      return;
    }
    if (kind === 1) {
      // Faceted grotto. Open mouths in four directions make approaches from off the trail viable.
      for (let i = 0; i < 15; i++) {
        let a = (i * TAU) / 15,
          u = x + 17 * sin(a),
          v = z + 17 * cos(a);
        const high = r(12, 20);
        if (abs(sin(a) * cos(a)) > 0.26) {
          stone(u, y + 5, v, 4.5, high, 4, 0x293447);
          block(u, v, 3.18, 16);
        }
        if (i % 2) crystal(u, v, r(1.28, 2.66));
        put(prism, ice, 0xa5d5ff, x + 10 * sin(a), y + 15, v, 1.23, r(4, 10), 1.11, PI);
      }
      for (let l = -1; l <= 1; l++) stone(x + l * 8, y + 18, z, 10, 5, 19, 0x253445);
      emit(x, y + 3, z, 51, 0x5ec9ff);
    } else if (kind === 2 || kind === 5) {
      for (let s of [-1, 1])
        for (let b = -1; b <= 1; b++) {
          const u = x + s * (14 + 2 * b),
            v = z + b * 8;
          tower(u, land(u, v), v, 10 + 3.52 * b + form, true);
          if (b === -1) crystal(u + s * 2, v, 1.66);
        }
      arch(x, z - 14);
      if (kind === 2) pagoda(x - 21, z - 18, 3, 4, hue);
    } else if (kind === 3) {
      for (let s of [-1, 1]) for (let b of [-1, 1]) cottage(x + 15 * s, z + 9 * b, -s);
      pagoda(x + 17, z - 19, 2 + (id % 3), 3.7, hue);
      lanternRun(x, y + 6, z - 4, 13, 0);
    } else {
      for (let s of [-1, 1]) {
        if (kind === 4 || s === 1) garden(x + 13 * s, z - 3 * s);
        else pagoda(x + s * 15, z - 9, 2 + (form % 3), 3.1, hue);
        for (let i = 0; i < 3; i++) bloomBed(x + 12 * s, z + 5 * i);
      }
      if (form % 2) gate(x, z - 13, 6.7, 0xac2c22);
      else
        for (let i = 0; i < 3; i++)
          put(ringG, brass, bronze, x, y + 6, z - 14 - i * 0.85, 6 - i * 0.45, 6 - i * 0.45, 1);
    }
    if (form === 1 || form === 4)
      for (let s of [-1, 1]) lanternRun(x + s * 12, y + 5, z - 5, 5, form === 4 ? 1 : 0);
    if (form === 5 || form === 2) for (let i = -2; i <= 2; i++) crystal(x + i * 3.4, z - 19, 1.26);
    if (form === 6)
      for (let i = -2; i <= 2; i++) post(bronze, x + 13, y + 3 + i * 0.5, z + i * 3, 0.21, 7 + i);
  }
  function ground(root, w, x0, z0) {
    const P = [],
      I = [],
      U = [],
      shades = [],
      n = 40;
    for (let b = 0; b <= n; b++)
      for (let a = 0; a <= n; a++) {
        const x = x0 + 2 * a,
          z = z0 + 2 * b,
          d = w.trail(x, z),
          j = P.length / 3;
        let st = stoneAt(x, z);
        P.push(x, w.height(x, z) + (st ? 0.029 : 0), z);
        U.push(x / 7.5, z / 6.6);
        shades.push(
          st ? 1 : 0,
          1 - smooth(0.8, 3.1, d + sin(x + z * 1.33) * 0.28),
          0.9 + 0.085 * sin(x * 0.122 + sin(z * 0.55) * 0.52) + 0.07 * cos(x * 0.29 + z * 0.357)
        );
        if (a && b) I.push(j - n - 2, j - 1, j, j - n - 2, j, j - n - 1);
      }
    const o = mesh(root, geo(P, shades, I, U), groundMat, 0, 0, 0, false);
    o.userData.dispose = true;
  }
  function buildCell(i, l, w) {
    let x0 = i * size,
      z0 = l * size;
    const id = i + 100 * l;
    seed = 87431 + 497 * journey.region + (i + 8) * 17 + (l + 8) * 1187;
    tile = { root: group(scene), lights: [], blocks: [], mist: [], emit: [], grouper: [], tokens: [] };
    tiles.set(id, tile);
    ground(tile.root, w, x0, z0);
    const inside = (p) => p.x >= x0 && p.x < x0 + size && p.z >= z0 && p.z < z0 + size;
    const hue = journey.region;
    for (let t = 0; t < 138; t++) {
      const x = x0 + r(0, size),
        z = z0 + r(0, size),
        p = w.near(x, z, w.nodes),
        d = w.trail(x, z);
      if (
        w.pond(x, z) < 1.13 ||
        Frontier.dist2(x, z, p) <
          (p.k === 'myth'
            ? 21
            : p.k === 'seal'
              ? 22
              : p.k === 'side' || p.k === 'range' || p.k === 'camp'
                ? 12
                : p.k === 'start'
                  ? 9
                  : 5) **
            2
      )
        continue;
      const y = w.height(x, z),
        k = +worlds[hue][w.near(x, z).j];
      if (d < 3.4) {
        if (d > 1.7) stone(x, y, z, 0.14, 0.078, 0.12, 0x40455a);
        continue;
      }
      const bank = Math.max(abs(x), abs(z));
      if (bank > 279) {
        if (t % 4 === 0) stone(x, y + 2, z, 6, r(9, 24), 6, 0x3c5263);
        continue;
      }
      if (t % 17 === 0 && d > 6 && (k === 1 || k === 5 || hue === 4)) {
        crystal(x, z, r(0.76, 1.9));
        continue;
      }
      if (t % 5 === 0 && d < 6) {
        bloomBed(x, z);
        continue;
      }
      if (t % 7 === 0 && d > 6) {
        let s = r(0.6, 2.35);
        stone(x, y, z, s, s * 0.66, s, rock);
        block(x, z, s * 0.76, s * 0.7);
        put(pebble, snowBank, white, x, y + s * 0.49, z, s * 0.84, s * 0.22, s * 0.78);
        continue;
      }
      const wildness = 0.47 + 0.34 * cos(0.068 * x + 0.09 * z) + 0.16 * sin(x * 0.1);
      if (t % 3 === 0 || wildness + r(0, 1) < (k === 5 || hue === 2 ? 1.1 : 0.62)) {
        const grass = hue === 2 ? 0xd6984e : hue === 3 ? 0xd65928 : 0x628092;
        for (let j = 0; j < 4; j++)
          put(
            tuftG,
            rushes,
            grass,
            x + r(-1, 1),
            y - 0.08,
            z + r(-1, 1),
            1.5,
            r(0.47, 1.38),
            0.8,
            0,
            r(0, 6)
          );
        continue;
      }
      const h = r(5, 17.5) * (1 + 0.27 * sin(x * 0.19 + 0.1 * z)),
        s = h * 0.126;
      post(0x372c32, x, y + 0.29 * h, z, 0.019 * h, h * 0.71);
      put(
        pineG,
        pineM,
        k === 4 || hue === 3 ? 0xe77b6a : hue === 2 ? 0xffce8e : 0xffffff,
        x,
        y,
        z,
        s,
        h,
        s,
        0,
        r(0, 6)
      );
      if (t % 2)
        for (let k = 0; k < 2; k++)
          put(firG, firM, 0xffffff, x, y + 0.066 * h, z, 0.56 * h, h * 0.99, 0.5, 0, k * PI2);
      groundShade(x, z, 3.9);
      block(x, z, 0.016 * h, h);
    }
    for (const link of w.links)
      for (let j = 2; j < link.path.length - 1; j++) {
        let p = link.path[j];
        if (!inside(p) || w.pond(p.x, p.z) < 1.13) continue;
        const q = link.path[j + 1],
          a = atan2(q.z - p.z, q.x - p.x),
          s = j % 2 ? 1 : -1;
        const x = p.x - s * 3.65 * sin(a),
          z = p.z + s * 3.65 * cos(a);
        if (Frontier.dist2(x, z, w.near(x, z, w.nodes)) < 13 ** 2) continue;
        if (link.main && j % 3 === 0) sconce(x, z, true);
        if (j % 2) bloomBed(x, z);
        for (let k = 0; k < 11; k++) {
          let u = x + r(-1, 1),
            v = z + r(-2, 2);
          stone(u, land(u, v), v, 0.12, 0.07, 0.11, rock);
        }
      }
    for (const p of w.nodes) if (inside(p)) settlement(p);
    bake();
    tile.blocks = blocks.splice(0);
    tile.root.updateMatrixWorld(true);
  }
  function streamWorld(force) {
    const w = province(),
      i = Math.floor(hero.position.x / size),
      l = Math.floor(hero.position.z / size),
      id = i + 100 * l;
    if (!force && prevR === w.region && resident === id) return;
    const rebuild = force || prevR !== w.region;
    resident = id;
    prevR = w.region;
    const keep = new Set();
    for (let a = i - 1; a <= i + 1; a++) for (let b = l - 1; b <= l + 1; b++) keep.add(a + b * 100);
    for (const k of tiles.keys()) if (rebuild || !keep.has(k)) discard(k);
    for (let a = i - 1; a <= i + 1; a++)
      for (let b = l - 1; b <= l + 1; b++) if (!tiles.has(a + b * 100)) buildCell(a, b, w);
    const items = Array.from(tiles.values());
    solid = items.flatMap((t) => t.blocks);
    sources = items.flatMap((t) => t.lights);
    oldIndex = null;
  }
  function update(dt, h) {
    if (!openLand) return;
    for (const t of tiles.values())
      for (const item of t.tokens || []) {
        item.gem.visible = !journey.collected.has('cache' + item.id);
        item.gem.position.y = item.base + 0.146 * sin(clock * 2.3);
        item.gem.rotation.y = clock * 0.84;
      }
    const s = expedition().sun;
    if (s === 1) {
      sun.color.lerp(new C(0xffc893), 0.68);
      hemi.color.lerp(new C(0xb0dafa), 0.55);
      sun.intensity *= 1.33;
    }
    if (s === 2) {
      sun.color.lerp(new C(0x9c94ea), 0.72);
      hemi.intensity *= 0.79;
      sun.intensity *= 0.74;
    }
  }
  return { stream: streamWorld, update };
})();
