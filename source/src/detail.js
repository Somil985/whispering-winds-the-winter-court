// Trail details share the tile batches. Their random draws never affect the puzzle layouts.
const paperPrayer = blowing(
  paint(256, (c, n) => {
    c.fillStyle = '#eee2bd';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#a32127';
    c.fillRect(16, 12, 224, 9);
    c.fillRect(16, 209, 224, 4);
    c.fillRect(16, 220, 224, 11);
    c.save();
    c.translate(128, 112);
    c.scale(1, 0.52);
    c.strokeStyle = '#9e2529';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(0, -110);
    c.lineTo(83, 0);
    c.lineTo(0, 110);
    c.lineTo(-83, 0);
    c.closePath();
    c.stroke();
    for (let k = 0; k < 4; k++) {
      c.rotate(PI / 2);
      c.beginPath();
      c.arc(0, -29, 23, 0, TAU);
      c.stroke();
    }
    c.restore();
  }),
  0.63,
  true
);
const thinStrip = new T.PlaneGeometry(1, 1, 1, 7).translate(0, -0.5, 0);
const roofCap = new T.CylinderGeometry(0.08, 0.59, 0.26, 4, 1);
function windbells(x, y, z, w) {
  let point = (i) => [x + (i / 10 - 1) * w, y + 0.89 * (i / 10 - 1) ** 2, z + 0.06 * sin(i * 0.61)];
  for (let i = 0; i <= 20; i++) {
    let a = point(i);
    if (i) beam(0x976338, point(i - 1), a, 0.032, wood);
    if (i === 0 || i === 20 || i % 2) continue;
    let [u, b, h] = a;
    if (i === 10 || i === 4 || i === 16) {
      let d = i === 10 ? 1.24 : 0.86;
      post(bronze, u, b - 0.148 * d, h, 0.017, 0.34 * d);
      put(bowl, brass, 0xdd974b, u, b - 0.38 * d, h, 0.346 * d, 0.4 * d, 0.35 * d, PI);
      post(0x432627, u, b - 0.492 * d, h, 0.219 * d, 0.041);
      put(gemG, brass, 0xe8bb61, u, b - 0.564 * d, h, 0.134 * d, 0.255 * d, 0.134 * d);
      put(thinStrip, paperPrayer, 0xffc89b, u, b - 0.626 * d, h, 0.095, 0.31 * d, 0.4);
    } else
      put(
        thinStrip,
        paperPrayer,
        white,
        u,
        b,
        h,
        0.153,
        0.54 + sin(i * 0.72) * 0.13,
        0.7,
        0,
        sin(i) * 0.33
      );
  }
}
function snowLamp(x, z, s) {
  let b = floor(x, z);
  groundShade(x, z, 2.42);
  put(unitBox, stoneMat, 0xa1a9bc, x, b + 0.135 * s, z, 0.62 * s, 0.27 * s, 0.62 * s, 0, 0.17);
  put(capped, stoneMat, 0x848996, x, b + 0.473 * s, z, 0.201 * s, 0.813 * s, 0.201 * s);
  for (let h of [0.82, 1.46])
    put(unitBox, stoneMat, 0xb4b5ca, x, b + h * s, z, 0.716 * s, 0.157 * s, 0.716 * s);
  put(unitBox, hot, 0xffab62, x, b + 1.14 * s, z, 0.405 * s, 0.49 * s, 0.406 * s);
  for (let a of [-1, 1])
    for (let d of [-1, 1]) {
      put(
        unitBox,
        wood,
        0x472926,
        x + s * a * 0.237,
        b + 1.15 * s,
        z + s * d * 0.237,
        0.071 * s,
        0.546 * s,
        0.071 * s
      );
      put(
        unitBox,
        basic,
        bronze,
        x + s * a * 0.21,
        b + 1.17 * s,
        z + s * d * 0.21,
        0.091 * s,
        0.042 * s,
        0.091 * s
      );
    }
  put(roofCap, stoneMat, 0x9dadaf, x, b + 1.642 * s, z, s, s, s, 0, PI / 4);
  put(roofCap, snowBank, white, x, b + 1.715 * s, z, s, 0.98 * s, s, 0, PI / 4);
  put(pebble, brass, bronze, x, b + 1.891 * s, z, 0.087 * s, 0.135 * s, 0.087 * s);
  emit(x, b + 1.16 * s, z + 0.264 * s, 14 * s, 0xff913e);
  block(x, z, 0.3 * s, 1.86 * s);
}
function decoratePass(n, j, k) {
  if (n < 0 || n >= 20) return;
  let s = -n * 80;
  if (n === 0) {
    let z = -13,
      x = road(z),
      y = land(x, z);
    windbells(x, y + 3.86, z + 0.61, 4.86);
    for (let a of [-1, 1]) {
      let u = x + a * 4.86;
      for (let i = 0; i < 4; i++) {
        let l = z - 0.76 + i * 0.345;
        put(
          spire,
          ice,
          0x93c7db,
          u - a * 0.879,
          y + 5.75 - 0.073 * i,
          l,
          0.062,
          0.36 + 0.43 * cos(i * 1.84) ** 2,
          0.068,
          PI
        );
      }
    }
  }
  if (n % 2 === 0 && n !== 0 && [0, 2, 4].includes(k)) {
    let z = s - 32,
      x = road(z);
    windbells(x, land(x, z) + 3.92, z + 0.59, 3.2);
  }
  // House lights near doors, and a matching pair beyond the threshold of each trail.
  if (n % 2 === 0 || k === 3) {
    for (let a of [-1, 1]) {
      let z = s - (k === 3 ? 13 : n === 0 ? 20 : 17) - 1.64 * a,
        x = road(z) + a * 4.24;
      if (k !== 1 && paths(x, z) > 2.35) snowLamp(x, z, r(0.74, 1.06));
    }
  }
  if (n % 2) {
    let p = place(j, 146);
    for (let a of [-1, 1])
      for (let i = 0; i < 10; i++) {
        let u = p.x + a * (4.52 + i * 1.39),
          l = r(0.29, 1.48);
        put(
          spire,
          ice,
          0xb2d4eb,
          u,
          p.y + 5.71 - l * 0.5,
          p.z + 1.12,
          0.085,
          l,
          0.095,
          PI,
          r(-1, 1),
          r(-0.11, 0.11)
        );
      }
  }
  for (let i = 0; i < 13; i++) {
    let z = s - 6 - i * 5.4,
      x = road(z),
      side = i % 2 ? 1 : -1,
      u = x + side * r(3.84, 8.3);
    let b = land(u, z);
    if (
      paths(u, z) < 2.84 ||
      (river(j) && abs(z - bankLine(j, u)) < 6.84) ||
      (n % 2 && abs(z - s + 46) < 12)
    )
      continue;
    if (k === 1) {
      // Fans of thin individual shards mark the base of each cavern wall.
      for (let q = -3; q <= 3; q++) {
        let length = 0.21 + 0.46 * cos(q * 0.47) + r(0.01, 0.21);
        put(
          prism,
          ice,
          q % 2 ? 0x62a8fa : 0x87fdff,
          u + q * 0.071,
          b - 0.16,
          z + r(-0.26, 0.26),
          0.085,
          length,
          0.067,
          r(-0.6, 0.6),
          0,
          q * 0.29
        );
      }
    } else if (k === 2 || k === 5) {
      for (let q = 0; q < 4; q++) {
        let v = z + r(-0.73, 0.73),
          px = u + r(-0.72, 0.72);
        put(
          unitBox,
          stoneMat,
          0x9da5b4,
          px,
          land(px, v) + 0.06,
          v,
          r(0.26, 0.64),
          r(0.12, 0.27),
          r(0.19, 0.34),
          0.18,
          r(-1, 1),
          r(-0.18, 0.18)
        );
      }
    } else {
      for (let q = 0; q < 7; q++) {
        let v = z + r(-1.31, 1.31),
          px = u + r(-1.62, 1.62),
          sz = r(0.26, 0.78);
        put(
          pebble,
          snowBank,
          white,
          px,
          land(px, v) - 0.079,
          v,
          sz,
          0.268 * sz,
          sz * 0.63,
          0,
          r(0, 6),
          0.08
        );
      }
      if (k === 4 || i % 4 === 0) bloomBed(u - 0.65 * side, z);
    }
  }
}
