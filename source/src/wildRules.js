// Fixed-time physics shared by field activities and their regression runner.
const WildRules = (() => {
  function lake(region) {
    const s = { age: 0, line: 0.4, v: 0, fish: 0.5, catch: 0, strain: 0, limit: 29 };
    function tick(dt, held) {
      s.age += dt;
      s.v += ((held ? -1 : 1) * 2.5 - 3.62 * s.v) * dt;
      s.line = Math.max(0.02, Math.min(0.98, s.line + s.v * dt));
      if (s.line === 0.02 || s.line === 0.98) s.v = 0;
      s.fish =
        0.48 +
        0.285 * Math.sin(s.age * (0.76 + region * 0.08) + region) +
        0.136 * Math.sin(s.age * 1.58 + 0.4);
      const d = Math.abs(s.fish - s.line);
      s.catch = Math.max(0, Math.min(1, s.catch + dt * (d < 0.16 - region * 0.007 ? 0.19 : -0.034)));
      s.strain = Math.max(0, Math.min(1, s.strain + dt * (d > 0.52 ? 0.56 : -0.51)));
      return s.catch >= 1 ? 1 : s.strain >= 1 || s.age >= s.limit ? -1 : 0;
    }
    return { s, tick };
  }
  function range(region) {
    const s = {
      age: 0,
      shots: 10,
      hit: 0,
      need: 4 + Math.floor(region / 2),
      shot: null,
      wind: 0,
      flash: 0,
      success: false,
    };
    const target = (t = s.age) => [
      260 + (115 + region * 9) * Math.sin(0.75 * t + region + s.hit * 1.81),
      107 + 45 * Math.sin(t * 1.53 + s.hit * 2.4),
    ];
    const point = (shot, u) => [
      260 + (shot.x - 260) * u + shot.wind * u * u,
      296 + (shot.y - 296) * u - 134 * u * (1 - u),
    ];
    function release(x, y) {
      if (!s.shots || s.shot || !Number.isFinite(x + y)) return false;
      s.shots--;
      s.shot = { x, y, u: 0, wind: s.wind };
      return true;
    }
    function tick(dt) {
      s.age += dt;
      s.flash -= dt;
      s.wind = (25 + region * 6) * Math.sin(s.age * 0.77 + region);
      if (s.shot) {
        s.shot.u = Math.min(1, s.shot.u + dt / 0.51);
        if (s.shot.u >= 1) {
          const [x, y] = point(s.shot, 1),
            [tx, ty] = target();
          s.success = Math.hypot(tx - x, ty - y) <= 35;
          if (s.success) s.hit++;
          s.flash = 0.36;
          s.shot = null;
        }
      }
      return s.hit === s.need ? 1 : s.shots + s.hit + Number(!!s.shot) < s.need ? -1 : 0;
    }
    return { s, point, release, tick, target };
  }
  function flight(w) {
    const origin = w.nodes[14],
      finish = w.nodes[11];
    const dx = finish.x - origin.x,
      dz = finish.z - origin.z,
      len = Math.hypot(dx, dz);
    const pts = Array.from({ length: 9 }, (_, i) => {
      const u = (i + 1) / 9;
      const bend = ((12 + w.region * 2) * Math.sin(u * Math.PI * (2 + (w.region % 2)))) / len;
      return { x: origin.x + u * dx + dz * bend, z: origin.z + u * dz - dx * bend };
    });
    let elapsed = 0,
      n = 0;
    const limit = len / 8.5 + 15;
    function tick(x, z, dt, high) {
      elapsed += dt;
      if (elapsed > limit) return -1;
      if (n < pts.length && high && Frontier.dist2(x, z, pts[n]) < 5.4 ** 2) n++;
      return n === pts.length ? 1 : 0;
    }
    return {
      pts,
      limit,
      tick,
      get next() {
        return n;
      },
      get age() {
        return elapsed;
      },
    };
  }
  return { range, lake, flight };
})();
